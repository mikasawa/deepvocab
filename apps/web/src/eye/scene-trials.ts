/**
 * Maps each scene trial onto the atlas' own shader: which uniform its parameter
 * drives, how far a seed may vary the view, and where the difference sits.
 */
import type { EYE_TRIALS } from '@deepvocab/core/data/eye-trials';
import type { EyeRound } from '@deepvocab/core/lib/eye-test';
import type { Studio3DSceneSpec } from '@/components/specimens/graphics/studio-3d-types';

export type SceneTrialId = Extract<(typeof EYE_TRIALS)[number], { kind: 'scene' }>['id'];

/** One fully specified picture. Two shots of a round differ only through `value`. */
export interface SceneShot {
  scene: Studio3DSceneSpec;
  a: number;
  b: number;
  defect: number;
  time: number;
  yaw: number;
  pitch: number;
}

type View = EyeRound['variation'];
type Params = Partial<Omit<SceneShot, 'scene' | 'yaw' | 'pitch'>>;

interface SceneTrial {
  load: () => Promise<Studio3DSceneSpec>;
  /** Largest yaw and pitch change a seed may apply, in radians. */
  turn: readonly [number, number];
  params: (value: number, view: View) => Params;
  /** World-space centre and radius of the spot where the difference shows. */
  look?: readonly [x: number, y: number, z: number, radius: number];
}

const lighting = () => import('@/components/specimens/graphics/scenes-3d-lighting');
const materials = () => import('@/components/specimens/graphics/scenes-3d-materials');
const optics = () => import('@/components/specimens/graphics/scenes-3d-optics');
const world = () => import('@/components/specimens/graphics/scenes-3d-camera-world');

/** Maps a seeded [0, 1) number onto [-size, size]. */
const swing = (v: number, size: number) => (v * 2 - 1) * size;
const missing = (value: number) => 1 - value / 100;

/** Lens distance and its front element in scene units; see `night` in scenes-3d-camera-world. */
const LENS = { target: 5.86, front: 5.366 };
function focusSlider(missedBy: number): number {
  const diopters = LENS.target / (LENS.front + missedBy);
  return diopters < 1.092
    ? 0.48 + ((1.092 - diopters) / 0.884) * 0.52
    : ((1.72 - diopters) / 0.628) * 0.48;
}

export const SCENE_TRIALS: Readonly<Record<SceneTrialId, SceneTrial>> = {
  'motivated-lighting': {
    load: () => lighting().then((m) => m.LIGHTING_3D_SCENES['motivated-lighting']),
    turn: [0.12, 0.05],
    params: (value, [, , w]) => ({ defect: missing(value), a: 2700 + swing(w, 250) }),
  },
  'rim-light': {
    load: () => lighting().then((m) => m.LIGHTING_3D_SCENES['rim-light']),
    turn: [0.3, 0.05],
    params: (value) => ({ defect: missing(value) }),
  },
  'subsurface-scattering': {
    load: () => optics().then((m) => m.OPTICS_3D_SCENES['subsurface-scattering']),
    turn: [0.4, 0.06],
    params: (value, [, , w]) => ({ a: value / 10, b: 1.55 + swing(w, 0.15) }),
  },
  'gerstner-waves': {
    load: () => optics().then((m) => m.OPTICS_3D_SCENES['gerstner-waves']),
    turn: [0.05, 0.02],
    params: (value, [u, , w]) => ({
      defect: missing(value),
      time: 4 + u * 40,
      b: 0.19 + swing(w, 0.05),
    }),
  },
  fresnel: {
    load: () => optics().then((m) => m.OPTICS_3D_SCENES.fresnel),
    turn: [0.16, 0.02],
    params: (value) => ({ defect: missing(value) }),
  },
  'parallax-occlusion-mapping': {
    load: () => optics().then((m) => m.OPTICS_3D_SCENES['parallax-occlusion-mapping']),
    turn: [0.2, 0.05],
    params: (value, [, , w]) => ({ a: value / 100, b: 0.55 + swing(w, 0.25) }),
  },
  pcss: {
    load: () => optics().then((m) => m.OPTICS_3D_SCENES.pcss),
    turn: [0.18, 0.05],
    params: (value, [, , w]) => ({ defect: value / 28.5, b: 0.6 + swing(w, 0.12) }),
    look: [0.1, 0.02, 0.3, 0.42],
  },
  gtao: {
    load: () => optics().then((m) => m.OPTICS_3D_SCENES.gtao),
    turn: [0.1, 0.05],
    params: (value) => ({ b: 1.15 * (value / 100) }),
    look: [0.3, 0.3, 0.85, 0.5],
  },
  'contact-shadows': {
    load: () => materials().then((m) => m.MATERIALS_3D_SCENES['contact-shadows']),
    turn: [0.24, 0.07],
    params: (value, [, , w]) => ({ defect: value / 9, b: -0.48 + swing(w, 0.25) }),
    look: [-0.17, 0.02, 0.5, 0.42],
  },
  'bevel-edges': {
    load: () => materials().then((m) => m.MATERIALS_3D_SCENES['bevel-edges']),
    turn: [0.16, 0.06],
    params: (value, [, , w]) => ({ a: value / 100, b: 0.1 + swing(w, 0.15) }),
    look: [0.4, 1.8, 0.4, 0.36],
  },
  'microfacet-roughness': {
    load: () => materials().then((m) => m.MATERIALS_3D_SCENES['microfacet-roughness']),
    turn: [0.12, 0.05],
    params: (value, [, , w]) => ({ a: value / 100, b: swing(w, 0.12) }),
    look: [-1.12, 0.65, 0.42, 0.34],
  },
  'specular-occlusion': {
    load: () => materials().then((m) => m.MATERIALS_3D_SCENES['specular-occlusion']),
    turn: [0.22, 0.05],
    params: (value) => ({ b: value / 100 }),
    look: [0, 0.68, 0, 0.55],
  },
  'multi-bounce-gi': {
    load: () => world().then((m) => m.CAMERA_WORLD_3D_SCENES['multi-bounce-gi']),
    turn: [0.05, 0.02],
    params: (value, [, , w]) => ({ defect: missing(value), b: 0.25 + swing(w, 0.12) }),
  },
  'modular-assets': {
    load: () => world().then((m) => m.CAMERA_WORLD_3D_SCENES['modular-assets']),
    turn: [0.16, 0.05],
    params: (value, [, , w]) => ({ defect: value / 98, a: 0.45 + swing(w, 0.25) }),
    look: [2.2, 5, -1.6, 1.3],
  },
  'bokeh-depth-of-field': {
    load: () => world().then((m) => m.CAMERA_WORLD_3D_SCENES['bokeh-depth-of-field']),
    turn: [0.12, 0.03],
    params: (value, [, , w]) => ({
      a: focusSlider(w < 0.5 ? value / 10 : (value / 10) * -0.6),
    }),
    look: [0, 1.6, 0.6, 0.3],
  },
};

const isSceneTrial = (id: string): id is SceneTrialId => Object.hasOwn(SCENE_TRIALS, id);

export function sceneTrial(round: EyeRound): SceneTrial | undefined {
  return isSceneTrial(round.trialId) ? SCENE_TRIALS[round.trialId] : undefined;
}

export function buildShot(scene: Studio3DSceneSpec, round: EyeRound, value: number): SceneShot {
  const trial = sceneTrial(round);
  const slider = (id: 'a' | 'b') => scene.sliders?.find((s) => s.id === id)?.defaultValue ?? 0;
  const [u, v] = round.variation;
  const [yaw, pitch] = trial?.turn ?? [0, 0];
  return {
    scene,
    a: slider('a'),
    b: slider('b'),
    defect: 0,
    time: 0,
    ...trial?.params(value, round.variation),
    yaw: scene.camera.yaw + swing(u, yaw),
    pitch: scene.camera.pitch + swing(v, pitch),
  };
}

export interface Lens {
  position: readonly [number, number, number];
  fovTan: number;
}

/** The atlas camera: orbit around the target, widened when the frame gets too tall. */
export function lensFor(shot: SceneShot, aspect: number): Lens {
  const { distance, target, fovDeg } = shot.scene.camera;
  const [x, y, z] = target;
  const radius = distance * Math.cos(shot.pitch);
  return {
    position: [
      x + radius * Math.sin(shot.yaw),
      y + distance * Math.sin(shot.pitch),
      z + radius * Math.cos(shot.yaw),
    ],
    fovTan: Math.tan(((fovDeg ?? 40) * Math.PI) / 360) * Math.max(1, 1.34 / aspect),
  };
}

type Vec = readonly number[];
const sub = (a: Vec, b: Vec) => [0, 1, 2].map((i) => (a[i] ?? 0) - (b[i] ?? 0));
const dot = (a: Vec, b: Vec) => a.reduce((n, v, i) => n + v * (b[i] ?? 0), 0);
const unit = (a: Vec) => a.map((v) => v / Math.hypot(...a));
const cross = ([a = 0, b = 0, c = 0]: Vec, [d = 0, e = 0, f = 0]: Vec) => [
  b * f - c * e,
  c * d - a * f,
  a * e - b * d,
];

/** Projects a trial's `look` sphere into the frame: centre and lowest point in percent, radius in % of width. */
export function projectLook(round: EyeRound, shot: SceneShot, aspect: number) {
  const look = sceneTrial(round)?.look;
  if (!look) return undefined;
  const { position, fovTan } = lensFor(shot, aspect);
  const forward = unit(sub(shot.scene.camera.target, position));
  const right = unit(cross(forward, [0, 1, 0]));
  const up = cross(right, forward);
  const ray = sub(look.slice(0, 3), position);
  const depth = dot(ray, forward) * fovTan;
  const y = 50 - (dot(ray, up) / depth) * 50;
  const r = (look[3] / depth) * 50;
  return { x: 50 + (dot(ray, right) / depth / aspect) * 50, y, r: r / aspect, low: y + r };
}
