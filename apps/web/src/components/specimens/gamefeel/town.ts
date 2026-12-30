/**
 * A clay model of a small town, ray traced on the CPU. The houses are solved once;
 * the tower is the only thing that changes, so pulling it up costs one ray per pixel.
 *
 * Axes in metres: x right, y up, z away from the gate.
 */
import { stream } from '../shared/time-kit';

// ─── Plan ───────────────────────────────────────────────────────────────────

export const TOWER = { x: 2, z: 103, half: 3.6 } as const;
export const GATE = { x: 0, z: -9, eye: 1.7 } as const;
const STREET = 3.4;

export interface Node {
  x: number;
  z: number;
  links: number[];
}

interface House {
  x: number;
  z: number;
  /** Unit vector along the ridge. */
  ux: number;
  uz: number;
  /** Half length along the ridge, half depth across it. */
  long: number;
  deep: number;
  wall: number;
  rise: number;
  tone: number;
  reach: number;
}

const COLUMNS = [-50, -25, 0, 25, 50];
const ROWS = [0, 23, 46, 68, 92, 118];

function layTown(): { nodes: Node[]; houses: House[] } {
  const random = stream(23);
  const shift = (amount: number) => (random() - 0.5) * 2 * amount;
  const at = (col: number, row: number) => row * COLUMNS.length + col;
  const nodes: Node[] = [];
  ROWS.forEach((z, row) =>
    COLUMNS.forEach((x, col) => {
      // The main street runs straight from the gate; everything else wanders.
      const main = col === 2 && row < 4;
      nodes.push({ x: x + (main ? 0 : shift(3.4)), z: z + (main ? 0 : shift(2.6)), links: [] });
    }),
  );
  const link = (a: number, b: number) => {
    nodes[a]?.links.push(b);
    nodes[b]?.links.push(a);
  };
  ROWS.forEach((_, row) =>
    COLUMNS.forEach((_x, col) => {
      if (col < COLUMNS.length - 1) link(at(col, row), at(col + 1, row));
      // The main street stops short of the square, so the houses there hide it.
      if (row < ROWS.length - 1 && !(col === 2 && row === 3)) link(at(col, row), at(col, row + 1));
    }),
  );
  const houses: House[] = [];
  const quad = (ids: readonly number[], skip: (x: number, z: number) => boolean) => {
    const corners = ids.map((id) => nodes[id]).filter((n): n is Node => !!n);
    const cx = corners.reduce((sum, n) => sum + n.x, 0) / corners.length;
    const cz = corners.reduce((sum, n) => sum + n.z, 0) / corners.length;
    corners.forEach((a, i) => {
      const b = corners[(i + 1) % corners.length] ?? a;
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const span = Math.hypot(dx, dz);
      const ux = dx / span;
      const uz = dz / span;
      // Inward normal of this side of the block.
      let nx = -uz;
      let nz = ux;
      if (nx * (cx - a.x) + nz * (cz - a.z) < 0) {
        nx = -nx;
        nz = -nz;
      }
      const deep = 3.4 + random() * 0.8;
      let from = STREET + 0.2;
      const end = span - STREET - deep * 1.7;
      while (from < end - 3) {
        const width = Math.min(end - from, 5.2 + random() * 4.4);
        const mid = from + width / 2;
        const off = STREET + deep + random() * 0.7;
        const x = a.x + ux * mid + nx * off;
        const z = a.z + uz * mid + nz * off;
        const gable = random() < 0.32;
        const wall = 5.4 + random() * 3.8;
        if (!skip(x, z))
          houses.push({
            x,
            z,
            ux: gable ? nx : ux,
            uz: gable ? nz : uz,
            long: gable ? deep : width / 2,
            deep: gable ? width / 2 : deep,
            wall,
            rise: (gable ? width / 2 : deep) * (0.75 + random() * 0.35),
            tone: 0.93 + random() * 0.09,
            reach: Math.hypot(width / 2, deep),
          });
        from += width + (random() < 0.14 ? 1.6 : 0.05);
      }
    });
  };
  const square = (x: number, z: number) => Math.hypot(x - TOWER.x, z - TOWER.z) < 14;
  for (let row = 0; row < ROWS.length - 1; row++)
    for (let col = 0; col < COLUMNS.length - 1; col++) {
      if (row === 3 && (col === 1 || col === 2)) continue;
      quad([at(col, row), at(col + 1, row), at(col + 1, row + 1), at(col, row + 1)], square);
    }
  // One long block closes the main street and hides the square behind it.
  quad([at(1, 3), at(3, 3), at(3, 4), at(1, 4)], square);
  return { nodes, houses };
}

const TOWN = layTown();
const NODES: readonly Node[] = TOWN.nodes;
const HOUSES = TOWN.houses;

/** The street corner nearest the tower. */
const SQUARE = NODES.reduce(
  (best, n, i) => {
    const far = Math.hypot(n.x - TOWER.x, n.z - TOWER.z);
    return far < best.far ? { id: i, far } : best;
  },
  { id: 0, far: Infinity },
).id;

// ─── Rays ───────────────────────────────────────────────────────────────────

const CELL = 8;
const MIN_X = -72;
const MIN_Z = -24;
const GRID_X = 18;
const GRID_Z = 21;
const TALLEST = Math.max(...HOUSES.map((h) => h.wall + h.rise));
const cells: number[][] = Array.from({ length: GRID_X * GRID_Z }, () => []);
HOUSES.forEach((h, id) => {
  const from = (v: number, min: number) => Math.floor((v - h.reach - min) / CELL);
  const to = (v: number, min: number) => Math.floor((v + h.reach - min) / CELL);
  for (let j = from(h.z, MIN_Z); j <= to(h.z, MIN_Z); j++)
    for (let i = from(h.x, MIN_X); i <= to(h.x, MIN_X); i++) cells[j * GRID_X + i]?.push(id);
});

interface Meeting {
  t: number;
  nx: number;
  ny: number;
  nz: number;
}
const meet: Meeting = { t: 0, nx: 0, ny: 0, nz: 0 };

/** Clips a ray against the planes of a gabled house. Returns the entry distance. */
function hitHouse(
  h: House,
  ox: number,
  oy: number,
  oz: number,
  dx: number,
  dy: number,
  dz: number,
  most: number,
): boolean {
  const px = ox - h.x;
  const pz = oz - h.z;
  const a = px * h.ux + pz * h.uz;
  const b = -px * h.uz + pz * h.ux;
  const da = dx * h.ux + dz * h.uz;
  const db = -dx * h.uz + dz * h.ux;
  let near = -Infinity;
  let far = most;
  let face = 0;
  const slope = h.rise / h.deep;
  const top = h.wall + h.rise;
  for (let i = 0; i < 6; i++) {
    let gap: number;
    let speed: number;
    if (i === 0) {
      gap = a - h.long;
      speed = da;
    } else if (i === 1) {
      gap = -a - h.long;
      speed = -da;
    } else if (i === 2) {
      gap = b - h.deep;
      speed = db;
    } else if (i === 3) {
      gap = -b - h.deep;
      speed = -db;
    } else if (i === 4) {
      gap = oy + b * slope - top;
      speed = dy + db * slope;
    } else {
      gap = oy - b * slope - top;
      speed = dy - db * slope;
    }
    if (speed === 0) {
      if (gap > 0) return false;
      continue;
    }
    const t = -gap / speed;
    if (speed < 0) {
      if (t > near) {
        near = t;
        face = i;
      }
    } else if (t < far) far = t;
    if (near > far) return false;
  }
  if (near < 1e-4) return false;
  meet.t = near;
  if (face < 2) {
    const sign = face ? -1 : 1;
    meet.nx = h.ux * sign;
    meet.ny = 0;
    meet.nz = h.uz * sign;
  } else {
    const sign = face === 2 || face === 4 ? 1 : -1;
    const long = Math.hypot(1, slope);
    const flat = face < 4 ? 1 : slope / long;
    meet.nx = -h.uz * sign * flat;
    meet.ny = face < 4 ? 0 : 1 / long;
    meet.nz = h.ux * sign * flat;
  }
  return true;
}

interface TownHit extends Meeting {
  house: number;
}

/** Nearest house along a ray, by walking the grid cell to cell. */
function castHouses(
  ox: number,
  oy: number,
  oz: number,
  dx: number,
  dy: number,
  dz: number,
  most: number,
  any: boolean,
  out: TownHit,
): boolean {
  let best = most;
  let found = false;
  // Skip straight down to roof height, and stop once above it.
  let start = 0;
  if (oy > TALLEST) {
    if (dy >= 0) return false;
    start = (TALLEST - oy) / dy;
  } else if (dy > 0) best = Math.min(best, (TALLEST - oy) / dy);
  const limit = best;
  const px = ox + dx * start;
  const pz = oz + dz * start;
  let i = Math.floor((px - MIN_X) / CELL);
  let j = Math.floor((pz - MIN_Z) / CELL);
  const si = dx > 0 ? 1 : -1;
  const sj = dz > 0 ? 1 : -1;
  const stepI = dx ? Math.abs(CELL / dx) : Infinity;
  const stepJ = dz ? Math.abs(CELL / dz) : Infinity;
  let ti = dx ? start + ((i + (dx > 0 ? 1 : 0)) * CELL + MIN_X - px) / dx : Infinity;
  let tj = dz ? start + ((j + (dz > 0 ? 1 : 0)) * CELL + MIN_Z - pz) / dz : Infinity;
  let t = start;
  for (let guard = 0; guard < 64 && t < best; guard++) {
    if (i >= 0 && j >= 0 && i < GRID_X && j < GRID_Z) {
      const list = cells[j * GRID_X + i];
      if (list)
        for (const id of list) {
          const h = HOUSES[id];
          if (!h || !hitHouse(h, ox, oy, oz, dx, dy, dz, best)) continue;
          if (any) return true;
          best = meet.t;
          found = true;
          out.t = meet.t;
          out.nx = meet.nx;
          out.ny = meet.ny;
          out.nz = meet.nz;
          out.house = id;
        }
    } else if (
      (i < 0 && si < 0) ||
      (j < 0 && sj < 0) ||
      (i >= GRID_X && si > 0) ||
      (j >= GRID_Z && sj > 0)
    )
      break;
    if (ti < tj) {
      t = ti;
      ti += stepI;
      i += si;
    } else {
      t = tj;
      tj += stepJ;
      j += sj;
    }
  }
  return found && best <= limit;
}

const spare: TownHit = { t: 0, nx: 0, ny: 0, nz: 0, house: -1 };
const blocked = (
  ox: number,
  oy: number,
  oz: number,
  dx: number,
  dy: number,
  dz: number,
  most: number,
) => castHouses(ox, oy, oz, dx, dy, dz, most, true, spare);

// ─── Tower ──────────────────────────────────────────────────────────────────

/** The tower at a given height: shaft, a wider gallery, a steep roof. */
const PARTS = [
  { from: 0, to: 1, half: TOWER.half, cone: false },
  { from: 1, to: 1, half: TOWER.half * 1.24, cone: false },
  { from: 1, to: 1, half: TOWER.half * 1.12, cone: true },
] as const;
const GALLERY = 3.4;
const SPIRE = 9.5;
export const towerTop = (height: number) => height + GALLERY + SPIRE;

function hitTower(
  height: number,
  ox: number,
  oy: number,
  oz: number,
  dx: number,
  dy: number,
  dz: number,
  most: number,
): boolean {
  let best = most;
  let found = false;
  let bx = 0;
  let by = 0;
  let bz = 0;
  for (let part = 0; part < 3; part++) {
    const half = PARTS[part]?.half ?? 0;
    const low = part === 0 ? 0 : part === 1 ? height : height + GALLERY;
    const high = part === 0 ? height : part === 1 ? height + GALLERY : height + GALLERY + SPIRE;
    const slope = part === 2 ? half / SPIRE : 0;
    const px = ox - TOWER.x;
    const pz = oz - TOWER.z;
    let near = -Infinity;
    let far = best;
    let face = 0;
    let missed = false;
    for (let i = 0; i < 6; i++) {
      let gap: number;
      let speed: number;
      if (i === 4) {
        gap = oy - high;
        speed = dy;
      } else if (i === 5) {
        gap = low - oy;
        speed = -dy;
      } else {
        const p = i < 2 ? px : pz;
        const d = i < 2 ? dx : dz;
        const sign = i % 2 ? -1 : 1;
        gap = p * sign - half + (oy - low) * slope;
        speed = d * sign + dy * slope;
      }
      if (speed === 0) {
        if (gap > 0) missed = true;
        continue;
      }
      const t = -gap / speed;
      if (speed < 0) {
        if (t > near) {
          near = t;
          face = i;
        }
      } else if (t < far) far = t;
      if (near > far) missed = true;
      if (missed) break;
    }
    if (missed || near < 1e-4 || near >= best) continue;
    best = near;
    found = true;
    const long = Math.hypot(1, slope);
    bx = face < 2 ? (face % 2 ? -1 : 1) / long : 0;
    bz = face === 2 || face === 3 ? (face % 2 ? -1 : 1) / long : 0;
    by = face === 4 ? 1 : face === 5 ? -1 : slope / long;
  }
  if (!found) return false;
  meet.t = best;
  meet.nx = bx;
  meet.ny = by;
  meet.nz = bz;
  return true;
}

// ─── Who can see it ─────────────────────────────────────────────────────────

const MASK = 1.5;
const MASK_X = Math.ceil(112 / MASK);
const MASK_Z = Math.ceil(140 / MASK);
const MASK_X0 = -56;
const MASK_Z0 = -14;

const roofless: boolean[] = [];
/** Ground that is street or square, not house. */
for (let j = 0; j < MASK_Z; j++)
  for (let i = 0; i < MASK_X; i++) {
    const x = MASK_X0 + (i + 0.5) * MASK;
    const z = MASK_Z0 + (j + 0.5) * MASK;
    roofless.push(
      !HOUSES.some((h) => {
        const px = x - h.x;
        const pz = z - h.z;
        return (
          Math.abs(px * h.ux + pz * h.uz) < h.long + 0.2 &&
          Math.abs(-px * h.uz + pz * h.ux) < h.deep + 0.2
        );
      }),
    );
  }

/** Can a person standing here see the top of the tower over the roofs? */
export function sees(x: number, z: number, height: number): boolean {
  const dx = TOWER.x - x;
  const dy = height + GALLERY - GATE.eye;
  const dz = TOWER.z - z;
  const far = Math.hypot(dx, dy, dz);
  if (Math.hypot(dx, dz) < 9) return true;
  return !blocked(x, GATE.eye, z, dx / far, dy / far, dz / far, far);
}

export interface Sight {
  mask: Float32Array;
  /** Share of the open ground from which the tower shows. */
  share: number;
}

export function sightFrom(height: number): Sight {
  const mask = new Float32Array(MASK_X * MASK_Z);
  let open = 0;
  let seen = 0;
  for (let j = 0; j < MASK_Z; j++)
    for (let i = 0; i < MASK_X; i++) {
      const at = j * MASK_X + i;
      const see = sees(MASK_X0 + (i + 0.5) * MASK, MASK_Z0 + (j + 0.5) * MASK, height);
      if (see) mask[at] = 1;
      if (!roofless[at]) continue;
      open++;
      if (see) seen++;
    }
  return { mask, share: seen / open };
}

function readMask(mask: Float32Array, x: number, z: number): number {
  const u = (x - MASK_X0) / MASK - 0.5;
  const v = (z - MASK_Z0) / MASK - 0.5;
  const i = Math.floor(u);
  const j = Math.floor(v);
  if (i < 0 || j < 0 || i >= MASK_X - 1 || j >= MASK_Z - 1) return 0;
  const fx = u - i;
  const fy = v - j;
  const at = j * MASK_X + i;
  const value =
    ((mask[at] ?? 0) * (1 - fx) + (mask[at + 1] ?? 0) * fx) * (1 - fy) +
    ((mask[at + MASK_X] ?? 0) * (1 - fx) + (mask[at + MASK_X + 1] ?? 0) * fx) * fy;
  const s = Math.min(1, Math.max(0, (value - 0.3) / 0.4));
  // The question only makes sense inside the town.
  const edge = Math.min(54 - Math.abs(x), z + 9, 123 - z) / 5;
  return s * s * (3 - 2 * s) * Math.min(1, Math.max(0, edge));
}

// ─── Light ──────────────────────────────────────────────────────────────────

const SUN_RAW = [-0.58, 0.84, -0.62] as const;
const SUN_LONG = Math.hypot(...SUN_RAW);
const SUN = SUN_RAW.map((v) => v / SUN_LONG) as unknown as readonly [number, number, number];

/** How much sky each patch of ground sees, solved once. */
const AO = 2.5;
const AO_X = 58;
const AO_Z = 66;
const AO_X0 = -72;
const AO_Z0 = -24;
let openSky: Float32Array | undefined;
function skyMap(): Float32Array {
  if (openSky) return openSky;
  openSky = new Float32Array(AO_X * AO_Z);
  const rays = 20;
  for (let j = 0; j < AO_Z; j++)
    for (let i = 0; i < AO_X; i++) {
      let clear = 0;
      for (let k = 0; k < rays; k++) {
        const up = Math.sqrt((k + 0.5) / rays);
        const ring = Math.sqrt(1 - up * up);
        const turn = k * 2.399963;
        if (
          !blocked(
            AO_X0 + (i + 0.5) * AO,
            0.4,
            AO_Z0 + (j + 0.5) * AO,
            Math.cos(turn) * ring,
            up,
            Math.sin(turn) * ring,
            60,
          )
        )
          clear++;
      }
      openSky[j * AO_X + i] = clear / rays;
    }
  return openSky;
}
function skyAt(x: number, z: number): number {
  const map = skyMap();
  const u = Math.min(AO_X - 1.001, Math.max(0, (x - AO_X0) / AO - 0.5));
  const v = Math.min(AO_Z - 1.001, Math.max(0, (z - AO_Z0) / AO - 0.5));
  const i = Math.floor(u);
  const j = Math.floor(v);
  const fx = u - i;
  const fy = v - j;
  const at = j * AO_X + i;
  return (
    ((map[at] ?? 1) * (1 - fx) + (map[at + 1] ?? 1) * fx) * (1 - fy) +
    ((map[at + AO_X] ?? 1) * (1 - fx) + (map[at + AO_X + 1] ?? 1) * fx) * fy
  );
}

// ─── Pictures ───────────────────────────────────────────────────────────────

export interface View {
  x: number;
  y: number;
  z: number;
  /** Tangent of the look-down angle, negative looks up. */
  pitch: number;
  /** Half the horizontal field of view, as a tangent. */
  wide: number;
}

export interface Plate {
  w: number;
  h: number;
  /** Light per pixel, 0–1. */
  light: Float32Array;
  /** Share of that light that is direct sun, which the tower can block. */
  sun: Float32Array;
  depth: Float32Array;
  /** 0 sky, 1 ground, 2 house, 3 a window with somebody home. */
  kind: Uint8Array;
  /** Where in town each pixel is. */
  at: Float32Array;
  done: number;
}

export const newPlate = (w: number, h: number): Plate => ({
  w,
  h,
  light: new Float32Array(w * h),
  sun: new Float32Array(w * h),
  depth: new Float32Array(w * h).fill(1e9),
  kind: new Uint8Array(w * h),
  at: new Float32Array(w * h * 3),
  done: 0,
});

interface Basis {
  fy: number;
  fz: number;
  uy: number;
  uz: number;
  scale: number;
}
function basis(view: View, w: number): Basis {
  const long = Math.hypot(1, view.pitch);
  const fy = -view.pitch / long;
  const fz = 1 / long;
  return { fy, fz, uy: fz, uz: -fy, scale: (view.wide * 2) / w };
}

const found: TownHit = { t: 0, nx: 0, ny: 0, nz: 0, house: -1 };

/** Traces rows of the houses and ground into a plate. */
export function traceRows(view: View, plate: Plate, rows: number): void {
  const { w, h } = plate;
  const b = basis(view, w);
  const end = Math.min(h, plate.done + rows);
  for (let row = plate.done; row < end; row++) {
    const v = (h / 2 - row - 0.5) * b.scale;
    for (let col = 0; col < w; col++) {
      const u = (col + 0.5 - w / 2) * b.scale;
      let dy = b.fy + b.uy * v;
      let dz = b.fz + b.uz * v;
      const long = Math.sqrt(u * u + dy * dy + dz * dz);
      const dx = u / long;
      dy /= long;
      dz /= long;
      const at = row * w + col;
      const ground = dy < 0 ? -view.y / dy : 1e9;
      const house = castHouses(
        view.x,
        view.y,
        view.z,
        dx,
        dy,
        dz,
        Math.min(ground, 900),
        false,
        found,
      );
      if (!house && ground > 1200) continue;
      const t = house ? found.t : ground;
      const nx = house ? found.nx : 0;
      const ny = house ? found.ny : 1;
      const nz = house ? found.nz : 0;
      const x = view.x + dx * t;
      const y = view.y + dy * t;
      const z = view.z + dz * t;
      const facing = Math.max(0, nx * SUN[0] + ny * SUN[1] + nz * SUN[2]);
      const lit =
        facing > 0 &&
        !blocked(x + nx * 0.02, y + ny * 0.02 + 0.01, z + nz * 0.02, SUN[0], SUN[1], SUN[2], 90);
      // Sky light: full on roofs, and on walls it grows from the street up.
      const low = skyAt(x + nx * 1.6, z + nz * 1.6);
      const rise = Math.min(1, y / 8);
      const sky = ny > 0.1 && house ? 0.94 : low + (1 - low) * rise * rise * 0.8;
      const corner = house && ny < 0.1 ? 0.72 + 0.28 * Math.min(1, y / 1.6) : 1;
      const tone = house ? (HOUSES[found.house]?.tone ?? 1) : 0.97;
      let ambient = 0.5 * sky * corner * tone * (0.8 + 0.2 * ny);
      let sun = lit ? 0.62 * facing * tone : 0;
      plate.kind[at] = house ? 2 : 1;
      if (house) {
        const opening = houseMark(HOUSES[found.house], x, y, z, ny, t * b.scale);
        ambient *= Math.abs(opening);
        sun *= Math.abs(opening);
        if (opening < 0) plate.kind[at] = 3;
      }
      plate.at[at * 3] = x;
      plate.at[at * 3 + 1] = y;
      plate.at[at * 3 + 2] = z;
      plate.depth[at] = t;
      plate.light[at] = ambient;
      plate.sun[at] = sun;
    }
  }
  plate.done = end;
}

/**
 * Windows and doors, pressed lightly into the clay. Fades out before it would shimmer.
 * A window where somebody is home comes back negative.
 */
function houseMark(
  h: House | undefined,
  x: number,
  y: number,
  z: number,
  ny: number,
  pixel: number,
): number {
  if (!h || ny > 0.1) return 1;
  const px = x - h.x;
  const pz = z - h.z;
  const a = px * h.ux + pz * h.uz;
  const b = -px * h.uz + pz * h.ux;
  const end = Math.abs(Math.abs(a) - h.long) < 0.05;
  const along = end ? b : a;
  const half = end ? h.deep : h.long;
  const fade = Math.min(1, Math.max(0, (0.34 - pixel) / 0.2));
  if (!fade || y > h.wall - 0.3) return 1;
  const count = Math.max(1, Math.floor((half * 2) / 2.3));
  const bay = (half * 2) / count;
  const u = Math.abs(((along + half) % bay) - bay / 2);
  const floor = y % 2.75;
  const window = u < 0.42 && floor > 0.95 && floor < 2.15;
  const door = y < 2.2 && u < 0.5 && Math.floor((along + half) / bay) === Math.floor(count / 2);
  if (door || !window) return door ? 1 - 0.34 * fade : 1;
  const which = Math.floor((along + half) / bay) * 7 + Math.floor(y / 2.75) * 13 + (end ? 5 : 0);
  const home = Math.abs(Math.sin(h.x * 12.99 + h.z * 78.23 + which * 37.7) * 43758.5) % 1 < 0.3;
  return (1 - 0.34 * fade) * (home && fade > 0.5 ? -1 : 1);
}

export interface Tones {
  sky: readonly [number, number, number];
  haze: readonly [number, number, number];
  dark: readonly [number, number, number];
  light: readonly [number, number, number];
  accent: readonly [number, number, number];
  /** How strongly the ground that sees the tower is painted. */
  seen: number;
  /** Colour of a lit window; none by day. */
  lamp?: readonly [number, number, number];
}

/** The clay without the tower. Solved once per plate and theme. */
export function develop(view: View, plate: Plate, tones: Tones): Uint8ClampedArray {
  const { w, h } = plate;
  const b = basis(view, w);
  const out = new Uint8ClampedArray(w * h * 4);
  for (let row = 0; row < h; row++)
    for (let col = 0; col < w; col++) {
      const at = row * w + col;
      const o = at * 4;
      out[o + 3] = 255;
      if (plate.kind[at]) {
        clay(plate, at, (plate.light[at] ?? 0) + (plate.sun[at] ?? 0), 0, tones, out, o);
        if (view.y > 50) leave(plate, at, tones, out, o);
        continue;
      }
      const v = (h / 2 - row - 0.5) * b.scale;
      const u = (col + 0.5 - w / 2) * b.scale;
      const dy = b.fy + b.uy * v;
      const t = Math.min(1, Math.max(0, (dy / Math.hypot(u, v, 1)) * 2.6));
      for (let k = 0; k < 3; k++)
        out[o + k] = (tones.haze[k] ?? 0) + ((tones.sky[k] ?? 0) - (tones.haze[k] ?? 0)) * t;
    }
  return out;
}

function clay(
  plate: Plate,
  at: number,
  light: number,
  seen: number,
  tones: Tones,
  out: Uint8ClampedArray,
  o: number,
) {
  if (tones.lamp && plate.kind[at] === 3) {
    for (let k = 0; k < 3; k++) out[o + k] = tones.lamp[k] ?? 0;
    return;
  }
  const lum = Math.min(1, light);
  const fog = Math.min(1, Math.max(0, ((plate.depth[at] ?? 0) - 230) / 700));
  for (let k = 0; k < 3; k++) {
    const dark = tones.dark[k] ?? 0;
    const bare = dark + ((tones.light[k] ?? 0) - dark) * lum;
    // Seen ground turns orange; the light on it stays.
    const paint = (tones.accent[k] ?? 0) * (0.42 + 0.72 * lum);
    const c = bare + (paint - bare) * seen;
    out[o + k] = c + ((tones.haze[k] ?? 0) - c) * fog;
  }
}

/** From above, the town is a model on a table: the ground around it runs out into the dark. */
function leave(plate: Plate, at: number, tones: Tones, out: Uint8ClampedArray, o: number) {
  const x = plate.at[at * 3] ?? 0;
  const z = plate.at[at * 3 + 2] ?? 0;
  const away = Math.hypot(Math.max(0, Math.abs(x) - 50), Math.max(0, 2 - z, z - 112));
  const t = Math.min(1, away / 34);
  const gone = t * t * (3 - 2 * t);
  for (let k = 0; k < 3; k++)
    out[o + k] = (out[o + k] ?? 0) * (1 - gone) + (tones.sky[k] ?? 0) * gone;
}

const SUN_FLAT = Math.hypot(SUN[0], SUN[2]);

/** Adds the tower, its shadow and the ground that can see it. */
export function compose(
  view: View,
  plate: Plate,
  base: Uint8ClampedArray,
  height: number,
  sight: Sight,
  tones: Tones,
  data: Uint8ClampedArray,
): void {
  const { w, h } = plate;
  data.set(base);
  const reach = TOWER.half * 1.8;
  const long = (towerTop(height) / SUN[1]) * SUN_FLAT + reach;
  for (let at = 0; at < w * h; at++) {
    const kind = plate.kind[at];
    if (!kind) continue;
    const x = plate.at[at * 3] ?? 0;
    const z = plate.at[at * 3 + 2] ?? 0;
    const seen = kind === 1 ? readMask(sight.mask, x, z) * tones.seen : 0;
    let sun = plate.sun[at] ?? 0;
    let shaded = false;
    if (sun > 0) {
      // Only a narrow strip on the far side of the sun can be in the tower's shadow.
      const px = x - TOWER.x;
      const pz = z - TOWER.z;
      const across = Math.abs(px * SUN[2] - pz * SUN[0]) / SUN_FLAT;
      const along = -(px * SUN[0] + pz * SUN[2]) / SUN_FLAT;
      if (across < reach && along > -reach && along < long) {
        const y = plate.at[at * 3 + 1] ?? 0;
        shaded = hitTower(height, x, y + 0.02, z, SUN[0], SUN[1], SUN[2], 300);
      }
    }
    if (!seen && !shaded) continue;
    if (shaded) sun = 0;
    clay(plate, at, (plate.light[at] ?? 0) + sun, seen, tones, data, at * 4);
    if (view.y > 50) leave(plate, at, tones, data, at * 4);
  }
  drawTower(view, plate, height, tones, data);
}

function drawTower(
  view: View,
  plate: Plate,
  height: number,
  tones: Tones,
  data: Uint8ClampedArray,
) {
  const { w, h } = plate;
  const b = basis(view, w);
  // Only the pixels inside the tower's own outline need a ray.
  let [left, right, top, bottom] = [w, 0, h, 0];
  for (const y of [0, height + GALLERY, towerTop(height)])
    for (const sx of [-1.3, 1.3])
      for (const sz of [-1.3, 1.3]) {
        const q = project(view, w, h, TOWER.x + sx * TOWER.half, y, TOWER.z + sz * TOWER.half);
        if (!q) continue;
        left = Math.min(left, q[0]);
        right = Math.max(right, q[0]);
        top = Math.min(top, q[1]);
        bottom = Math.max(bottom, q[1]);
      }
  for (let row = Math.max(0, Math.floor(top)); row < Math.min(h, bottom + 1); row++) {
    const v = (h / 2 - row - 0.5) * b.scale;
    for (let col = Math.max(0, Math.floor(left)); col < Math.min(w, right + 1); col++) {
      const at = row * w + col;
      const u = (col + 0.5 - w / 2) * b.scale;
      let dy = b.fy + b.uy * v;
      let dz = b.fz + b.uz * v;
      const long = Math.sqrt(u * u + dy * dy + dz * dz);
      const dx = u / long;
      dy /= long;
      dz /= long;
      if (!hitTower(height, view.x, view.y, view.z, dx, dy, dz, plate.depth[at] ?? 1e9)) continue;
      const y = view.y + dy * meet.t;
      const x = view.x + dx * meet.t - TOWER.x;
      const facing = Math.max(0, meet.nx * SUN[0] + meet.ny * SUN[1] + meet.nz * SUN[2]);
      let lum = 0.62 + 0.62 * facing;
      if (y < height && meet.nz < -0.5) {
        // Slit windows up the shaft.
        const slot = (height - y) % 8;
        if (Math.abs(x) < 0.5 && slot > 3 && slot < 5.4) lum *= 0.55;
      } else if (y >= height && y < height + GALLERY && Math.abs(meet.ny) < 0.5) {
        const q = Math.abs(meet.nz) > 0.5 ? x : view.z + dz * meet.t - TOWER.z;
        const arch = Math.abs(((q + 40.05) % 1.8) - 0.9);
        if (arch < 0.5 && y > height + 0.9 && y < height + 2.7) lum *= 0.42;
      }
      for (let k = 0; k < 3; k++) data[at * 4 + k] = Math.min(255, (tones.accent[k] ?? 0) * lum);
    }
  }
}

/** Where a point lands in a picture, and how far away it is. */
export function project(
  view: View,
  w: number,
  h: number,
  x: number,
  y: number,
  z: number,
): readonly [number, number, number] | undefined {
  const b = basis(view, w);
  const px = x - view.x;
  const py = y - view.y;
  const pz = z - view.z;
  const depth = py * b.fy + pz * b.fz;
  if (depth < 0.5) return undefined;
  const up = py * b.uy + pz * b.uz;
  return [w / 2 + px / depth / b.scale, h / 2 - up / depth / b.scale, Math.hypot(px, py, pz)];
}

// ─── People ─────────────────────────────────────────────────────────────────

export interface Walker {
  from: number;
  to: number;
  t: number;
  /** Distance off the street's centre line. */
  side: number;
  pace: number;
  /** Seconds since the tower was last in view. */
  since: number;
  rest: number;
  x: number;
  z: number;
}

export function people(count: number, random: () => number): Walker[] {
  return Array.from({ length: count }, () => {
    const from = Math.floor(random() * NODES.length);
    const links = NODES[from]?.links ?? [];
    return {
      from,
      to: links[Math.floor(random() * links.length)] ?? from,
      t: random(),
      side: (random() - 0.5) * 3.6,
      pace: 3.4 + random() * 1.6,
      since: 99,
      rest: 0,
      x: 0,
      z: 0,
    };
  });
}

/** How long a glimpse keeps you going. */
const MEMORY = 7;

/** One step. Only people who can see the tower, or have just seen it, turn toward it. */
export function walk(list: Walker[], dt: number, height: number, random: () => number): void {
  for (const w of list) {
    const a = NODES[w.from];
    const b = NODES[w.to];
    if (!a || !b) continue;
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const span = Math.hypot(dx, dz) || 1;
    if (w.rest > 0) {
      w.rest -= dt;
      if (w.rest <= 0) {
        // Arrived and looked around: start again from somewhere on the edge of town.
        const edge = [0, 1, 2, 3, 4, 5, 9, 10, 14];
        w.from = edge[Math.floor(random() * edge.length)] ?? 2;
        const links = NODES[w.from]?.links ?? [];
        w.to = links[Math.floor(random() * links.length)] ?? w.from;
        w.t = 0;
        w.since = 99;
      }
      continue;
    }
    w.t += (w.pace * dt) / span;
    w.x = a.x + dx * w.t - (dz / span) * w.side;
    w.z = a.z + dz * w.t + (dx / span) * w.side;
    w.since = sees(w.x, w.z, height) ? 0 : w.since + dt;
    if (w.t < 1) continue;
    if (w.to === SQUARE) {
      w.rest = 2 + random() * 5;
      continue;
    }
    const links = NODES[w.to]?.links ?? [];
    const onward = links.filter((id) => id !== w.from);
    let next = onward[Math.floor(random() * onward.length)] ?? w.from;
    if (w.since < MEMORY) {
      let best = -Infinity;
      for (const id of links) {
        const n = NODES[id];
        if (!n) continue;
        const ax = n.x - b.x;
        const az = n.z - b.z;
        const tx = TOWER.x - b.x;
        const tz = TOWER.z - b.z;
        const score =
          (ax * tx + az * tz) / (Math.hypot(ax, az) * Math.hypot(tx, tz)) -
          (id === w.from ? 0.5 : 0);
        if (score > best) {
          best = score;
          next = id;
        }
      }
    }
    w.from = w.to;
    w.to = next;
    w.t = 0;
  }
}
