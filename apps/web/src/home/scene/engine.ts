/**
 * The renderer. A frame is: the wet reflection, the scene, fog, lens, time, and
 * then the print (bloom and film). Nothing is downloaded: geometry comes from
 * `snail.ts` and `street.ts`, textures are computed on the GPU at start.
 */
import {
  cameraFor,
  DISTANCE,
  frameFor,
  HOME_VIEW,
  project,
  rayThrough,
  type Camera,
  type Frame,
  type View,
} from './camera';
import { whenLinked } from '@/lib/linked';
import { Life } from './life';
import {
  add,
  cross,
  halton,
  kelvin,
  mul,
  multiply,
  norm,
  orthographic,
  sub,
  viewMatrix,
  type Mat4,
  type Vec3,
} from './maths';
import { buildPane, buildSnail, buildStalk, SHELL_CENTRE, WINDOW } from './snail';
import { buildLeaves, buildStones, buildStreet, RIM_LAMP } from './street';
import type { Mesh } from './mesh';
import * as Bake from './shaders/bake';
import { FULLSCREEN_VS, WORD_SLOTS } from './shaders/common';
import { GROUND_FS, GROUND_VS } from './shaders/ground';
import * as Lens from './shaders/lens';
import {
  PANE_FS,
  PANE_VS,
  SHADOW_FS,
  SHADOW_VS,
  solidFS,
  solidVS,
  type Material,
} from './shaders/snail';
import * as Street from './shaders/street';

export const WORD_COUNT = WORD_SLOTS.length;
type WordSlot = (typeof WORD_SLOTS)[number];
const NO_WORDS = new Float32Array(WORD_COUNT);

/**
 * Bloom: how much of the light at each blur size is handed on to the next wider one,
 * smallest first. Little stays in the smallest two, where nobody could tell it from the source.
 */
const SPREAD = [0.97, 0.95, 0.75, 0.5, 0.3] as const;

const later = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

interface Program {
  name: string;
  program: WebGLProgram;
  shaders: WebGLShader[];
  uniform: (name: string) => WebGLUniformLocation | null;
}
interface Target {
  w: number;
  h: number;
  texture: WebGLTexture;
  buffer: WebGLFramebuffer;
}
/** Which of the two pictures is being drawn: the visitor's, or the one without words. */
type Slot = 'words' | 'bare';

/** Everything that depends on the size of the picture. */
interface Buffers {
  w: number;
  h: number;
  mirror: Target;
  mirrorLevels: number;
  multisampled: WebGLFramebuffer;
  scene: Target;
  air: Target;
  mixed: Target;
  half: Target;
  blur: Target;
  lens: Target;
  /** Two targets each, made when a picture is first asked for. */
  history: Record<Slot, Target[]>;
  bloom: Target[];
  renderbuffers: WebGLRenderbuffer[];
  targets: Target[];
  used: number;
}

export interface FrameRequest {
  width: number;
  height: number;
  /** Weight of this frame against the ones before it: 1 replaces them. */
  keep: number;
  /** Follow the camera and reject history that no longer fits. Off while averaging a still. */
  moving: boolean;
  /** Lens samples. */
  taps: number;
  /** Left share of the picture shown without words, 0 to 1. */
  split: number;
  /** Overrides the crop chosen for this aspect ratio. */
  frame?: Frame;
}

/** Position, normal and four free numbers per vertex, back to back. */
function interleave(meshes: Mesh[]): Float32Array<ArrayBuffer> {
  const vertices = meshes.reduce((sum, m) => sum + m.pos.length / 3, 0);
  const data = new Float32Array(vertices * 10);
  let at = 0;
  for (const m of meshes)
    for (let i = 0; i < m.pos.length / 3; i++, at += 10) {
      for (let k = 0; k < 3; k++) {
        data[at + k] = m.pos[i * 3 + k] ?? 0;
        data[at + 3 + k] = m.nor[i * 3 + k] ?? 0;
      }
      for (let k = 0; k < 4; k++) data[at + 6 + k] = m.data[i * 4 + k] ?? 0;
    }
  return data;
}

export class SnailEngine {
  readonly life = new Life();
  /** Where each word is now, 0..1. */
  readonly words = new Float32Array(WORD_COUNT);
  view: View = { ...HOME_VIEW };

  private readonly gl: WebGL2RenderingContext;
  private readonly programs: Program[] = [];
  private readonly block = new Float32Array(140);
  private readonly sets = new Map<string, Buffers>();
  private readonly latest: Partial<Record<Slot, Target>> = {};
  private readonly anisotropy: EXT_texture_filter_anisotropic | null;
  /** Off once a multisampled buffer did not fit into this device. */
  private smoothEdges = true;
  private previous: Mat4 | undefined;
  private shadowSway: Vec3 = [9, 9, 9];
  private seed = 0;
  private shadowBuffer!: WebGLFramebuffer;
  private pr!: ReturnType<SnailEngine['declare']>;
  private geo!: ReturnType<SnailEngine['upload']>;
  private maps!: Awaited<ReturnType<SnailEngine['bake']>>;

  private constructor(gl: WebGL2RenderingContext) {
    this.gl = gl;
    this.anisotropy = gl.getExtension('EXT_texture_filter_anisotropic');
  }

  /** Resolves once every shader is linked, or to `undefined` when this browser cannot draw the scene. */
  static async create(canvas: HTMLCanvasElement): Promise<SnailEngine | undefined> {
    const gl = canvas.getContext('webgl2', {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
    });
    if (!gl) return undefined;
    // rendering into half floats: one of the two is enough
    if (
      !gl.getExtension('EXT_color_buffer_float') &&
      !gl.getExtension('EXT_color_buffer_half_float')
    )
      return undefined;
    gl.getExtension('OES_texture_float_linear');
    const engine = new SnailEngine(gl);
    engine.pr = engine.declare();
    // the driver compiles in the background; the mesh is built meanwhile, one piece per task
    await later(0);
    const snail = buildSnail();
    await later(0);
    const props = { leaves: buildLeaves(), stones: buildStones(), street: buildStreet() };
    await engine.linked();
    if (gl.isContextLost()) return undefined;
    engine.geo = engine.upload(snail, props);
    engine.maps = await engine.bake();
    if (gl.isContextLost()) return undefined;
    engine.fixed();
    return engine;
  }

  /* ───────── programs */

  /** Submits every program at once, so that the driver can compile them side by side. */
  private declare() {
    const { gl } = this;
    const make = (name: string, vs: string, fs: string): Program => {
      const program = gl.createProgram();
      const shaders = (
        [
          [gl.VERTEX_SHADER, vs],
          [gl.FRAGMENT_SHADER, fs],
        ] as const
      ).map(([type, source]) => {
        const shader = gl.createShader(type);
        if (!shader) throw new Error('context lost');
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        return shader;
      });
      gl.linkProgram(program);
      const known = new Map<string, WebGLUniformLocation | null>();
      const uniform = (key: string) => {
        let place = known.get(key);
        if (place === undefined) {
          place = gl.getUniformLocation(program, key);
          known.set(key, place);
        }
        return place;
      };
      const entry = { name, program, shaders, uniform };
      this.programs.push(entry);
      return entry;
    };
    const screen = (name: string, fs: string) => make(name, FULLSCREEN_VS, fs);
    const solid = (m: Material) => make(m, solidVS(m), solidFS(m));
    return {
      skin: solid('SKIN'),
      shell: solid('SHELL'),
      brass: solid('BRASS'),
      leaf: solid('LEAF'),
      stone: solid('STONE'),
      ground: make('ground', GROUND_VS, GROUND_FS),
      pane: make('pane', PANE_VS, PANE_FS),
      sky: make('sky', Street.SKY_VS, Street.SKY_FS),
      street: make('street', Street.STREET_VS, Street.STREET_FS),
      lights: make('lights', Street.LIGHTS_VS, Street.LIGHTS_FS),
      shadow: make('shadow', SHADOW_VS, SHADOW_FS),
      noise: screen('noise', Bake.NOISE_FS),
      groundH: screen('groundH', Bake.GROUND_H_FS),
      skinH: screen('skinH', Bake.SKIN_H_FS),
      slopes: screen('slopes', Bake.GROUND_N_FS),
      slab: make('slab', Bake.SLAB_VS, Bake.SLAB_FS),
      ao: screen('ao', Bake.GROUND_AO_FS),
      fog: screen('fog', Lens.FOG_FS),
      fogMix: screen('fogMix', Lens.FOG_MIX_FS),
      dofHalf: screen('dofHalf', Lens.DOF_HALF_FS),
      dof: screen('dof', Lens.DOF_FS),
      dofMix: screen('dofMix', Lens.DOF_MIX_FS),
      temporal: screen('temporal', Lens.TEMPORAL_FS),
      down: screen('down', Lens.DOWN_FS),
      up: screen('up', Lens.UP_FS),
      final: screen('final', Lens.FINAL_FS),
    };
  }

  private async linked(): Promise<void> {
    const { gl } = this;
    await whenLinked(
      gl,
      this.programs.map(({ program }) => program),
    );
    const parallel = gl.getExtension('KHR_parallel_shader_compile');
    for (const { name, program, shaders } of this.programs) {
      // without the extension each check waits for the driver, so let the page breathe in between
      if (!parallel) await later(0);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
        const log = shaders.map((s) => gl.getShaderInfoLog(s) ?? '').join('');
        throw new Error(`${name}: ${log}${gl.getProgramInfoLog(program) ?? ''}`);
      }
      for (const shader of shaders) gl.deleteShader(shader);
      const index = gl.getUniformBlockIndex(program, 'Frame');
      if (index !== gl.INVALID_INDEX) gl.uniformBlockBinding(program, index, 0);
    }
  }

  /* ───────── geometry */

  private upload(
    snail: ReturnType<typeof buildSnail>,
    props: { leaves: Mesh[]; stones: Mesh[]; street: ReturnType<typeof buildStreet> },
  ) {
    const { gl } = this;
    const vao = (setup: () => void) => {
      const array = gl.createVertexArray();
      gl.bindVertexArray(array);
      setup();
      gl.bindVertexArray(null);
      return array;
    };
    const buffer = (data: AllowSharedBufferSource, target: number = gl.ARRAY_BUFFER) => {
      gl.bindBuffer(target, gl.createBuffer());
      gl.bufferData(target, data, gl.STATIC_DRAW);
    };
    const attribute = (at: number, n: number, stride = 0, offset = 0, divisor = 0) => {
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, n, gl.FLOAT, false, stride, offset);
      if (divisor) gl.vertexAttribDivisor(at, divisor);
    };
    const solidLayout = () => {
      attribute(0, 3, 40, 0);
      attribute(1, 3, 40, 12);
      attribute(2, 4, 40, 24);
    };

    const groups: [Material, Mesh[]][] = [
      ['SHELL', [snail.shell]],
      ['SKIN', [snail.body]],
      ['BRASS', [snail.frame]],
      ['LEAF', props.leaves],
      ['STONE', props.stones],
    ];
    const ranges: { material: Material; start: number; count: number }[] = [];
    const index: number[] = [];
    let base = 0;
    for (const [material, meshes] of groups) {
      const start = index.length;
      for (const m of meshes) {
        for (const i of m.idx) index.push(i + base);
        base += m.pos.length / 3;
      }
      ranges.push({ material, start, count: index.length - start });
    }
    const solids = vao(() => {
      buffer(interleave(groups.flatMap(([, meshes]) => meshes)));
      solidLayout();
      buffer(new Uint32Array(index), gl.ELEMENT_ARRAY_BUFFER);
    });

    const paneMesh = buildPane();
    const pane = vao(() => {
      buffer(interleave([paneMesh]));
      solidLayout();
      buffer(new Uint16Array(paneMesh.idx), gl.ELEMENT_ARRAY_BUFFER);
    });
    const stalkMesh = buildStalk();
    const stalk = vao(() => {
      buffer(new Float32Array(stalkMesh.pos));
      attribute(0, 2);
      buffer(new Uint16Array(stalkMesh.idx), gl.ELEMENT_ARRAY_BUFFER);
    });

    const cube: number[] = [];
    for (let axis = 0; axis < 3; axis++)
      for (const s of [-1, 1])
        for (const [a, b] of [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, -1],
          [1, 1],
          [-1, 1],
        ] as const) {
          const v = [0, 0, 0, 0, 0, 0];
          v[axis] = s;
          v[(axis + 1) % 3] = a;
          v[(axis + 2) % 3] = b;
          v[axis + 3] = s;
          cube.push(...v);
        }
    const { street } = props;
    const boxes = vao(() => {
      buffer(new Float32Array(cube));
      attribute(0, 3, 24, 0);
      attribute(1, 3, 24, 12);
      buffer(new Float32Array(street.boxes));
      attribute(2, 4, 28, 0, 1);
      attribute(3, 3, 28, 16, 1);
    });
    const square = new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]);
    const lights = vao(() => {
      buffer(square);
      attribute(0, 2);
      buffer(new Float32Array(street.lights));
      attribute(1, 3, 40, 0, 1);
      attribute(2, 4, 40, 12, 1);
      attribute(3, 3, 40, 28, 1);
    });
    const quad = vao(() => {
      buffer(square);
      attribute(0, 2);
    });
    return {
      solids,
      ranges,
      indices: index.length,
      pane,
      paneIndices: paneMesh.idx.length,
      stalk,
      stalkIndices: stalkMesh.idx.length,
      boxes,
      boxCount: street.boxCount,
      lights,
      lightCount: street.lightCount,
      quad,
      empty: gl.createVertexArray(),
    };
  }

  /* ───────── targets and drawing helpers */

  private texture(
    w: number,
    h: number,
    internal: number,
    options: { levels?: number; wrap?: number; filter?: number; anisotropy?: number } = {},
  ): WebGLTexture {
    const { gl } = this;
    const { levels = 1, wrap = gl.CLAMP_TO_EDGE, filter = gl.LINEAR, anisotropy = 0 } = options;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, levels, internal, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      levels > 1 ? gl.LINEAR_MIPMAP_LINEAR : filter,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    if (anisotropy && this.anisotropy)
      gl.texParameterf(
        gl.TEXTURE_2D,
        this.anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,
        Math.min(
          anisotropy,
          Number(gl.getParameter(this.anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT)),
        ),
      );
    return texture;
  }
  private framebuffer(texture: WebGLTexture): WebGLFramebuffer {
    const { gl } = this;
    const buffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    return buffer;
  }
  private hdrTarget(w: number, h: number, levels = 1, filter?: number): Target {
    const { gl } = this;
    const size = [Math.max(2, w), Math.max(2, h)] as const;
    const texture = this.texture(...size, gl.RGBA16F, { levels, filter });
    return { w: size[0], h: size[1], texture, buffer: this.framebuffer(texture) };
  }
  private bind(unit: number, texture: WebGLTexture): void {
    this.gl.activeTexture(this.gl.TEXTURE0 + unit);
    this.gl.bindTexture(this.gl.TEXTURE_2D, texture);
  }
  private use(program: Program, samplers: Readonly<Record<string, WebGLTexture>> = {}): Program {
    this.gl.useProgram(program.program);
    Object.entries(samplers).forEach(([name, texture], unit) => {
      this.bind(unit, texture);
      this.gl.uniform1i(program.uniform(name), unit);
    });
    return program;
  }
  /**
   * Can this framebuffer be drawn into? A phone short of memory answers no here, or
   * reports an error, and would otherwise show a black picture. It waits for the
   * driver, so it is only asked after something was allocated.
   */
  private complete(buffer: WebGLFramebuffer): boolean {
    const { gl } = this;
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
    return gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  }
  private aim(target: Target): void {
    this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, target.buffer);
    this.gl.viewport(0, 0, target.w, target.h);
  }
  private fill(): void {
    this.gl.bindVertexArray(this.geo.empty);
    this.gl.drawArrays(this.gl.TRIANGLES, 0, 3);
  }

  /* ───────── work done once */

  private async bake() {
    const { gl, pr } = this;
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    const paint = (
      w: number,
      h: number,
      program: Program,
      options: { levels?: number; wrap?: number; anisotropy?: number; internal?: number },
      from?: WebGLTexture,
      strength = 0,
    ) => {
      const texture = this.texture(w, h, options.internal ?? gl.RGBA8, options);
      const buffer = this.framebuffer(texture);
      if (!this.complete(buffer)) throw new Error('No memory for the textures');
      gl.viewport(0, 0, w, h);
      this.use(program, from ? { uTex: from } : {});
      if (strength) gl.uniform2f(program.uniform('uAmp'), strength, 0);
      this.fill();
      if (options.levels) {
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.generateMipmap(gl.TEXTURE_2D);
      }
      gl.deleteFramebuffer(buffer);
      return texture;
    };
    const wrap = gl.REPEAT;
    // slopes taken from heights in steps of 1/255 would draw contour lines on every stone
    const internal = gl.RGBA16F;
    const noise = paint(512, 512, pr.noise, { levels: 10, wrap, anisotropy: 4 });
    const stones = paint(1024, 1024, pr.groundH, { wrap, internal });
    const ground = paint(1024, 1024, pr.slopes, { levels: 11, wrap, anisotropy: 8 }, stones, 5.2);
    const pores = paint(512, 512, pr.skinH, { wrap, internal });
    const skin = paint(512, 512, pr.slopes, { levels: 10, wrap, anisotropy: 4 }, pores, 4);

    // how high everything on the street reaches, seen from above, and how much sky that hides
    const slab = this.hdrTarget(720, 480, 1, gl.NEAREST);
    if (!this.complete(slab.buffer)) throw new Error('No memory for the textures');
    this.aim(slab);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendEquation(gl.MAX);
    this.use(pr.slab);
    gl.bindVertexArray(this.geo.solids);
    gl.drawElements(gl.TRIANGLES, this.geo.indices, gl.UNSIGNED_INT, 0);
    gl.blendEquation(gl.FUNC_ADD);
    gl.disable(gl.BLEND);
    await later(0);
    if (gl.isContextLost()) throw new Error('context lost');
    const open = paint(400, 268, pr.ao, {}, slab.texture);
    for (const texture of [stones, pores, slab.texture]) gl.deleteTexture(texture);
    gl.deleteFramebuffer(slab.buffer);

    const size = 1024;
    const shadow = this.texture(size, size, gl.DEPTH_COMPONENT24, {
      filter: gl.NEAREST,
    });
    this.shadowBuffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowBuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadow, 0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    if (!this.complete(this.shadowBuffer)) throw new Error('No shadow map');
    return { noise, ground, skin, open, shadow };
  }

  private put(at: number, v: Vec3, w = 0): void {
    this.block[at] = v[0];
    this.block[at + 1] = v[1];
    this.block[at + 2] = v[2];
    this.block[at + 3] = w;
  }

  /** The part of the uniform block that never changes. */
  private fixed(): void {
    const { gl } = this;
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.UNIFORM_BUFFER, buffer);
    gl.bufferData(gl.UNIFORM_BUFFER, this.block.byteLength, gl.DYNAMIC_DRAW);
    gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, buffer);
    const centre: Vec3 = [0, 0.7, 0.4];
    const f = norm(sub(centre, RIM_LAMP));
    const r = norm(cross(f, [0, 1, 0]));
    const u = cross(r, f);
    const from = sub(centre, mul(f, 8));
    this.block.set(multiply(orthographic(3.9, 2.5, 1, 15), viewMatrix(from, r, u, f)), 32);
    this.put(84, WINDOW.lamp, 0.016);
    this.put(88, WINDOW.c, WINDOW.r);
    this.put(92, WINDOW.n);
    this.put(96, WINDOW.u);
    this.put(100, WINDOW.v);
    this.put(104, RIM_LAMP);
    this.put(108, SHELL_CENTRE);
    this.put(112, kelvin(2600));
    // blue hour lies past the end of the Kelvin scale; ozone does the rest
    this.put(116, [0.175, 1.05, 2.935]);
    this.put(120, kelvin(8200));
    this.put(124, kelvin(2150));
  }

  private send(): void {
    this.gl.bufferSubData(this.gl.UNIFORM_BUFFER, 0, this.block);
  }

  private drawShadow(): void {
    const { gl, geo } = this;
    const { sway } = this.life;
    if (Math.hypot(...sub(sway, this.shadowSway)) < 0.004) return;
    this.shadowSway = [...sway];
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowBuffer);
    gl.viewport(0, 0, 1024, 1024);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    this.use(this.pr.shadow);
    gl.bindVertexArray(geo.solids);
    gl.drawElements(gl.TRIANGLES, geo.indices, gl.UNSIGNED_INT, 0);
  }

  /**
   * Buffers for one picture size. Two sizes are kept: moving and still. When they do
   * not fit, the ones not on the screen go first, then multisampling, and when that
   * is not enough there are none.
   */
  private buffersFor(w: number, h: number, frame?: Frame): Buffers | undefined {
    const { gl } = this;
    const key = `${w}x${h}`;
    const known = this.sets.get(key);
    if (known) {
      known.used = performance.now();
      return known;
    }
    if (this.sets.size >= 2) {
      let oldest: [string, Buffers] | undefined;
      for (const entry of this.sets) if (!oldest || entry[1].used < oldest[1].used) oldest = entry;
      if (oldest) this.release(...oldest);
    }
    for (;;) {
      // an error from before would be mistaken for one of ours
      for (let i = 0; i < 8 && gl.getError() !== gl.NO_ERROR; i++);
      const set = this.allocate(w, h, this.smoothEdges, frame);
      const fits =
        this.complete(set.multisampled) &&
        [...set.targets, ...set.history.words].every(({ buffer }) => this.complete(buffer)) &&
        gl.getError() === gl.NO_ERROR;
      if (fits) {
        this.sets.set(key, set);
        return set;
      }
      this.release(key, set);
      if (this.sets.size > 0) for (const entry of this.sets) this.release(...entry);
      else if (this.smoothEdges) this.smoothEdges = false;
      else return undefined;
    }
  }
  private allocate(w: number, h: number, smooth: boolean, frame?: Frame): Buffers {
    const { gl } = this;
    const targets: Target[] = [];
    const target = (tw: number, th: number, levels = 1) => {
      const t = this.hdrTarget(tw, th, levels);
      targets.push(t);
      return t;
    };
    const renderbuffers: WebGLRenderbuffer[] = [];
    const storage = (format: number, sw: number, sh: number, samples: number) => {
      const b = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, b);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, format, sw, sh);
      renderbuffers.push(b);
      return b;
    };
    const attach = (point: number, b: WebGLRenderbuffer) =>
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, point, gl.RENDERBUFFER, b);
    const hw = w >> 1;
    const hh = h >> 1;
    const levels = Math.min(Math.floor(Math.log2(Math.max(hw, hh))) + 1, 6);
    const mirror = target(hw, hh, levels);
    gl.bindFramebuffer(gl.FRAMEBUFFER, mirror.buffer);
    attach(gl.DEPTH_ATTACHMENT, storage(gl.DEPTH_COMPONENT24, mirror.w, mirror.h, 0));

    const supported: unknown = gl.getInternalformatParameter(
      gl.RENDERBUFFER,
      gl.RGBA16F,
      gl.SAMPLES,
    );
    const most = supported instanceof Int32Array ? (supported[0] ?? 0) : 0;
    // every frame is jittered as well, so two are enough on anything but a small picture
    const samples = smooth ? Math.min(w * h > 7e5 ? 2 : 4, most) : 0;
    const multisampled = gl.createFramebuffer();
    const colour = storage(gl.RGBA16F, w, h, samples);
    const depth = storage(gl.DEPTH_COMPONENT24, w, h, samples);
    gl.bindFramebuffer(gl.FRAMEBUFFER, multisampled);
    attach(gl.COLOR_ATTACHMENT0, colour);
    attach(gl.DEPTH_ATTACHMENT, depth);

    const bloom: Target[] = [];
    // the glow is as wide on a small moving frame as it is on the finished one
    const shrink = 2 * this.sizeOf(w, h, frame);
    let [bw, bh] = [Math.round(w / shrink), Math.round(h / shrink)];
    for (; bloom.length < 6 && Math.min(bw, bh) > 3; bw >>= 1, bh >>= 1) bloom.push(target(bw, bh));
    return {
      w,
      h,
      mirror,
      mirrorLevels: levels - 1,
      multisampled,
      scene: target(w, h),
      air: target(hw, hh),
      mixed: target(w, h),
      half: target(hw, hh),
      blur: target(hw, hh),
      lens: target(w, h),
      history: { words: [this.hdrTarget(w, h), this.hdrTarget(w, h)], bare: [] },
      bloom,
      renderbuffers,
      targets,
      used: performance.now(),
    };
  }
  private release(key: string, set: Buffers): void {
    const { gl } = this;
    this.discard(set.targets);
    this.discard([...set.history.words, ...set.history.bare]);
    for (const b of set.renderbuffers) gl.deleteRenderbuffer(b);
    gl.deleteFramebuffer(set.multisampled);
    this.sets.delete(key);
  }
  private discard(targets: readonly Target[]): void {
    for (const t of targets) {
      this.gl.deleteTexture(t.texture);
      this.gl.deleteFramebuffer(t.buffer);
      for (const slot of ['words', 'bare'] as const)
        if (this.latest[slot] === t) delete this.latest[slot];
    }
  }
  /** Gives up every buffer that depends on the size, to make room for one large picture. */
  empty(): void {
    for (const entry of this.sets) this.release(...entry);
  }
  /** Keeps only the buffers of the picture on the screen. */
  trim(): void {
    const shown = this.latest.words ?? this.latest.bare;
    for (const [key, set] of this.sets)
      if (set.w !== shown?.w || set.h !== shown.h) this.release(key, set);
  }

  /* ───────── one frame */

  /** uMir = -1 draws everything upside down, for the wet street to look up. */
  private drawWorld(mirror: 1 | -1, set: Buffers): void {
    const { gl, pr, geo, maps } = this;
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    // near things first, so that hidden pixels cost nothing
    const programs: Record<Material, Program> = {
      SKIN: pr.skin,
      SHELL: pr.shell,
      BRASS: pr.brass,
      LEAF: pr.leaf,
      STONE: pr.stone,
    };
    for (const { material, start, count } of geo.ranges) {
      const p = this.use(programs[material], {
        uSkin: maps.skin,
        uNoise: maps.noise,
        uShadow: maps.shadow,
      });
      gl.uniform1f(p.uniform('uMir'), mirror);
      gl.uniform1f(p.uniform('uStalk'), 0);
      gl.bindVertexArray(geo.solids);
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, start * 4);
      if (material !== 'SKIN') continue;
      gl.uniform1f(p.uniform('uStalk'), 1);
      gl.bindVertexArray(geo.stalk);
      for (const { a, b, c, radius, bulb, eye } of this.life.poses()) {
        gl.uniform4f(p.uniform('uA'), ...a, radius);
        gl.uniform4f(p.uniform('uB'), ...b, bulb);
        gl.uniform4f(p.uniform('uC'), ...c, 1);
        gl.uniform1f(p.uniform('uEye'), eye);
        gl.drawElements(gl.TRIANGLES, geo.stalkIndices, gl.UNSIGNED_SHORT, 0);
      }
    }
    gl.uniform1f(this.use(pr.pane).uniform('uMir'), mirror);
    gl.bindVertexArray(geo.pane);
    gl.drawElements(gl.TRIANGLES, geo.paneIndices, gl.UNSIGNED_SHORT, 0);
    if (mirror > 0) {
      const p = this.use(pr.ground, {
        uGround: maps.ground,
        uNoise: maps.noise,
        uShadow: maps.shadow,
        uRefl: set.mirror.texture,
        uAO: maps.open,
      });
      gl.uniform1f(p.uniform('uMips'), set.mirrorLevels);
      gl.bindVertexArray(geo.quad);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
    gl.uniform1f(this.use(pr.street).uniform('uMir'), mirror);
    gl.bindVertexArray(geo.boxes);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, geo.boxCount);
    gl.uniform1f(this.use(pr.sky).uniform('uMir'), mirror);
    this.fill();
    gl.disable(gl.DEPTH_TEST);
  }

  private drawLights(mirror: 1 | -1, scene: WebGLTexture): void {
    const { gl, geo } = this;
    const p = this.use(this.pr.lights, { uScene: scene });
    gl.uniform1f(p.uniform('uMir'), mirror);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    // in the mirror the snail hides the lights behind it; in the scene the shader sees to that
    if (mirror < 0) gl.enable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.bindVertexArray(geo.lights);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, geo.lightCount);
    gl.depthMask(true);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
  }

  private drawSlot(slot: Slot, set: Buffers, words: Float32Array, request: FrameRequest): void {
    const { gl, pr, maps } = this;
    const { w, h } = set;
    const word = (name: WordSlot) => words[WORD_SLOTS.indexOf(name)] ?? 0;
    this.block.set(words, 68);
    const aperture = word('BOKEH');
    // the lens belongs to the image plane, not to the pixels: every size and crop blurs alike
    const size = this.sizeOf(w, h, request.frame);
    const blur = 29.1 * size * aperture * aperture * (3 - 2 * aperture);
    // focus sits on the window and the near eye
    this.block.set([DISTANCE - 0.6, blur, request.taps, size], 80);
    this.send();

    // with a seam in the picture, each side only draws its own part
    const seam = Math.round(request.split * w);
    const cut = request.split > 0 && request.split < 1;
    const from = cut && slot === 'words' ? Math.max(0, seam - 24) : 0;
    const to = cut && slot === 'bare' ? Math.min(w, seam + 24) : w;

    gl.disable(gl.BLEND);
    gl.clearColor(0, 0, 0, 0);
    this.aim(set.mirror);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    this.drawWorld(-1, set);
    this.drawLights(-1, maps.noise);
    gl.bindTexture(gl.TEXTURE_2D, set.mirror.texture);
    gl.generateMipmap(gl.TEXTURE_2D);

    gl.bindFramebuffer(gl.FRAMEBUFFER, set.multisampled);
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(from, 0, to - from, h);
    this.drawWorld(1, set);
    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, set.multisampled);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, set.scene.buffer);
    gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    // a phone keeps these in fast memory and need not write them out
    gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);

    const fullScissor = () => {
      if (!cut) return;
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(from, 0, to - from, h);
    };
    const halfScissor = (tw: number, th: number) => {
      if (!cut) return;
      const hf = Math.max(0, (from >> 1) - 16);
      const ht = Math.min(tw, ((to + 1) >> 1) + 16);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(hf, 0, Math.max(0, ht - hf), th);
    };

    let picture = set.scene;
    if (word('FOG') > 0) {
      this.aim(set.air);
      halfScissor(set.air.w, set.air.h);
      this.use(pr.fog, { uScene: set.scene.texture, uNoise: maps.noise, uShadow: maps.shadow });
      this.fill();
      this.aim(set.mixed);
      fullScissor();
      this.use(pr.fogMix, { uScene: set.scene.texture, uFog: set.air.texture });
      this.fill();
      picture = set.mixed;
    }
    if (blur > 0.4) {
      this.aim(set.half);
      halfScissor(set.half.w, set.half.h);
      this.use(pr.dofHalf, { uScene: picture.texture });
      this.fill();
      this.aim(set.blur);
      halfScissor(set.blur.w, set.blur.h);
      this.use(pr.dof, { uHalf: set.half.texture });
      this.fill();
      this.aim(set.lens);
      fullScissor();
      this.use(pr.dofMix, {
        uScene: picture.texture,
        uBlur: set.blur.texture,
      });
      this.fill();
    } else {
      if (cut) gl.disable(gl.SCISSOR_TEST);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, picture.buffer);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, set.lens.buffer);
      gl.blitFramebuffer(from, 0, to, h, from, 0, to, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      this.aim(set.lens);
      fullScissor();
    }
    this.drawLights(1, set.scene.texture);

    const past = this.latest[slot];
    const pair = set.history[slot];
    const next = pair[0] === past ? (pair[1] ?? set.lens) : (pair[0] ?? set.lens);
    this.aim(next);
    fullScissor();
    const p = this.use(pr.temporal, {
      uNow: set.lens.texture,
      uThen: past?.texture ?? set.lens.texture,
      uScene: set.scene.texture,
    });
    gl.uniform2f(p.uniform('uKeep'), past ? request.keep : 1, request.moving ? 1 : 0);
    this.fill();
    if (cut) gl.disable(gl.SCISSOR_TEST);
    this.latest[slot] = next;
  }

  /** Pixels per unit of the image plane, as a share of the 1608 the look was tuned at. */
  private sizeOf(w: number, h: number, frame = frameFor(w / h)): number {
    return h / (2 * frame.halfH) / 1608;
  }

  camera(width: number, height: number, frame?: Frame): Camera {
    return cameraFor(this.view, frame ?? frameFor(width / height), [0, 0]);
  }

  /**
   * Draws one frame into the running average. Show it with `present`. False when this
   * device has no memory for a picture of that size.
   */
  render(request: FrameRequest): boolean {
    const { width: w, height: h, split } = request;
    // nobody will see this frame, and that is not the memory's fault
    if (this.gl.isContextLost()) return true;
    const set = this.buffersFor(w, h, request.frame);
    if (!set || (split > 0 && !this.pairFor('bare', set))) return false;
    this.seed = (this.seed + 1) % 4096;
    const turn = this.seed % 64;
    const camera = cameraFor(this.view, request.frame ?? frameFor(w / h), [
      (halton(turn + 1, 2) * 2 - 1) / w,
      (halton(turn + 1, 3) * 2 - 1) / h,
    ]);
    const { life } = this;
    this.block.set(camera.matrix, 0);
    this.block.set(this.previous ?? camera.steady, 16);
    this.put(48, camera.eye, turn);
    this.put(52, camera.right);
    this.put(56, camera.up);
    this.put(60, camera.forward);
    this.block.set([w, h, 1 / w, 1 / h], 64);
    this.block[95] = life.tail;
    this.put(128, life.sway, life.lamp);
    this.block.set([life.drip.x, life.drip.z, life.drip.age, life.drip.strength], 132);
    this.send();
    this.drawShadow();
    if (split < 1) this.drawSlot('words', set, this.words, request);
    if (split > 0) this.drawSlot('bare', set, NO_WORDS, request);
    // the plain picture is only kept while somebody compares
    else for (const { history } of this.sets.values()) this.discard(history.bare.splice(0));
    this.previous = camera.steady;
    return true;
  }

  /** The two pictures a running average alternates between. The plain one is only made for comparing. */
  private pairFor(slot: Slot, set: Buffers): Target[] | undefined {
    const pair = set.history[slot];
    if (pair.length) return pair;
    pair.push(this.hdrTarget(set.w, set.h), this.hdrTarget(set.w, set.h));
    if (pair.every(({ buffer }) => this.complete(buffer))) return pair;
    this.discard(pair.splice(0));
    return undefined;
  }

  /** Prints the running average to the canvas. */
  present(width: number, height: number, split: number, frame?: Frame): void {
    const { gl, pr } = this;
    if (gl.isContextLost()) return;
    const words = this.latest.words ?? this.latest.bare;
    const bare = this.latest.bare ?? words;
    if (!words || !bare) return;
    const set = this.sets.get(`${words.w}x${words.h}`);
    if (!set) return;
    this.block.set(this.words, 68);
    this.send();
    const glow = this.words[WORD_SLOTS.indexOf('BLOOM')] ?? 0;
    const bloom = set.bloom[0];
    if (glow > 0 && bloom) {
      const p = this.use(pr.down);
      let source: Target = words;
      for (const b of set.bloom) {
        this.aim(b);
        this.use(p, { uTex: source.texture });
        this.fill();
        source = b;
      }
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      for (let i = set.bloom.length - 1; i > 0; i--) {
        const small = set.bloom[i];
        const large = set.bloom[i - 1];
        if (!small || !large) continue;
        this.aim(large);
        const q = this.use(pr.up, { uTex: small.texture });
        gl.uniform1f(q.uniform('uMix'), SPREAD[i - 1] ?? 0.5);
        this.fill();
      }
      gl.disable(gl.BLEND);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    const p = this.use(pr.final, {
      uHdr: words.texture,
      uBloom: bloom?.texture ?? words.texture,
      uBare: bare.texture,
    });
    const [x, y] = project(WINDOW.c, this.camera(width, height, frame));
    gl.uniform4f(p.uniform('uOut'), width, height, x, 1 - y);
    gl.uniform1f(p.uniform('uSplit'), split);
    this.fill();
  }

  /** The point in front of the snail that lies under a point of the picture. */
  pointUnder(x: number, y: number, frame: Frame, depth = DISTANCE - 1.4): Vec3 {
    const camera = this.camera(1, 1, frame);
    return add(camera.eye, mul(rayThrough(x, y, camera), depth));
  }
  /** What the picture shows at a point: the window, the animal, or neither. */
  hit(x: number, y: number, frame: Frame): 'window' | 'snail' | undefined {
    const camera = this.camera(1, 1, frame);
    const near = (p: Vec3, r: number) => {
      const [px, py] = project(p, camera);
      return Math.hypot((px - x) * frame.halfW, (py - y) * frame.halfH) * 2 * DISTANCE < r;
    };
    if (near(WINDOW.c, WINDOW.r * 1.25)) return 'window';
    const animal: [Vec3, number][] = [
      [SHELL_CENTRE, 1.1],
      [[0.9, 0.6, 0], 0.55],
      [[1.75, 1.15, 0], 0.4],
      [[2.1, 1.85, 0], 0.4],
      [[-1.5, 0.15, 0], 0.4],
    ];
    return animal.some(([p, r]) => near(p, r)) ? 'snail' : undefined;
  }

  /** Gives the memory back at once instead of when the browser gets round to it. */
  dispose(): void {
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  get stats() {
    return { triangles: this.geo.indices / 3, lights: this.geo.lightCount };
  }
}
