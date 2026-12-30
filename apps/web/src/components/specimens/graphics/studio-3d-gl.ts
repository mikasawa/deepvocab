import { whenLinked } from '@/lib/linked';
import { COMPILING, fellBefore, watchStart } from '@/lib/once';
import { clamp } from '../shared/canvas-kit';
import type { Studio3DSceneSpec } from './studio-3d-types';

export const VERTEX_SOURCE_GL2 = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

export const VERTEX_SOURCE_GL1 = `attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

export function fragmentSource(scene: Studio3DSceneSpec, version: 2 | 1) {
  const header =
    version === 2
      ? `#version 300 es
precision highp float;
uniform vec2 uResolution, uJitter;
uniform vec3 uCamPos, uCamTarget;
uniform float uTime, uSplit, uFovTan, uParamA, uParamB, uDarkTheme, uDefect;
out vec4 studioColor;`
      : `precision highp float;
uniform vec2 uResolution, uJitter;
uniform vec3 uCamPos, uCamTarget;
uniform float uTime, uSplit, uFovTan, uParamA, uParamB, uDarkTheme, uDefect;
mat2 transpose(mat2 m) { return mat2(m[0][0], m[1][0], m[0][1], m[1][1]); }
float round(float x) { return floor(x + 0.5); }
vec2 round(vec2 x) { return floor(x + 0.5); }
vec3 round(vec3 x) { return floor(x + 0.5); }`;

  const outputStmt =
    version === 2 ? 'studioColor = vec4(rgb, 1.0);' : 'gl_FragColor = vec4(rgb, 1.0);';

  return `${header}

vec3 acesFilm(vec3 x) {
  return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14), 0.0, 1.0);
}
vec3 studioSRGB(vec3 x) {
  return mix(12.92*x, 1.055*pow(x,vec3(1.0/2.4))-0.055, step(vec3(0.0031308), x));
}
#line 1
${scene.fragmentBody}

void main() {
  vec3 forward = normalize(uCamTarget - uCamPos);
  vec3 right = normalize(cross(forward, vec3(0,1,0)));
  vec3 up = cross(right, forward);
  vec2 screen = (2.0*(gl_FragCoord.xy+uJitter)-uResolution)/uResolution.y;
  vec3 ray = normalize(forward + uFovTan*(right*screen.x + up*screen.y));
  float divider = uSplit*uResolution.x;
  vec3 rgb = renderScene(uCamPos, ray, gl_FragCoord.x >= divider);
  ${scene.handlesToneMapping ? '' : 'rgb = studioSRGB(acesFilm(max(rgb, vec3(0))));'}
  if (uSplit > 0.01 && uSplit < 0.99 && floor(gl_FragCoord.x)==floor(divider))
    rgb = mix(rgb, vec3(1), 0.86);
  ${outputStmt}
}`;
}

type GlContext = WebGL2RenderingContext | WebGLRenderingContext;

interface CompiledScene {
  program: WebGLProgram;
  aPos: number;
  uResolution: WebGLUniformLocation | null;
  uJitter: WebGLUniformLocation | null;
  uCamPos: WebGLUniformLocation | null;
  uCamTarget: WebGLUniformLocation | null;
  uFovTan: WebGLUniformLocation | null;
  uTime: WebGLUniformLocation | null;
  uSplit: WebGLUniformLocation | null;
  uParamA: WebGLUniformLocation | null;
  uParamB: WebGLUniformLocation | null;
  uDarkTheme: WebGLUniformLocation | null;
}

interface ActiveLease {
  onContextLost: () => 'at the start' | 'later';
  onContextRestored: () => void;
  suspend: () => void;
}

interface Average {
  texture: WebGLTexture;
  frame: WebGLFramebuffer;
  width: number;
  height: number;
}

interface SharedWebGLHost {
  canvas: HTMLCanvasElement | null;
  gl: GlContext | null;
  version: 2 | 1 | 0;
  quadBuffer: WebGLBuffer | null;
  vertexShader: WebGLShader | null;
  /** Every scene asked for so far, some of them still with the compiler. */
  programs: Map<string, Promise<CompiledScene>>;
  /** Scenes this context has drawn. The first draw is where a driver falls over. */
  drawn: Set<string>;
  /** Where samples are averaged. Absent on WebGL1 and without half-float buffers. */
  average: Average | null;
  active: ActiveLease | null;
  lastError: string;
  /** Samples a moving frame gets. Doubled while there is time to spare, back to one when there is not. */
  perFrame: number;
  mostPerFrame: number;
  slowGpu: boolean;
  verySlowGpu: boolean;
  slowStrikes: number;
  verySlowStrikes: number;
}

const HOST: SharedWebGLHost = {
  canvas: null,
  gl: null,
  version: 0,
  quadBuffer: null,
  vertexShader: null,
  programs: new Map(),
  drawn: new Set(),
  average: null,
  active: null,
  lastError: '',
  perFrame: 1,
  mostPerFrame: 4,
  slowGpu: false,
  verySlowGpu: false,
  slowStrikes: 0,
  verySlowStrikes: 0,
};

function clearPrograms() {
  HOST.programs.clear();
  HOST.drawn.clear();
  HOST.vertexShader = null;
  HOST.quadBuffer = null;
  HOST.average = null;
}

/** The buffer that samples are averaged in, at this size. Nothing when this device has none. */
function averageFor(gl: GlContext, width: number, height: number): Average | null {
  // a browser with WebGL1 alone does not even have the name of the newer context
  if (!('texStorage2D' in gl)) return null;
  const known = HOST.average;
  if (known?.width === width && known.height === height) return known;
  if (known) {
    gl.deleteTexture(known.texture);
    gl.deleteFramebuffer(known.frame);
    HOST.average = null;
  }
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float'))
    return null;
  const texture = gl.createTexture();
  const frame = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, width, height);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  const fits = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  if (!fits) {
    gl.deleteTexture(texture);
    gl.deleteFramebuffer(frame);
    return null;
  }
  HOST.average = { texture, frame, width, height };
  return HOST.average;
}

function onHostContextLost(event: Event) {
  clearPrograms();
  // a scene that fell at its start would take the browser's graphics down again
  if (HOST.active?.onContextLost() !== 'at the start') event.preventDefault();
}

function onHostContextRestored() {
  clearPrograms();
  HOST.active?.onContextRestored();
}

function teardownHost() {
  HOST.active?.suspend();
  HOST.active = null;
  if (HOST.canvas) {
    HOST.canvas.removeEventListener('webglcontextlost', onHostContextLost);
    HOST.canvas.removeEventListener('webglcontextrestored', onHostContextRestored);
    HOST.canvas.remove();
  }
  HOST.canvas = null;
  HOST.gl = null;
  HOST.version = 0;
  clearPrograms();
}

function createStyledCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('data-drag', '');
  canvas.setAttribute('role', 'img');
  canvas.style.position = 'absolute';
  canvas.style.inset = '0';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  return canvas;
}

const CONTEXT_ATTRIBUTES: WebGLContextAttributes = {
  antialias: false,
  alpha: false,
  depth: false,
  stencil: false,
  preserveDrawingBuffer: false,
  failIfMajorPerformanceCaveat: false,
};

const CONTEXT_ATTEMPTS: ReadonlyArray<{
  kind: 'webgl2' | 'webgl' | 'experimental-webgl';
  version: 2 | 1;
  attrs?: WebGLContextAttributes;
}> = [
  { kind: 'webgl2', version: 2, attrs: CONTEXT_ATTRIBUTES },
  { kind: 'webgl2', version: 2 },
  { kind: 'webgl', version: 1, attrs: CONTEXT_ATTRIBUTES },
  { kind: 'webgl', version: 1 },
  { kind: 'experimental-webgl', version: 1 },
];

function requestContext(
  canvas: HTMLCanvasElement,
  kind: 'webgl2' | 'webgl' | 'experimental-webgl',
  attrs?: WebGLContextAttributes,
): GlContext | null {
  const raw = attrs ? canvas.getContext(kind, attrs) : canvas.getContext(kind);
  return raw && 'createShader' in raw ? raw : null;
}

function ensureHost(
  slot: HTMLElement,
  forceRecreate = false,
): {
  canvas: HTMLCanvasElement | null;
  gl: GlContext | null;
  version: 2 | 1 | 0;
  reason: string;
} {
  if (forceRecreate || (HOST.gl && HOST.gl.isContextLost())) {
    teardownHost();
  }

  if (HOST.canvas && HOST.gl && HOST.version) {
    if (HOST.canvas.parentNode !== slot) {
      slot.appendChild(HOST.canvas);
    }
    return { canvas: HOST.canvas, gl: HOST.gl, version: HOST.version, reason: '' };
  }

  HOST.lastError = '';
  for (const attempt of CONTEXT_ATTEMPTS) {
    const canvas = createStyledCanvas();
    let creationError = '';
    const onCreateError = (event: Event) => {
      if (
        'statusMessage' in event &&
        typeof event.statusMessage === 'string' &&
        event.statusMessage
      ) {
        creationError = event.statusMessage;
      }
    };
    canvas.addEventListener('webglcontextcreationerror', onCreateError);
    // Attach to the live DOM before calling getContext for strict browsers/WebViews.
    slot.appendChild(canvas);
    let gl: GlContext | null = null;
    try {
      gl = requestContext(canvas, attempt.kind, attempt.attrs);
    } catch (cause) {
      creationError = cause instanceof Error ? cause.message : String(cause);
    }
    canvas.removeEventListener('webglcontextcreationerror', onCreateError);

    if (gl && !gl.isContextLost()) {
      canvas.addEventListener('webglcontextlost', onHostContextLost);
      canvas.addEventListener('webglcontextrestored', onHostContextRestored);
      HOST.canvas = canvas;
      HOST.gl = gl;
      HOST.version = attempt.version;
      HOST.lastError = '';
      return { canvas, gl, version: attempt.version, reason: '' };
    }

    if (creationError) HOST.lastError = creationError;
    canvas.remove();
  }

  return {
    canvas: null,
    gl: null,
    version: 0,
    reason: HOST.lastError || 'WebGL disabled or blocked in this browser',
  };
}

function ensureQuadBuffer(gl: GlContext): WebGLBuffer | null {
  if (HOST.quadBuffer) return HOST.quadBuffer;
  const buf = gl.createBuffer();
  if (!buf) return null;
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  HOST.quadBuffer = buf;
  return buf;
}

function compileShader(gl: GlContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('WebGL shader allocation failed');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

async function compileScene(
  gl: GlContext,
  version: 2 | 1,
  scene: Studio3DSceneSpec,
): Promise<CompiledScene> {
  const vertex = (HOST.vertexShader ??= compileShader(
    gl,
    gl.VERTEX_SHADER,
    version === 2 ? VERTEX_SOURCE_GL2 : VERTEX_SOURCE_GL1,
  ));
  const frag = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource(scene, version));
  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(frag);
    throw new Error('WebGL program allocation failed');
  }
  gl.attachShader(program, vertex);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  await whenLinked(gl, [program]);
  // only now, because every one of these questions waits for the compiler
  const linked: unknown = gl.getProgramParameter(program, gl.LINK_STATUS);
  const log = linked ? '' : gl.getShaderInfoLog(frag) || gl.getProgramInfoLog(program);
  gl.deleteShader(frag);
  if (!linked) {
    gl.deleteProgram(program);
    throw new Error(log || 'Shader linking failed');
  }
  const u = (name: string) => gl.getUniformLocation(program, name);
  return {
    program,
    aPos: version === 1 ? gl.getAttribLocation(program, 'aPos') : -1,
    uResolution: u('uResolution'),
    uJitter: u('uJitter'),
    uCamPos: u('uCamPos'),
    uCamTarget: u('uCamTarget'),
    uFovTan: u('uFovTan'),
    uTime: u('uTime'),
    uSplit: u('uSplit'),
    uParamA: u('uParamA'),
    uParamB: u('uParamB'),
    uDarkTheme: u('uDarkTheme'),
  };
}

/** A scene of this context, compiled once. A failure is not kept: the next request tries again. */
function getCompiledScene(
  gl: GlContext,
  version: 2 | 1,
  scene: Studio3DSceneSpec,
): Promise<CompiledScene> {
  const { programs } = HOST;
  const known = programs.get(scene.id);
  if (known) return known;
  const compiled = compileScene(gl, version, scene);
  programs.set(scene.id, compiled);
  compiled.catch(() => {
    if (programs.get(scene.id) === compiled) programs.delete(scene.id);
  });
  return compiled;
}

interface Settings {
  split: number;
  a: number;
  b: number;
  dark: boolean;
  paused: boolean;
  reduced: boolean;
}

export interface StudioController {
  setAccessibility: (label: string, focusable: boolean) => void;
  zoom: (delta: number) => void;
  update: (next: Settings) => void;
  orbit: (dx: number, dy: number) => void;
  interact: () => void;
  reset: () => void;
  dispose: () => void;
}

const SETTLE_DELAY_MS = 110;
const INTERACTIVE_SCALE = 0.65;
/** Samples averaged into a picture at rest: on a normal, a slow and a very slow machine. */
const REST_SAMPLES = { normal: 32, slow: 12, verySlow: 4 };

export function createStudioController(
  slot: HTMLElement,
  scene: Studio3DSceneSpec,
  forceRecreate: boolean,
  onError: (message: string) => void,
  /** Whether there is a picture on the canvas. Until then the stored one belongs there. */
  onReady: (ready: boolean) => void,
): StudioController | null {
  const note = `scene:${scene.id}`;
  // "Try 3D again" asks for it in so many words
  if (!forceRecreate && fellBefore(note)) {
    onError('This scene stopped the graphics of this browser last time');
    return null;
  }
  const { canvas: maybeCanvas, gl: maybeGl, version, reason } = ensureHost(slot, forceRecreate);
  if (!maybeGl || !maybeCanvas || !version) {
    onError(reason || 'WebGL unavailable');
    return null;
  }
  const canvas: HTMLCanvasElement = maybeCanvas;
  const gl: GlContext = maybeGl;
  const glVersion: 2 | 1 = version;

  let compiled: CompiledScene | null = null;
  let isColdCompile = false;
  let ready = false;
  let disposed = false;

  const camera = scene.camera;
  const [tx, ty, tz] = camera.target;
  const initial = () => ({ yaw: camera.yaw, pitch: camera.pitch, distance: camera.distance });
  const current = initial();
  const goal = initial();

  let settings: Settings | null = null;
  let elapsed = 0;
  let last = 0;
  let raf = 0;
  let settleTimer = 0;
  let emaFrameMs = 16;
  let visible = true;
  let manual = false;
  let interacting = false;
  let needsSettle = false;
  /** Samples in the average so far, and whether the last frame was already at rest. */
  let sample = 0;
  let rested = false;
  let start: ReturnType<typeof watchStart> | undefined;

  function clearSettleTimer() {
    if (settleTimer) {
      window.clearTimeout(settleTimer);
      settleTimer = 0;
    }
  }

  function suspend() {
    cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
    clearSettleTimer();
  }

  function scheduleSettle() {
    clearSettleTimer();
    settleTimer = window.setTimeout(() => {
      settleTimer = 0;
      interacting = false;
      if (!disposed && needsSettle) restart();
    }, SETTLE_DELAY_MS);
  }

  function markInteractive() {
    interacting = true;
    needsSettle = true;
    scheduleSettle();
  }

  /** Something the picture depends on changed: the average so far is worth nothing. */
  function restart() {
    sample = 0;
    invalidate();
  }

  function invalidate() {
    if (
      disposed ||
      HOST.active !== lease ||
      !compiled ||
      !visible ||
      document.hidden ||
      gl.isContextLost()
    ) {
      cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
      return;
    }
    if (!raf) raf = requestAnimationFrame(draw);
  }

  async function compileActive(): Promise<void> {
    if (gl.isContextLost()) {
      onError('Graphics context interrupted');
      return;
    }
    const known = HOST.programs.has(scene.id);
    const gone = () => disposed || HOST.active !== lease || HOST.gl !== gl || gl.isContextLost();
    if (!HOST.drawn.has(scene.id)) start = watchStart(note, COMPILING);
    try {
      const result = await getCompiledScene(gl, glVersion, scene);
      if (gone()) return;
      // the compiler got through it; the first draw is watched on its own
      start?.passed();
      compiled = result;
      isColdCompile = !known;
      onError('');
      restart();
    } catch (cause) {
      if (gone()) return;
      console.warn('Studio3D', scene.id, cause);
      start?.passed();
      compiled = null;
      onError(cause instanceof Error ? cause.message : 'Shader unavailable');
    }
  }

  function draw(now: number) {
    raf = 0;
    if (disposed || HOST.active !== lease || !compiled || !settings || gl.isContextLost()) return;
    const w = slot.clientWidth;
    const h = slot.clientHeight;
    if (!w || !h) return;

    const dt = last ? Math.min((now - last) / 1000, 0.1) : 1 / 60;
    const animate = !settings.paused && !settings.reduced;
    const speed = animate && !manual ? (camera.autoOrbitSpeed ?? 0) : 0;
    const continuous = animate && Boolean(scene.animated) && compiled.uTime !== null;
    if (continuous) elapsed += dt;
    goal.yaw += speed * dt;

    const ease = animate ? 1 - Math.exp(-15 * dt) : 1;
    let moving = false;
    for (const key of ['yaw', 'pitch', 'distance'] as const) {
      const delta = goal[key] - current[key];
      if (Math.abs(delta) < 0.0012 || ease === 1) {
        current[key] = goal[key];
      } else {
        current[key] += delta * ease;
        moving = true;
      }
    }
    if (moving) needsSettle = true;

    const dpr = window.devicePixelRatio || 1;
    const settleDpr = Math.min(dpr, HOST.verySlowGpu ? 1.0 : HOST.slowGpu ? 1.5 : 2.0);
    const useInteractiveScale = HOST.slowGpu && (interacting || moving || continuous);
    const targetDpr = useInteractiveScale
      ? Math.min(settleDpr * INTERACTIVE_SCALE, INTERACTIVE_SCALE)
      : settleDpr;
    const resting = !moving && speed === 0 && !continuous && !useInteractiveScale;
    if (!resting || !rested) sample = 0;
    rested = resting;

    const minWidth = Math.min(Math.round(w * settleDpr), 320);
    const width = Math.max(minWidth, Math.round(w * targetDpr));
    const height = Math.max(1, Math.round((width * h) / w));

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      sample = 0;
    }
    const average = averageFor(gl, width, height);
    // the canvas does not keep what was drawn before, so there is nothing to add to
    if (!average) sample = 0;
    const enough = !average
      ? 1
      : HOST.verySlowGpu
        ? REST_SAMPLES.verySlow
        : HOST.slowGpu
          ? REST_SAMPLES.slow
          : REST_SAMPLES.normal;
    gl.viewport(0, 0, width, height);
    gl.useProgram(compiled.program);

    const radius = current.distance * Math.cos(current.pitch);
    gl.uniform3f(compiled.uCamTarget, tx, ty, tz);
    gl.uniform3f(
      compiled.uCamPos,
      tx + radius * Math.sin(current.yaw),
      ty + current.distance * Math.sin(current.pitch),
      tz + radius * Math.cos(current.yaw),
    );
    gl.uniform2f(compiled.uResolution, width, height);
    // Keep the subjects in frame when the stage reaches its minimum height.
    gl.uniform1f(
      compiled.uFovTan,
      Math.tan(((camera.fovDeg ?? 40) * Math.PI) / 360) * Math.max(1, (1.34 * h) / w),
    );
    if (compiled.uTime !== null) gl.uniform1f(compiled.uTime, elapsed);
    gl.uniform1f(compiled.uSplit, settings.split);
    gl.uniform1f(compiled.uParamA, settings.a);
    gl.uniform1f(compiled.uParamB, settings.b);
    gl.uniform1f(compiled.uDarkTheme, Number(settings.dark));

    const drawStart = performance.now();
    if (glVersion === 1 && compiled.aPos >= 0) {
      const quad = ensureQuadBuffer(gl);
      if (quad) {
        gl.bindBuffer(gl.ARRAY_BUFFER, quad);
        gl.enableVertexAttribArray(compiled.aPos);
        gl.vertexAttribPointer(compiled.aPos, 2, gl.FLOAT, false, 0, 0);
      }
    }
    // every sample looks through another point of the pixel, the first one through its middle
    const samples = average ? Math.max(1, Math.min(HOST.perFrame, enough - sample)) : 1;
    if (!HOST.drawn.has(scene.id)) {
      // only now: in a background tab this may be long after the compiler was done
      HOST.drawn.add(scene.id);
      start = watchStart(note);
    }
    if (average) gl.bindFramebuffer(gl.FRAMEBUFFER, average.frame);
    for (let i = 0; i < samples; i++, sample++) {
      const offset = (step: number) => (sample ? (((sample * step + 0.5) % 1) - 0.5) * 1.2 : 0);
      gl.uniform2f(compiled.uJitter, offset(0.75487767), offset(0.56984029));
      if (sample) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
        gl.blendColor(0, 0, 0, 1 / (sample + 1));
      } else gl.disable(gl.BLEND);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.disable(gl.BLEND);
    if (average && 'blitFramebuffer' in gl) {
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
      gl.blitFramebuffer(0, 0, width, height, 0, 0, width, height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    const drawMs = performance.now() - drawStart;
    if (!ready) {
      ready = true;
      onReady(true);
    }

    if (isColdCompile) {
      isColdCompile = false;
    } else {
      if (last) {
        emaFrameMs += (Math.min(now - last, 200) - emaFrameMs) * 0.25;
      }
      const effectiveMs = Math.max(drawMs, last ? emaFrameMs : 0);
      if (effectiveMs > 22 && HOST.perFrame > 1) {
        // one sample less per frame costs nobody anything; ask for no more than this again
        HOST.perFrame /= 2;
        HOST.mostPerFrame = HOST.perFrame;
        emaFrameMs = 16;
      } else if (effectiveMs > 45) {
        HOST.verySlowStrikes += 1;
        if (HOST.verySlowStrikes >= 2) {
          HOST.verySlowGpu = true;
          HOST.slowGpu = true;
        }
      } else if (effectiveMs > 22) {
        HOST.slowStrikes += 1;
        if (HOST.slowStrikes >= 2) HOST.slowGpu = true;
      } else if (last && effectiveMs < 19 && HOST.perFrame < HOST.mostPerFrame) HOST.perFrame *= 2;
    }

    if (!useInteractiveScale) needsSettle = false;

    if (moving || speed !== 0 || continuous || (resting && sample < enough)) {
      last = now;
      invalidate();
    } else {
      last = 0;
      if (needsSettle && !interacting && !settleTimer) {
        scheduleSettle();
      }
    }
  }

  const lease: ActiveLease = {
    suspend,
    onContextLost() {
      suspend();
      compiled = null;
      ready = false;
      onReady(false);
      onError('3D · Graphics context interrupted');
      const starting = start?.failed();
      return starting ? 'at the start' : 'later';
    },
    onContextRestored() {
      if (disposed || HOST.active !== lease) return;
      void compileActive();
    },
  };

  // Take ownership of the persistent shared canvas without losing the WebGL2 context.
  if (HOST.active && HOST.active !== lease) {
    HOST.active.suspend();
  }
  HOST.active = lease;

  const resize = new ResizeObserver(restart);
  resize.observe(slot);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting;
    restart();
  });
  visibility.observe(slot);
  const onVisibility = () => {
    if (document.hidden) {
      suspend();
      return;
    }
    if (
      !disposed &&
      HOST.active === lease &&
      compiled &&
      settings &&
      visible &&
      !gl.isContextLost()
    ) {
      cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
      sample = 0;
      draw(performance.now());
    }
  };
  document.addEventListener('visibilitychange', onVisibility);

  void compileActive();

  return {
    setAccessibility(label, focusable) {
      if (HOST.active !== lease) return;
      canvas.tabIndex = focusable ? 0 : -1;
      canvas.setAttribute('aria-label', label);
    },
    zoom(delta) {
      goal.distance = clamp(
        goal.distance * Math.exp(delta * 0.001),
        camera.distance * 0.65,
        camera.distance * 1.6,
      );
      markInteractive();
      restart();
    },
    update(next: Settings) {
      if (settings === next) return;
      settings = next;
      restart();
    },
    orbit(dx: number, dy: number) {
      manual = true;
      goal.yaw -= dx * 0.008;
      goal.pitch = clamp(goal.pitch + dy * 0.006, -0.15, 1.25);
      markInteractive();
      restart();
    },
    interact() {
      markInteractive();
    },
    reset() {
      manual = false;
      const angle = current.yaw - camera.yaw;
      current.yaw = camera.yaw + Math.atan2(Math.sin(angle), Math.cos(angle));
      Object.assign(goal, initial());
      restart();
    },
    dispose() {
      disposed = true;
      suspend();
      if (!gl.isContextLost()) start?.passed();
      resize.disconnect();
      visibility.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      if (HOST.active === lease) {
        HOST.active = null;
      }
      // Detach the shared canvas cleanly; NEVER call WEBGL_lose_context!
      if (canvas.parentNode === slot) {
        slot.removeChild(canvas);
      }
    },
  };
}
