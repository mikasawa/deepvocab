/**
 * Renders atlas scenes to plain canvases, off screen and without stalls.
 *
 * Every picture is drawn into its own framebuffer in horizontal bands. A GPU
 * fence follows each band, so the page stays responsive, the next round can
 * render while the current one is being played, and an urgent job overtakes a
 * background one between two bands.
 */
import { fragmentSource, VERTEX_SOURCE_GL2 } from '@/components/specimens/graphics/studio-3d-gl';
import type { Studio3DSceneSpec } from '@/components/specimens/graphics/studio-3d-types';
import { whenLinked } from '@/lib/linked';
import { lensFor, type SceneShot } from './scene-trials';

export interface RenderRequest {
  shot: SceneShot;
  dark: boolean;
  /** Size of the finished picture in device pixels. */
  width: number;
  height: number;
  /** Rendered pixels per finished pixel along each axis: below 1 for a draft, 2 for antialiasing. */
  scale: number;
  /** Re-read between bands; lower runs first, `undefined` cancels. */
  priority: () => number | undefined;
}

interface Program {
  program: WebGLProgram;
  uniform: (name: string) => WebGLUniformLocation | null;
}

interface Job extends RenderRequest {
  program: Program;
  w: number;
  h: number;
  row: number;
  texture?: WebGLTexture;
  buffer?: WebGLFramebuffer;
  finish: (canvas: HTMLCanvasElement | undefined) => void;
}

/** GPU time one band may take before the queue gets a chance to switch jobs. */
const BAND_MS = 14;

const later = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function createCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
}

export class SceneRenderer {
  private readonly programs = new Map<string, Promise<Program>>();
  private readonly cost = new Map<string, number>();
  private jobs: Job[] = [];
  private running = false;
  private disposed = false;
  private hideCount = 0;
  private wakeVisible: (() => void) | undefined;
  /** Counts lost contexts: objects from an earlier one are dead, also after the return. */
  private losses = 0;
  /** Called when a lost context works again. */
  onRestored?: () => void;

  private readonly canvas: HTMLCanvasElement;
  private readonly gl: WebGL2RenderingContext;

  private readonly onVisibility = () => {
    if (document.hidden) {
      this.hideCount++;
      return;
    }
    const wake = this.wakeVisible;
    this.wakeVisible = undefined;
    wake?.();
  };

  private constructor(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext) {
    this.canvas = canvas;
    this.gl = gl;
    document.addEventListener('visibilitychange', this.onVisibility);
    canvas.addEventListener('webglcontextlost', (event) => {
      if (this.disposed) return;
      event.preventDefault();
      this.losses++;
      this.programs.clear();
      for (const job of this.jobs) job.finish(undefined);
      this.jobs = [];
    });
    canvas.addEventListener('webglcontextrestored', () => {
      if (this.disposed) return;
      // Anything compiled in between belongs to the dead context.
      this.programs.clear();
      this.onRestored?.();
    });
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    document.removeEventListener('visibilitychange', this.onVisibility);
    const wake = this.wakeVisible;
    this.wakeVisible = undefined;
    wake?.();
    while (this.jobs.length > 0) {
      const job = this.jobs[0];
      if (job) this.close(job, undefined);
    }
    this.programs.clear();
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  private waitVisible(): Promise<void> {
    if (!document.hidden || this.disposed) return Promise.resolve();
    return new Promise((resolve) => {
      this.wakeVisible = resolve;
    });
  }

  static create(): SceneRenderer | undefined {
    const canvas = createCanvas(1, 1);
    const gl = canvas.getContext('webgl2', {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: true,
    });
    return gl && !gl.isContextLost() ? new SceneRenderer(canvas, gl) : undefined;
  }

  /** False between a lost context and its return, which may never come. */
  get working(): boolean {
    return !this.gl.isContextLost();
  }

  /** Measured milliseconds per million rendered pixels, once the scene has been drawn. */
  millisPerMegapixel(sceneId: string): number | undefined {
    return this.cost.get(sceneId);
  }

  /** Compiles a scene ahead of time, on the driver's own threads where it can. */
  prepare(scene: Studio3DSceneSpec): Promise<Program> {
    const cached = this.programs.get(scene.id);
    if (cached) return cached;
    const program = this.compile(scene);
    this.programs.set(scene.id, program);
    // A failure is not kept: the next request gets another try.
    program.catch(() => {
      if (this.programs.get(scene.id) === program) this.programs.delete(scene.id);
    });
    return program;
  }

  private async compile(scene: Studio3DSceneSpec): Promise<Program> {
    const { gl, losses } = this;
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX_SOURCE_GL2],
      [gl.FRAGMENT_SHADER, fragmentSource(scene, 2)],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error('WebGL shader allocation failed');
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    await whenLinked(gl, [program], () => this.losses !== losses);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) || `Could not compile ${scene.id}`);
    }
    const locations = new Map<string, WebGLUniformLocation | null>();
    return {
      program,
      uniform(name) {
        let location = locations.get(name);
        if (location === undefined) {
          location = gl.getUniformLocation(program, name);
          locations.set(name, location);
        }
        return location;
      },
    };
  }

  /** Reads and clears every pending GL error. */
  private hadError(): boolean {
    const { gl } = this;
    let found = false;
    while (!gl.isContextLost() && gl.getError() !== gl.NO_ERROR) found = true;
    return found;
  }

  /**
   * Resolves with the picture, or `undefined` when it was cancelled, the context was lost or
   * the GPU had no memory for it. A black picture must never pass for a round.
   */
  async render(request: RenderRequest): Promise<HTMLCanvasElement | undefined> {
    const { gl, losses } = this;
    if (this.disposed) return undefined;
    const program = await this.prepare(request.shot.scene);
    if (
      this.disposed ||
      gl.isContextLost() ||
      this.losses !== losses ||
      request.priority() === undefined
    )
      return undefined;
    const limit = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE));
    const w = Math.min(limit, Math.max(1, Math.round(request.width * request.scale)));
    const h = Math.min(limit, Math.max(1, Math.round(request.height * request.scale)));
    return new Promise((finish) => {
      this.jobs.push({ ...request, program, w, h, row: 0, finish });
      if (!this.running) void this.run();
    });
  }

  private allocateJob(job: Job): boolean {
    if (job.texture && job.buffer) return true;
    const { gl } = this;
    const texture = gl.createTexture();
    const buffer = gl.createFramebuffer();
    if (!texture || !buffer) {
      gl.deleteFramebuffer(buffer);
      gl.deleteTexture(texture);
      this.hadError();
      return false;
    }
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, job.w, job.h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      gl.deleteFramebuffer(buffer);
      gl.deleteTexture(texture);
      this.hadError();
      return false;
    }
    job.texture = texture;
    job.buffer = buffer;
    return true;
  }

  private next(): Job | undefined {
    let best: Job | undefined;
    let rank = Infinity;
    for (const job of this.jobs) {
      const priority = job.priority();
      if (priority === undefined) this.close(job, undefined);
      else if (priority < rank) {
        rank = priority;
        best = job;
      }
    }
    return best;
  }

  private close(job: Job, canvas: HTMLCanvasElement | undefined) {
    this.jobs = this.jobs.filter((other) => other !== job);
    if (job.buffer) this.gl.deleteFramebuffer(job.buffer);
    if (job.texture) this.gl.deleteTexture(job.texture);
    job.buffer = undefined;
    job.texture = undefined;
    job.finish(canvas);
  }

  private async run() {
    this.running = true;
    while (!this.disposed) {
      await this.waitVisible();
      if (this.disposed) break;
      const job = this.next();
      if (!job) break;
      if (!this.allocateJob(job)) {
        this.close(job, undefined);
        continue;
      }
      await this.band(job);
      if (job.row >= job.h && this.jobs.includes(job)) this.close(job, this.collect(job));
    }
    this.running = false;
  }

  private async band(job: Job) {
    const { scene } = job.shot;
    const { losses } = this;
    const hidesBefore = this.hideCount;
    const known = this.cost.get(scene.id);
    // The first band of an unknown scene is a small probe that measures the GPU.
    const pixels = known === undefined ? 24_000 : (BAND_MS / known) * 1e6;
    const rows = Math.min(job.h - job.row, Math.max(8, Math.ceil(pixels / job.w)));
    const started = performance.now();
    this.draw(job, rows);
    await this.settle();
    if (this.losses !== losses || this.disposed) {
      // Nothing was drawn, so there is nothing to measure either.
      job.row = job.h;
      return;
    }
    if (!document.hidden && this.hideCount === hidesBefore) {
      const spent = ((performance.now() - started) * 1e6) / (rows * job.w);
      this.cost.set(scene.id, known === undefined ? spent : known * 0.6 + spent * 0.4);
    }
    job.row += rows;
  }

  private draw(job: Job, rows: number) {
    const { gl } = this;
    if (!job.buffer) return;
    const { shot, w, h, program } = job;
    const { uniform } = program;
    const lens = lensFor(shot, w / h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, job.buffer);
    gl.viewport(0, 0, w, h);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, job.row, w, rows);
    gl.useProgram(program.program);
    gl.uniform2f(uniform('uResolution'), w, h);
    gl.uniform3f(uniform('uCamTarget'), ...shot.scene.camera.target);
    gl.uniform3f(uniform('uCamPos'), ...lens.position);
    gl.uniform1f(uniform('uFovTan'), lens.fovTan);
    gl.uniform1f(uniform('uTime'), shot.time);
    // Both sides run the same branch of the shader: only the parameter tells them apart.
    gl.uniform1f(uniform('uSplit'), 0);
    gl.uniform1f(uniform('uParamA'), shot.a);
    gl.uniform1f(uniform('uParamB'), shot.b);
    gl.uniform1f(uniform('uDefect'), shot.defect);
    gl.uniform1f(uniform('uDarkTheme'), Number(job.dark));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.SCISSOR_TEST);
  }

  /** Waits for the GPU without blocking the page. */
  private async settle() {
    const { gl } = this;
    const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    if (!fence) return;
    do {
      await later(0);
    } while (!gl.isContextLost() && gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED);
    gl.deleteSync(fence);
  }

  /** Copies the finished framebuffer to a 2D canvas, averaging any extra samples. */
  private collect(job: Job): HTMLCanvasElement | undefined {
    const { gl, canvas } = this;
    const { w, h } = job;
    if (gl.isContextLost() || !job.buffer) return undefined;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    // A browser short of memory may give the canvas fewer pixels than it was asked for.
    if (gl.drawingBufferWidth !== w || gl.drawingBufferHeight !== h) return undefined;
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, job.buffer);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
    gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    if (this.hadError()) return undefined;
    const picture = createCanvas(job.width, job.height);
    const pen = picture.getContext('2d');
    if (!pen) return undefined;
    pen.imageSmoothingQuality = 'high';
    pen.drawImage(canvas, 0, 0, picture.width, picture.height);
    return picture;
  }
}
