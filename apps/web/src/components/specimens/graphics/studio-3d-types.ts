/**
 * Shared contract for DeepVocab's real-time interactive WebGL2 3D studio scenes.
 *
 * Every scene runs real GLSL ES 3.00 fragment raymarching/PBR shaders with:
 * - Drag-to-orbit 3D camera (yaw, pitch, distance)
 * - Live Before / After shader split wiper (`uSplit` in [0..1])
 * - Up to 2 continuous physical parameters (`uParamA`, `uParamB`)
 */

export type Studio3DSceneId =
  | 'motivated-lighting'
  | 'rim-light'
  | 'volumetric-fog'
  | 'gobos'
  | 'color-bleeding'
  | 'contact-shadows'
  | 'bevel-edges'
  | 'microfacet-roughness'
  | 'specular-occlusion'
  | 'edge-wear'
  | 'height-stratified-wear'
  | 'macro-waviness'
  | 'subsurface-scattering'
  | 'gerstner-waves'
  | 'fresnel'
  | 'parallax-occlusion-mapping'
  | 'pcss'
  | 'gtao'
  | 'multi-bounce-gi'
  | 'tone-mapping'
  | 'bokeh-depth-of-field'
  | 'kelvin-color-temperature'
  | 'modular-assets';

export interface Studio3DSliderSpec {
  id: 'a' | 'b';
  label: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  prefix?: string;
  unit?: string;
  decimals?: number;
}

export interface Studio3DCameraPreset {
  /** Initial horizontal orbit angle in radians. */
  yaw: number;
  /** Initial vertical elevation angle in radians. */
  pitch: number;
  /** Camera orbit radius. */
  distance: number;
  /** Orbit target point in world space. */
  target: readonly [number, number, number];
  /** Vertical field of view in degrees. */
  fovDeg?: number;
  /** Optional subtle auto-turntable speed in rad/s (0 = static until dragged). */
  autoOrbitSpeed?: number;
}

export interface Studio3DSceneSpec {
  id: Studio3DSceneId;
  beforeLabel: string;
  afterLabel: string;
  camera: Studio3DCameraPreset;
  /** Optional physical sliders controlling `uParamA` and `uParamB` in GLSL. */
  sliders?: readonly Studio3DSliderSpec[];
  /**
   * GLSL ES 3.00 fragment shader body.
   *
   * Provided uniforms by `studio-3d-gl.ts`:
   *   uniform vec2  uResolution;
   *   uniform float uTime;
   *   uniform float uSplit;      // 0..1 screen-x divider (uv.x < uSplit => BEFORE, else AFTER)
   *   uniform vec3  uCamPos;
   *   uniform vec3  uCamTarget;
   *   uniform float uFovTan;
   *   uniform float uParamA;
   *   uniform float uParamB;
   *   uniform float uDarkTheme;  // 0.0 light UI, 1.0 dark UI
   *   uniform float uDefect;     // 0.0 crafted (always, in the atlas) .. 1.0 naive; the eye test
   *                              // raises it to walk the After branch back toward Before
   *
   * Must define:
   *   vec3 renderScene(vec3 ro, vec3 rd, bool afterMode);
   * returning linear HDR color (or display-ready linear color); `studio-3d-gl.ts` handles
   * ACES tone mapping + sRGB encoding + clean split divider compositing UNLESS
   * `handlesToneMapping` is true.
   *
   * Faces of a box: never pick a normal with a condition between vectors that hold a `sign()`
   * (`a ? vec3(sign(n.x),0,0) : vec3(0,0,sign(n.z))`). On Windows with a GeForce RTX 4070 Ti the
   * scenes that did it took Chrome's graphics process down at the first draw. Multiply by a
   * mask made with `step()` instead; a test looks for it.
   */
  fragmentBody: string;
  /** Set true if the scene applies its own tone mapping / final gamma curve. */
  handlesToneMapping?: boolean;
  /**
   * Set true ONLY for scenes that visibly animate over `uTime` (e.g. drifting foliage).
   * Static scenes render on demand (zero idle RAF/GPU burn).
   */
  animated?: boolean;
}
