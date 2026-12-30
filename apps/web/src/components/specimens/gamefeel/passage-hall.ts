/**
 * A concrete hall with a passage in front of it, lit by daylight through two slots
 * in the roof. Light is solved once per patch (sky, sun and three bounces) and each
 * pixel is a ray. The hall never changes; only the passage does.
 *
 * Axes in metres: x right, y up, z along the walk.
 */
export const PASSAGE = 9;
const HALL = { half: 8, height: 10, depth: 18 } as const;
const END = PASSAGE + HALL.depth;
export const EYE = 1.6;
export const WALK = [0.9, PASSAGE + 5.5] as const;

/** Roof slots: one along the far wall, one along the left wall. */
const FAR_SLOT = 1.5;
const SIDE_SLOT = 1.1;
/** Direction toward the sun. */
const SUN = [0.36, 1, -0.27] as const;
const SUN_POWER = 3.6;
const SKY = 1;

export interface Passage {
  /** Half the clear width. */
  half: number;
  height: number;
  /** Half width of the roof light over the passage; a low passage has none. */
  slot: number;
}

/** 0 is low, narrow and dim; 1 is nearly as tall and wide as the hall. */
function passageFor(open: number): Passage {
  const t = Math.min(1, Math.max(0, open));
  return { half: 1.05 + t * 6.1, height: 2.15 + t * 6.95, slot: t * 3.1 };
}

// ─── Geometry ───────────────────────────────────────────────────────────────

/** Surfaces: 0 floor, 1 roof, 2 left, 3 right, 4 far, 5 near; +6 for the passage. */
export interface Hit {
  t: number;
  surface: number;
  x: number;
  y: number;
  z: number;
}

const BIG = 1e9;

/** First surface along a ray from inside the building. */
export function cast(
  p: Passage,
  ox: number,
  oy: number,
  oz: number,
  dx: number,
  dy: number,
  dz: number,
  hit: Hit,
): void {
  let inHall = oz >= PASSAGE;
  let done = 0;
  for (let leg = 0; leg < 3; leg++) {
    const half = inHall ? HALL.half : p.half;
    const height = inHall ? HALL.height : p.height;
    const near = inHall ? PASSAGE : 0;
    const far = inHall ? END : PASSAGE;
    const tx = dx > 0 ? (half - ox) / dx : dx < 0 ? (-half - ox) / dx : BIG;
    const ty = dy > 0 ? (height - oy) / dy : dy < 0 ? -oy / dy : BIG;
    const tz = dz > 0 ? (far - oz) / dz : dz < 0 ? (near - oz) / dz : BIG;
    const t = Math.min(tx, ty, tz);
    const x = ox + dx * t;
    const y = oy + dy * t;
    const z = oz + dz * t;
    const base = inHall ? 0 : 6;
    if (t === tz) {
      const crossing = inHall ? dz < 0 && Math.abs(x) < p.half && y < p.height : dz > 0;
      if (crossing) {
        done += t;
        ox = x;
        oy = y;
        oz = PASSAGE + (inHall ? -1e-6 : 1e-6);
        inHall = !inHall;
        continue;
      }
    }
    hit.t = done + t;
    hit.surface =
      base + (t === tz ? (dz > 0 ? 4 : 5) : t === ty ? (dy > 0 ? 1 : 0) : dx > 0 ? 3 : 2);
    hit.x = x;
    hit.y = y;
    hit.z = z;
    return;
  }
}

/** Open sky where a ray meets the roof. */
function isSky(p: Passage, hit: Hit): boolean {
  if (hit.surface === 1) return hit.z > END - FAR_SLOT || hit.x < -HALL.half + SIDE_SLOT;
  if (hit.surface === 7) return Math.abs(hit.x) < p.slot;
  return false;
}

/** Whether the sun reaches a point in the hall: follow it up to the roof. */
function sunAt(x: number, y: number, z: number): boolean {
  const rise = HALL.height - y;
  const u = x + SUN[0] * rise;
  const w = z + SUN[2] * rise;
  if (u > HALL.half || w < PASSAGE) return false;
  return w > END - FAR_SLOT || u < -HALL.half + SIDE_SLOT;
}

const NORMALS = [
  [0, 1, 0],
  [0, -1, 0],
  [1, 0, 0],
  [-1, 0, 0],
  [0, 0, -1],
  [0, 0, 1],
] as const;
const SUN_LENGTH = Math.hypot(...SUN);
const SUN_COS = NORMALS.map((n) =>
  Math.max(0, (n[0] * SUN[0] + n[1] * SUN[1] + n[2] * SUN[2]) / SUN_LENGTH),
);
const ALBEDO = [0.3, 0.55, 0.55, 0.55, 0.55, 0.55] as const;

// ─── Light ──────────────────────────────────────────────────────────────────

/** Two channels per texel: light that started as sky, and light that started as sun. */
interface Sheet {
  cols: number;
  rows: number;
  data: Float32Array;
}

/** A small emitter: position, normal, area × radiosity for the two channels. */
interface Patch {
  x: number;
  y: number;
  z: number;
  n: readonly [number, number, number];
  area: number;
  albedo: number;
  sky: number;
  sun: number;
}

interface Box {
  half: number;
  height: number;
  z0: number;
  z1: number;
}
const HALL_BOX: Box = { half: HALL.half, height: HALL.height, z0: PASSAGE, z1: END };

function pointOn(box: Box, surface: number, u: number, v: number): [number, number, number] {
  const x = (u * 2 - 1) * box.half;
  const z = box.z0 + v * (box.z1 - box.z0);
  if (surface === 0) return [x, 0, z];
  if (surface === 1) return [x, box.height, z];
  if (surface === 2) return [-box.half, u * box.height, z];
  if (surface === 3) return [box.half, u * box.height, z];
  return [x, v * box.height, surface === 4 ? box.z1 : box.z0];
}
const areaOf = (box: Box, surface: number) => {
  const long = box.z1 - box.z0;
  if (surface < 2) return box.half * 2 * long;
  if (surface < 4) return box.height * long;
  return box.half * 2 * box.height;
};

/** Light arriving at a point from a list of patches. `gate` is the opening between rooms. */
function gather(
  at: readonly [number, number, number],
  n: readonly [number, number, number],
  patches: readonly Patch[],
  soft: number,
  gate: Passage | undefined,
  out: [number, number],
) {
  for (const q of patches) {
    const dx = q.x - at[0];
    const dy = q.y - at[1];
    const dz = q.z - at[2];
    const facing = dx * n[0] + dy * n[1] + dz * n[2];
    if (facing <= 0) continue;
    const back = -(dx * q.n[0] + dy * q.n[1] + dz * q.n[2]);
    if (back <= 0) continue;
    if (gate) {
      const t = (PASSAGE - at[2]) / dz;
      if (Math.abs(at[0] + dx * t) > gate.half || at[1] + dy * t > gate.height) continue;
    }
    const r2 = dx * dx + dy * dy + dz * dz;
    const form = (facing * back * q.area) / (Math.PI * r2 * r2 + soft * q.area);
    out[0] += q.sky * form;
    out[1] += q.sun * form;
  }
}

function slotPatches(): Patch[] {
  const out: Patch[] = [];
  const down = [0, -1, 0] as const;
  const base = { n: down, albedo: 0, sun: 0, sky: SKY, y: HALL.height };
  for (let i = 0; i < 32; i++)
    for (let j = 0; j < 3; j++)
      out.push({
        ...base,
        x: -HALL.half + ((i + 0.5) / 32) * HALL.half * 2,
        z: END - ((j + 0.5) / 3) * FAR_SLOT,
        area: (HALL.half * 2 * FAR_SLOT) / 96,
      });
  const long = HALL.depth - FAR_SLOT;
  for (let i = 0; i < 36; i++)
    for (let j = 0; j < 2; j++)
      out.push({
        ...base,
        x: -HALL.half + ((j + 0.5) / 2) * SIDE_SLOT,
        z: PASSAGE + ((i + 0.5) / 36) * long,
        area: (SIDE_SLOT * long) / 72,
      });
  return out;
}

function surfacePatches(
  box: Box,
  grid: (surface: number) => readonly [number, number],
  hall: boolean,
) {
  const out: Patch[] = [];
  for (let s = 0; s < 6; s++) {
    // The passage opens straight into the hall, so it has no far wall.
    if (!hall && s === 4) continue;
    const [cols, rows] = grid(s);
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        const [x, y, z] = pointOn(box, s, (i + 0.5) / cols, (j + 0.5) / rows);
        let lit = 0;
        if (hall)
          for (let k = 0; k < 9; k++) {
            const [a, b, d] = pointOn(
              box,
              s,
              (i + ((k % 3) + 0.5) / 3) / cols,
              (j + (Math.floor(k / 3) + 0.5) / 3) / rows,
            );
            if (sunAt(a, b, d)) lit += 1 / 9;
          }
        out.push({
          x,
          y,
          z,
          n: NORMALS[s] ?? NORMALS[0],
          area: areaOf(box, s) / (cols * rows),
          albedo: ALBEDO[s] ?? 0.5,
          sky: 0,
          sun: lit * SUN_POWER * (SUN_COS[s] ?? 0) * (ALBEDO[s] ?? 0.5),
        });
      }
  }
  return out;
}

function bounce(
  patches: Patch[],
  lights: readonly Patch[],
  outside: readonly Patch[],
  gate: Passage | undefined,
  times: number,
) {
  const first = patches.map((q) => {
    const got: [number, number] = [0, 0];
    gather([q.x, q.y, q.z], q.n, lights, 0.6, undefined, got);
    if (gate) gather([q.x, q.y, q.z], q.n, outside, 0.6, gate, got);
    return [got[0] * q.albedo, got[1] * q.albedo + q.sun] as const;
  });
  patches.forEach((q, i) => {
    q.sky = first[i]?.[0] ?? 0;
    q.sun = first[i]?.[1] ?? 0;
  });
  for (let k = 0; k < times; k++) {
    const next = patches.map((q) => {
      const got: [number, number] = [0, 0];
      gather([q.x, q.y, q.z], q.n, patches, 0.6, undefined, got);
      return got;
    });
    patches.forEach((q, i) => {
      q.sky = (first[i]?.[0] ?? 0) + (next[i]?.[0] ?? 0) * q.albedo;
      q.sun = (first[i]?.[1] ?? 0) + (next[i]?.[1] ?? 0) * q.albedo;
    });
  }
}

function sheets(
  box: Box,
  grid: (surface: number) => readonly [number, number],
  lights: readonly Patch[],
  patches: readonly Patch[],
  outside: readonly Patch[],
  gate?: Passage,
): Sheet[] {
  return [0, 1, 2, 3, 4, 5].map((s) => {
    const [cols, rows] = grid(s);
    const data = new Float32Array(cols * rows * 2);
    const n = NORMALS[s] ?? NORMALS[0];
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const at = pointOn(box, s, i / (cols - 1), j / (rows - 1));
        const got: [number, number] = [0, 0];
        gather(at, n, lights, 0.35, undefined, got);
        gather(at, n, patches, 1.2, undefined, got);
        if (gate) gather(at, n, outside, 0.6, gate, got);
        data[(j * cols + i) * 2] = got[0];
        data[(j * cols + i) * 2 + 1] = got[1];
      }
    return { cols, rows, data };
  });
}

interface HallLight {
  sheets: Sheet[];
  /** Everything in the hall that shines into the passage. */
  emitters: Patch[];
}
let hallLight: HallLight | undefined;

/** Solved once, on first use. */
function lightHall(): HallLight {
  if (hallLight) return hallLight;
  const slots = slotPatches();
  const patches = surfacePatches(HALL_BOX, (s) => (s < 2 ? [8, 9] : s < 4 ? [5, 9] : [8, 5]), true);
  bounce(patches, slots, [], undefined, 3);
  hallLight = {
    sheets: sheets(
      HALL_BOX,
      (s) => (s < 2 ? [25, 28] : s < 4 ? [19, 28] : [25, 19]),
      slots,
      patches,
      [],
    ),
    emitters: [...slots, ...patches],
  };
  return hallLight;
}

export interface Scene {
  passage: Passage;
  light: Sheet[];
}

export function buildScene(open: number): Scene {
  const passage = passageFor(open);
  const hall = lightHall();
  const box: Box = { half: passage.half, height: passage.height, z0: 0, z1: PASSAGE };
  const lights: Patch[] = [];
  if (passage.slot > 0.01)
    for (let i = 0; i < 14; i++)
      for (let j = 0; j < 3; j++)
        lights.push({
          x: (((j + 0.5) / 3) * 2 - 1) * passage.slot,
          y: passage.height,
          z: ((i + 0.5) / 14) * PASSAGE,
          n: [0, -1, 0],
          area: (passage.slot * 2 * PASSAGE) / 42,
          albedo: 0,
          sky: SKY,
          sun: 0,
        });
  const patches = surfacePatches(box, (s) => (s < 4 ? [3, 9] : [3, 3]), false);
  bounce(patches, lights, hall.emitters, passage, 2);
  return {
    passage,
    light: [
      ...hall.sheets,
      ...sheets(box, (s) => (s < 4 ? [7, 26] : [7, 7]), lights, patches, hall.emitters, passage),
    ],
  };
}

// ─── What the eye gets ──────────────────────────────────────────────────────

const STEPS = 64;
const zAt = (i: number) => WALK[0] + ((WALK[1] - WALK[0]) * i) / (STEPS - 1);

/**
 * What the eye is adapted to at each step: the logarithm of the light in view,
 * trailing behind by about two and a half metres of walking.
 */
export function adaptation(scene: Scene): Float64Array {
  const out = new Float64Array(STEPS);
  const rays = 170;
  const color: [number, number, number] = [0, 0, 0];
  let held = 0;
  for (let i = 0; i < STEPS; i++) {
    const z = zAt(i);
    let sum = 0;
    for (let k = 0; k < rays; k++) {
      // Directions spread over the frame, about 80° by 60°.
      const u = ((k * 0.754877) % 1) * 1.7 - 0.85;
      const v = ((k * 0.56984) % 1) * 1.2 - 0.5;
      const long = Math.hypot(u, v, 1);
      shade(scene, 0, EYE, z, u / long, v / long, 1 / long, 0, color);
      sum += Math.log(0.004 + color[1]);
    }
    const now = sum / rays;
    const step = (WALK[1] - WALK[0]) / (STEPS - 1);
    held = i ? held + (now - held) * (1 - Math.exp(-step / 2.5)) : now;
    out[i] = held;
  }
  return out;
}

export const sampleCurve = (curve: Float64Array, z: number) => {
  const at = Math.min(1, Math.max(0, (z - WALK[0]) / (WALK[1] - WALK[0]))) * (STEPS - 1);
  const i = Math.min(STEPS - 2, Math.floor(at));
  const a = curve[i] ?? 0;
  return a + ((curve[i + 1] ?? a) - a) * (at - i);
};

// ─── Concrete ───────────────────────────────────────────────────────────────

const TEX = 256;
/** Metres covered by one repeat: two panels wide, four high. */
const TEX_METRES = 3.6;
const LEVELS = 5;
let concrete: Float32Array[] | undefined;

/** Cast panels: joints, tie holes, clouding and small pits, with coarser copies for distance. */
function concreteLevels(): Float32Array[] {
  if (concrete) return concrete;
  const lattice = (cells: number, seed: number) => {
    const values = new Float32Array(cells * cells);
    let a = seed;
    for (let i = 0; i < values.length; i++) {
      a = (Math.imul(a, 1664525) + 1013904223) >>> 0;
      values[i] = a / 4294967296;
    }
    return (u: number, v: number) => {
      const x = u * cells;
      const y = v * cells;
      const i = Math.floor(x);
      const j = Math.floor(y);
      const fx = (x - i) ** 2 * (3 - 2 * (x - i));
      const fy = (y - j) ** 2 * (3 - 2 * (y - j));
      const g = (p: number, q: number) => values[(q % cells) * cells + (p % cells)] ?? 0;
      return (
        (g(i, j) * (1 - fx) + g(i + 1, j) * fx) * (1 - fy) +
        (g(i, j + 1) * (1 - fx) + g(i + 1, j + 1) * fx) * fy
      );
    };
  };
  const big = lattice(5, 3);
  const mid = lattice(14, 8);
  const fine = lattice(90, 21);
  const base = new Float32Array(TEX * TEX);
  for (let y = 0; y < TEX; y++)
    for (let x = 0; x < TEX; x++) {
      const u = x / TEX;
      const v = y / TEX;
      const px = (u * 2) % 1;
      const py = (v * 4) % 1;
      const panel = Math.floor(u * 2) * 3 + Math.floor(v * 4) * 5;
      let value = 0.9 + 0.12 * big(u, v) + 0.1 * mid(u, v) + 0.06 * fine(u, v);
      value *= 0.965 + 0.07 * (((panel * 7) % 11) / 11);
      // Panel joints, 1.8 m by 0.9 m.
      const jx = Math.min(px, 1 - px) * 1.8;
      const jy = Math.min(py, 1 - py) * 0.9;
      if (Math.min(jx, jy) < 0.011) value *= 0.62;
      // Six tie holes per panel.
      const hx = Math.abs(((px * 3) % 1) - 0.5) * 0.6;
      const hy = Math.min(Math.abs(py - 0.22), Math.abs(py - 0.78)) * 0.9;
      const hole = Math.hypot(hx, hy);
      if (hole < 0.022) value *= 0.45;
      base[y * TEX + x] = value;
    }
  concrete = [base];
  for (let level = 1; level < LEVELS; level++) {
    const from = concrete[level - 1] ?? base;
    const size = TEX >> (level - 1);
    const half = size >> 1;
    const next = new Float32Array(half * half);
    for (let y = 0; y < half; y++)
      for (let x = 0; x < half; x++)
        next[y * half + x] =
          ((from[y * 2 * size + x * 2] ?? 0) +
            (from[y * 2 * size + x * 2 + 1] ?? 0) +
            (from[(y * 2 + 1) * size + x * 2] ?? 0) +
            (from[(y * 2 + 1) * size + x * 2 + 1] ?? 0)) /
          4;
    concrete.push(next);
  }
  return concrete;
}

function grain(u: number, v: number, distance: number, grazing: number): number {
  const levels = concreteLevels();
  const level = Math.min(
    LEVELS - 1,
    Math.max(0, Math.floor(Math.log2((distance * 0.16) / grazing))),
  );
  const size = TEX >> level;
  const data = levels[level];
  if (!data) return 1;
  const x = ((((u / TEX_METRES) % 1) + 1) % 1) * size;
  const y = ((((v / TEX_METRES) % 1) + 1) % 1) * size;
  const i = Math.floor(x);
  const j = Math.floor(y);
  if (distance > 9) return data[j * size + i] ?? 1;
  // Close by, blend the four nearest texels so a tie hole stays round.
  const fx = x - i;
  const fy = y - j;
  const right = (i + 1) % size;
  const row = j * size;
  const below = ((j + 1) % size) * size;
  return (
    ((data[row + i] ?? 1) * (1 - fx) + (data[row + right] ?? 1) * fx) * (1 - fy) +
    ((data[below + i] ?? 1) * (1 - fx) + (data[below + right] ?? 1) * fx) * fy
  );
}

// ─── Shading ────────────────────────────────────────────────────────────────

/** People stand in the hall, so its size can be read. Position, height, stride. */
export const PEOPLE = [
  { x: -2.3, z: PASSAGE + 11.5, tall: 1.74, stride: 0.12 },
  { x: 3.1, z: PASSAGE + 14.6, tall: 1.66, stride: 0.03 },
] as const;

/** Distance test against a standing figure, seen flat-on. */
function onPerson(dx: number, y: number, tall: number, stride: number): boolean {
  const v = y / tall;
  if (v < 0 || v > 1) return false;
  const u = dx / tall;
  if (v > 0.865) return (u / 0.048) ** 2 + ((v - 0.93) / 0.068) ** 2 < 1;
  if (v > 0.84) return Math.abs(u) < 0.03;
  if (v > 0.46) {
    const w = v > 0.76 ? 0.13 - (v - 0.76) * 0.7 : 0.094 + (v - 0.46) * 0.12;
    return Math.abs(u) < w;
  }
  const spread = (1 - v / 0.46) * stride;
  return Math.abs(Math.abs(u) - 0.035 - spread) < 0.036 + v * 0.03;
}

const work: Hit = { t: 0, surface: 0, x: 0, y: 0, z: 0 };

function sampleLight(sheet: Sheet, u: number, v: number, out: [number, number]) {
  const x = Math.min(0.9999, Math.max(0, u)) * (sheet.cols - 1);
  const y = Math.min(0.9999, Math.max(0, v)) * (sheet.rows - 1);
  const i = Math.floor(x);
  const j = Math.floor(y);
  const fx = x - i;
  const fy = y - j;
  const at = (j * sheet.cols + i) * 2;
  const up = at + sheet.cols * 2;
  const d = sheet.data;
  const a = (1 - fx) * (1 - fy);
  const b = fx * (1 - fy);
  const e = (1 - fx) * fy;
  const f = fx * fy;
  out[0] = (d[at] ?? 0) * a + (d[at + 2] ?? 0) * b + (d[up] ?? 0) * e + (d[up + 2] ?? 0) * f;
  out[1] =
    (d[at + 1] ?? 0) * a + (d[at + 3] ?? 0) * b + (d[up + 1] ?? 0) * e + (d[up + 3] ?? 0) * f;
}
const lightPair: [number, number] = [0, 0];

/** Radiance along one ray, as linear red, green and blue. */
export function shade(
  scene: Scene,
  ox: number,
  oy: number,
  oz: number,
  dx: number,
  dy: number,
  dz: number,
  depth: number,
  out: [number, number, number],
): void {
  const p = scene.passage;
  cast(p, ox, oy, oz, dx, dy, dz, work);
  const { t, surface, x, y, z } = work;
  if (dz !== 0)
    for (const who of PEOPLE) {
      const at = (who.z - oz) / dz;
      if (at <= 0 || at > t) continue;
      if (onPerson(ox + dx * at - who.x, oy + dy * at, who.tall, who.stride)) {
        const rim = 0.012 + 0.018 * Math.max(0, (oy + dy * at) / 2);
        out[0] = rim;
        out[1] = rim;
        out[2] = rim * 1.1;
        return;
      }
    }
  work.surface = surface;
  if (isSky(p, work)) {
    out[0] = 1.5;
    out[1] = 1.62;
    out[2] = 1.8;
    return;
  }
  const s = surface % 6;
  const hall = surface < 6;
  const half = hall ? HALL.half : p.half;
  const height = hall ? HALL.height : p.height;
  const near = hall ? PASSAGE : 0;
  const long = hall ? HALL.depth : PASSAGE;
  const along = (z - near) / long;
  const across = s === 2 || s === 3 ? y / height : (x / half + 1) / 2;
  const sheet = scene.light[surface];
  if (sheet) sampleLight(sheet, across, s < 4 ? along : y / height, lightPair);
  const sky = lightPair[0];
  let sun = lightPair[1];
  if (hall && (SUN_COS[s] ?? 0) > 0 && sunAt(x, y, z)) sun += SUN_POWER * (SUN_COS[s] ?? 0);
  // Joints line up with the floor and with the centre of each wall.
  const gu = s === 2 || s === 3 || s < 2 ? z : x;
  const gv = s < 2 ? x : y;
  const facing = Math.abs(s < 2 ? dy : s < 4 ? dx : dz);
  let albedo = (ALBEDO[s] ?? 0.5) * grain(gu, gv, t, Math.max(0.08, facing));
  if (s === 0) {
    for (const who of PEOPLE) {
      const r2 = (x - who.x) ** 2 + (z - who.z) ** 2;
      if (r2 < 1.2) albedo *= 1 - 0.7 * Math.exp(-r2 * 9);
    }
  }
  let r = albedo * (sky * 0.94 + sun * 1.12);
  let g = albedo * (sky * 1.0 + sun * 0.98);
  let b = albedo * (sky * 1.1 + sun * 0.8);
  if (s === 0 && depth === 0) {
    // Polished floor: one mirror ray, weighted by Fresnel.
    const graze = (1 - facing) * (1 - facing);
    const f = 0.05 + 0.75 * graze * graze * (1 - facing);
    shade(scene, x, 1e-5, z, dx, -dy, dz, 1, out);
    r = r * (1 - f) + out[0] * f;
    g = g * (1 - f) + out[1] * f;
    b = b * (1 - f) + out[2] * f;
  }
  out[0] = r;
  out[1] = g;
  out[2] = b;
}

/** Exposure from what the eye is used to. Adaptation is never complete. */
export const exposureFor = (adapted: number) => 0.27 / Math.exp(adapted * 0.82);

/** Filmic curve to an 8-bit value. */
const curve = new Uint8ClampedArray(4096);
for (let i = 0; i < curve.length; i++) {
  const x = (i / 4095) ** 2 * 12;
  const y = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);
  curve[i] = 255 * Math.min(1, y) ** (1 / 2.2);
}
export const develop = (v: number) =>
  curve[Math.min(4095, Math.floor(Math.sqrt(v / 12) * 4095))] ?? 255;

export interface Camera {
  z: number;
  /** Half the horizontal field of view, as a tangent. */
  wide: number;
  /** Look-up angle, as a tangent. */
  up: number;
}

/**
 * Renders rows `from`–`to` into a linear buffer, added to what is already there.
 * `cols` is the part of each row worth the work.
 */
export function renderRows(
  scene: Scene,
  camera: Camera,
  width: number,
  height: number,
  from: number,
  to: number,
  cols: readonly [number, number],
  jitter: readonly [number, number],
  buffer: Float32Array,
): void {
  const color: [number, number, number] = [0, 0, 0];
  const scale = (camera.wide * 2) / width;
  for (let row = from; row < to; row++)
    for (let col = cols[0]; col < cols[1]; col++) {
      const u = (col + jitter[0] - width / 2) * scale;
      const v = (height / 2 - row - jitter[1]) * scale + camera.up;
      const long = Math.sqrt(u * u + v * v + 1);
      shade(scene, 0, EYE, camera.z, u / long, v / long, 1 / long, 0, color);
      const at = (row * width + col) * 3;
      buffer[at] = (buffer[at] ?? 0) + color[0];
      buffer[at + 1] = (buffer[at + 1] ?? 0) + color[1];
      buffer[at + 2] = (buffer[at + 2] ?? 0) + color[2];
    }
}
