/**
 * WebGL2 renderer for the pictures: one shared canvas, on-demand frames.
 *
 * While a value changes, each frame is a single sample. Once the picture rests,
 * samples with a new sub-pixel offset and new light samples are averaged in a
 * half-float buffer, so edges, soft shadows and brushed metal become clean. Then
 * it stops: an idle picture costs nothing.
 */
import { whenLinked } from '@/lib/linked';
import { COMPILING, fellBefore, watchStart } from '@/lib/once';
import { GLSL_KIT } from './glsl-kit';

export interface PictureSource {
  id: string;
  glsl: string;
  /** Height of the measuring pass in pixels, when the scene has one. */
  probe?: number;
}

/** Eight numbers, read by the scene as `uA` and `uB`. */
export type PictureValues = readonly number[];

export interface PictureState {
  values: PictureValues;
  dark: boolean;
}

/** RGBA bytes of the measuring pass, bottom row first. */
export type ProbeHandler = (pixels: Uint8Array, width: number, height: number) => void;

const VERTEX = `#version 300 es
void main() {
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(p*2.-1.,0,1);
}`;

const fragment = (glsl: string) => `#version 300 es
precision highp float;
precision highp int;
uniform vec2 uRes;
uniform vec4 uA,uB;
uniform float uSample,uDark,uProbe;
out vec4 outColor;
${GLSL_KIT}
#line 1
${glsl}
void main() {
  // The first sample sits on the pixel centre; the rest follow the R2 sequence.
  vec2 jitter=uSample<.5 ? vec2(0) : fract(uSample*vec2(.75487767,.56984029))-.5;
  vec4 c=shot((2.*(gl_FragCoord.xy+jitter*1.25)-uRes)/uRes.y);
  outColor=any(isnan(c)) ? vec4(0,0,0,1) : c;
}`;

const PRESENT = `#version 300 es
precision highp float;
// Samplers default to lowp, and this one reads half floats.
precision highp sampler2D;
uniform sampler2D uImage;
out vec4 outColor;
void main() {
  vec3 c=texelFetch(uImage,ivec2(gl_FragCoord.xy),0).rgb;
  c=mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(vec3(.0031308),c));
  float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  outColor=vec4(c+(n-.5)/255.,1);
}`;

const SAMPLES = 40;
const SETTLE_MS = 90;
const MEASURE_INTERVAL_MS = 120;
const IDLE_RELEASE_MS = 15_000;
/** A frame slower than this means a weak GPU: fewer pixels, fewer samples. */
const SLOW_MS = 28;
const VERY_SLOW_MS = 160;

interface Program {
  handle: WebGLProgram;
  at: Record<string, WebGLUniformLocation | null>;
}

interface Host {
  canvas: HTMLCanvasElement;
  gl: WebGL2RenderingContext;
  /** Every shader asked for so far, some of them still with the compiler. */
  programs: Map<string, Promise<Program>>;
  /** Pictures this context has drawn. The first draw is where a driver falls over. */
  drawn: Set<string>;
  present?: Program;
  target?: { texture: WebGLTexture; frame: WebGLFramebuffer; width: number; height: number };
  probe?: { texture: WebGLTexture; frame: WebGLFramebuffer; width: number; height: number };
  probePixels?: Uint8Array;
  float: boolean;
  /** Running frame time of single-sample frames, per million pixels. */
  cost: number;
  owner?: PictureRenderer;
  released?: boolean;
}

let host: Host | undefined;
let releaseTimer = 0;

function cancelHostRelease() {
  if (releaseTimer) {
    window.clearTimeout(releaseTimer);
    releaseTimer = 0;
  }
}

function scheduleHostRelease() {
  cancelHostRelease();
  releaseTimer = window.setTimeout(() => {
    releaseTimer = 0;
    if (!host || host.owner) return;
    const stale = host;
    host = undefined;
    stale.released = true;
    stale.canvas.remove();
    stale.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }, IDLE_RELEASE_MS);
}

function createHost(): Host | undefined {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    depth: false,
    stencil: false,
  });
  if (!gl) return undefined;
  const float = () =>
    Boolean(gl.getExtension('EXT_color_buffer_float')) ||
    Boolean(gl.getExtension('EXT_color_buffer_half_float'));
  const created: Host = {
    canvas,
    gl,
    programs: new Map(),
    drawn: new Set(),
    float: float(),
    cost: 0,
  };
  canvas.addEventListener('webglcontextlost', (event) => {
    if (created.released) return;
    // a picture that fell at its start would take the browser's graphics down again
    if (!created.owner?.fellAtStart()) event.preventDefault();
    created.programs.clear();
    created.drawn.clear();
    created.present = undefined;
    created.target = undefined;
    created.probe = undefined;
    created.owner?.fail('Graphics context interrupted');
  });
  canvas.addEventListener('webglcontextrestored', () => {
    if (created.released || host !== created) return;
    created.programs.clear();
    created.present = undefined;
    created.target = undefined;
    created.probe = undefined;
    // extensions do not survive the loss
    created.float = float();
    created.owner?.restore();
  });
  return created;
}

async function build(
  gl: WebGL2RenderingContext,
  source: string,
  names: readonly string[],
): Promise<Program> {
  const handle = gl.createProgram();
  const shaders = (
    [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, source],
    ] as const
  ).map(([type, text]) => {
    const shader = gl.createShader(type);
    if (!shader) throw new Error('Shader allocation failed');
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(handle, shader);
    return shader;
  });
  gl.linkProgram(handle);
  await whenLinked(gl, [handle]);
  if (!gl.getProgramParameter(handle, gl.LINK_STATUS)) {
    const log = [...shaders.map((s) => gl.getShaderInfoLog(s)), gl.getProgramInfoLog(handle)];
    gl.deleteProgram(handle);
    throw new Error(log.filter(Boolean).join('\n') || 'Shader linking failed');
  }
  for (const shader of shaders) gl.deleteShader(shader);
  return {
    handle,
    at: Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(handle, name)])),
  };
}

/** A program of this host, compiled once. A failure is not kept: the next request tries again. */
function programOf(
  { gl, programs }: Host,
  id: string,
  source: () => string,
  names: readonly string[],
): Promise<Program> {
  const known = programs.get(id);
  if (known) return known;
  const program = build(gl, source(), names);
  programs.set(id, program);
  program.catch(() => {
    if (programs.get(id) === program) programs.delete(id);
  });
  return program;
}

function createTarget(gl: WebGL2RenderingContext, width: number, height: number, float: boolean) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texStorage2D(gl.TEXTURE_2D, 1, float ? gl.RGBA16F : gl.RGBA8, width, height);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  const frame = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  return { texture, frame, width, height };
}

const UNIFORMS = ['uRes', 'uA', 'uB', 'uSample', 'uDark', 'uProbe'] as const;

export class PictureRenderer {
  private state: PictureState | undefined;
  private program: Program | undefined;
  private start: ReturnType<typeof watchStart> | undefined;
  private raf = 0;
  private timer = 0;
  private sample = 0;
  private resting = false;
  private last = 0;
  private visible = true;
  private measured = '';
  private lastMeasure = 0;
  private readonly resize: ResizeObserver;
  private readonly seen: IntersectionObserver;
  private readonly slot: HTMLElement;
  private readonly source: PictureSource;
  private readonly onError: (message: string) => void;
  private readonly onReady: (ready: boolean) => void;
  private readonly onProbe: ProbeHandler | undefined;
  private ready = false;
  private disposed = false;

  constructor(
    slot: HTMLElement,
    source: PictureSource,
    onError: (message: string) => void,
    /** Whether there is a picture on the canvas. Until then the stored one belongs there. */
    onReady: (ready: boolean) => void,
    onProbe?: ProbeHandler,
  ) {
    this.slot = slot;
    this.source = source;
    this.onError = onError;
    this.onReady = onReady;
    this.onProbe = onProbe;
    this.resize = new ResizeObserver(() => this.restart(true));
    this.seen = new IntersectionObserver(([entry]) => {
      this.visible = Boolean(entry?.isIntersecting);
      if (this.visible) this.schedule();
      else {
        cancelAnimationFrame(this.raf);
        this.raf = 0;
      }
    });
    if (fellBefore(`scene:${source.id}`)) {
      onError('This picture stopped the graphics of this browser last time');
      return;
    }
    cancelHostRelease();
    if (host?.gl.isContextLost()) {
      host.released = true;
      host.canvas.remove();
      host = undefined;
    }
    host ??= createHost();
    if (!host) {
      onError('WebGL2 unavailable');
      return;
    }
    host.owner?.stop();
    host.owner = this;
    slot.prepend(host.canvas);
    void this.compile();
    this.resize.observe(slot);
    this.seen.observe(slot);
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  private async compile(): Promise<void> {
    const at = host;
    if (!at || at.gl.isContextLost()) return;
    const { id, glsl } = this.source;
    const gone = () => this.disposed || host !== at || at.owner !== this || at.gl.isContextLost();
    try {
      if (!at.drawn.has(id)) this.start = watchStart(`scene:${id}`, COMPILING);
      const [program, present] = await Promise.all([
        programOf(at, id, () => fragment(glsl), UNIFORMS),
        programOf(at, 'present', () => PRESENT, ['uImage']),
      ]);
      if (gone()) return;
      // the compiler got through it; the first draw is watched on its own
      this.start?.passed();
      at.present = present;
      this.program = program;
      this.onError('');
      this.schedule();
    } catch (cause) {
      if (gone()) return;
      console.warn('Picture', id, cause);
      this.start?.passed();
      this.program = undefined;
      this.onError(cause instanceof Error ? cause.message : 'Shader unavailable');
    }
  }

  restore() {
    if (!host || host.owner !== this) return;
    this.measured = '';
    this.sample = 0;
    void this.compile();
  }

  update(state: PictureState) {
    this.state = state;
    this.restart(false);
  }

  /** The graphics went away: was it within the first moments of this picture? */
  fellAtStart(): boolean {
    return this.start?.failed() ?? false;
  }

  fail(message: string) {
    this.stop();
    this.program = undefined;
    this.ready = false;
    this.onReady(false);
    this.onError(message);
  }

  stop() {
    cancelAnimationFrame(this.raf);
    clearTimeout(this.timer);
    this.raf = 0;
  }

  dispose() {
    this.disposed = true;
    this.stop();
    if (!host?.gl.isContextLost()) this.start?.passed();
    this.program = undefined;
    this.resize.disconnect();
    this.seen.disconnect();
    document.removeEventListener('visibilitychange', this.onVisibility);
    if (host?.owner === this) {
      host.owner = undefined;
      host.canvas.remove();
      scheduleHostRelease();
    }
  }

  private restart(still: boolean) {
    this.resting = still;
    this.sample = 0;
    clearTimeout(this.timer);
    if (!still) {
      this.timer = window.setTimeout(() => {
        this.resting = true;
        this.sample = 0;
        this.schedule();
      }, SETTLE_MS);
    }
    this.schedule();
  }

  private presentOnly() {
    if (
      !host ||
      host.owner !== this ||
      !host.present ||
      !host.target ||
      host.gl.isContextLost() ||
      !host.canvas.width ||
      !host.canvas.height
    ) {
      return;
    }
    const { gl } = host;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, host.canvas.width, host.canvas.height);
    gl.disable(gl.BLEND);
    gl.useProgram(host.present.handle);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, host.target.texture);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private readonly onVisibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
      this.last = 0;
      return;
    }
    if (this.visible) {
      this.presentOnly();
      const samples =
        host && host.cost > VERY_SLOW_MS ? 16 : host && host.cost > SLOW_MS ? 28 : SAMPLES;
      if (!host?.target || this.sample < samples) this.schedule();
    }
  };

  private readonly schedule = () => {
    if (!this.raf && this.program && this.state && this.visible && !document.hidden) {
      this.raf = requestAnimationFrame(this.draw);
    }
  };

  private readonly draw = (now: number) => {
    this.raf = 0;
    const { program, state, slot } = this;
    if (!host || host.owner !== this || !program || !state || !host.present) return;
    const { gl, canvas } = host;
    const w = slot.clientWidth;
    const h = slot.clientHeight;
    if (!w || !h) return;

    const slow = host.cost > SLOW_MS;
    const verySlow = host.cost > VERY_SLOW_MS;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const scale = this.resting
      ? Math.min(dpr, verySlow ? 1 : slow ? 1.5 : 2)
      : Math.min(dpr, verySlow ? 0.45 : slow ? 0.7 : 1.25);
    const width = Math.max(1, Math.round(w * scale));
    const height = Math.max(1, Math.round(h * scale));
    const samples = verySlow ? 16 : slow ? 28 : SAMPLES;

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      this.sample = 0;
    }
    if (host.target?.width !== width || host.target.height !== height) {
      if (host.target) {
        gl.deleteTexture(host.target.texture);
        gl.deleteFramebuffer(host.target.frame);
      }
      host.target = createTarget(gl, width, height, host.float);
      if (
        host.float &&
        gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE &&
        !gl.isContextLost()
      ) {
        gl.deleteTexture(host.target.texture);
        gl.deleteFramebuffer(host.target.frame);
        host.float = false;
        host.target = createTarget(gl, width, height, false);
      }
      this.sample = 0;
    }

    if (!host.drawn.has(this.source.id)) {
      // only now: in a background tab this may be long after the compiler was done
      host.drawn.add(this.source.id);
      this.start = watchStart(`scene:${this.source.id}`);
    }
    gl.useProgram(program.handle);
    const [a0 = 0, a1 = 0, a2 = 0, a3 = 0, b0 = 0, b1 = 0, b2 = 0, b3 = 0] = state.values;
    gl.uniform4f(program.at.uA ?? null, a0, a1, a2, a3);
    gl.uniform4f(program.at.uB ?? null, b0, b1, b2, b3);
    gl.uniform1f(program.at.uDark ?? null, Number(state.dark));
    gl.disable(gl.BLEND);
    this.measure(gl, program, state, w / h, now);

    gl.bindFramebuffer(gl.FRAMEBUFFER, host.target.frame);
    gl.viewport(0, 0, width, height);
    gl.uniform2f(program.at.uRes ?? null, width, height);
    gl.uniform1f(program.at.uSample ?? null, this.sample);
    gl.uniform1f(program.at.uProbe ?? null, 0);
    if (this.sample > 0) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
      gl.blendColor(0, 0, 0, 1 / (this.sample + 1));
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.BLEND);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.useProgram(host.present.handle);
    gl.bindTexture(gl.TEXTURE_2D, host.target.texture);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    if (this.last) {
      const perMegapixel = (now - this.last) / Math.max(0.2, (width * height) / 1e6);
      host.cost += (Math.min(perMegapixel, 2000) - host.cost) * (host.cost ? 0.2 : 1);
    }
    if (!this.ready) {
      this.ready = true;
      this.onReady(true);
    }
    this.sample += 1;
    slot.dataset.samples = String(this.resting ? this.sample : 0);
    if (this.resting && this.sample < samples) {
      this.last = now;
      this.schedule();
    } else {
      this.last = 0;
      if (this.resting) slot.dataset.samples = 'done';
    }
  };

  /** Renders the measuring pass once per change and hands its pixels over. */
  private measure(
    gl: WebGL2RenderingContext,
    program: Program,
    state: PictureState,
    aspect: number,
    now: number,
  ) {
    const size = this.source.probe;
    if (!host || !size || !this.onProbe) return;
    const key = `${state.values.join()}|${aspect.toFixed(3)}`;
    if (key === this.measured) return;
    if (!this.resting && this.measured && now - this.lastMeasure < MEASURE_INTERVAL_MS) return;
    this.measured = key;
    this.lastMeasure = now;
    // Same shape as the picture, or everything measured would sit beside its place.
    const height = size;
    const width = Math.max(1, Math.round(height * Math.min(aspect, 3)));
    if (host.probe?.width !== width || host.probe.height !== height) {
      if (host.probe) {
        gl.deleteTexture(host.probe.texture);
        gl.deleteFramebuffer(host.probe.frame);
      }
      host.probe = createTarget(gl, width, height, false);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, host.probe.frame);
    gl.viewport(0, 0, width, height);
    gl.uniform2f(program.at.uRes ?? null, width, height);
    gl.uniform1f(program.at.uSample ?? null, 0);
    gl.uniform1f(program.at.uProbe ?? null, 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const bytes = width * height * 4;
    if (!host.probePixels || host.probePixels.length !== bytes) {
      host.probePixels = new Uint8Array(bytes);
    }
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, host.probePixels);
    this.onProbe(host.probePixels, width, height);
  }
}
