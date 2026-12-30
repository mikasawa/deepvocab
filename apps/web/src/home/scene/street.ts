/** What stands around the snail: leaves and stones at its scale, a city at ours. */
import { add, clamp, kelvin, mul, type Vec3 } from './maths';
import { sheet, type Mesh } from './mesh';

const { sin, cos, abs, max, min, PI } = Math;

interface Leaf {
  at: Vec3;
  /** From the stem to the tip of the middle lobe. */
  size: number;
  /** Direction the tip points in, seen from above. */
  yaw: number;
  /** How far the far side is lifted off the street. */
  tilt: number;
  curl: number;
  seed: number;
}

/** Direction, length and width of each lobe of a maple leaf. The last one is the stem. */
const LOBES = [
  [0, 0.6, 0.27],
  [0.86, 0.5, 0.26],
  [-0.86, 0.5, 0.26],
  [1.75, 0.3, 0.27],
  [-1.75, 0.3, 0.27],
  [PI, 0.42, 0.035],
] as const;
const leafEdge = (angle: number, seed: number) => {
  let r = 0.3;
  for (const [direction, reach, width] of LOBES) {
    const d = Math.atan2(sin(angle - direction), cos(angle - direction));
    r += reach * Math.exp(-((d / width) ** 2)) * (1 + 0.08 * sin(seed + direction * 7));
  }
  return r * (1 + 0.075 * (abs(sin(angle * 8.5)) - 0.5) * (abs(angle) < 2.4 ? 1 : 0));
};

function buildLeaf({ at: origin, size, yaw, tilt, curl, seed }: Leaf): Mesh {
  const shape = (u: number, v: number): Vec3 => {
    const angle = (v - 0.5) * 2 * PI;
    const r = u * leafEdge(angle, seed);
    const x = r * sin(angle);
    const y = r * cos(angle);
    // each lobe is a shallow gutter, and a dry leaf closes towards its tips
    const h =
      0.035 * r * cos(angle * 6.6) + curl * (r ** 2.4 * 0.5 + 0.14 * r * sin(angle * 2 + seed));
    const lifted: Vec3 = [x, y * sin(tilt) + h * cos(tilt), -y * cos(tilt) + h * sin(tilt)];
    return [
      lifted[0] * cos(yaw) - lifted[2] * sin(yaw),
      lifted[1],
      lifted[0] * sin(yaw) + lifted[2] * cos(yaw),
    ];
  };
  // whatever the pose, the lowest point rests on the street
  let low = 1;
  for (let i = 0; i <= 12; i++)
    for (let j = 0; j <= 120; j++) low = min(low, shape(i / 12, j / 120)[1]);
  const place = (u: number, v: number): Vec3 => {
    const p = shape(u, v);
    return add(origin, mul([p[0], p[1] - low + 0.004, p[2]], size));
  };
  return sheet(14, 168, place, (u, v) => {
    const angle = (v - 0.5) * 2 * PI;
    return [u * leafEdge(angle, seed), angle, u, 0];
  });
}

function buildStone(centre: Vec3, r: number, seed: number): Mesh {
  const surface = (u: number, v: number): Vec3 => {
    const a = u * 2 * PI;
    const b = clamp(v * PI, 0.02, PI - 0.02);
    const d: Vec3 = [cos(a) * sin(b), cos(b), sin(a) * sin(b)];
    const q =
      r *
      (1 +
        0.16 * sin(d[0] * 2.3 + seed) * cos(d[2] * 2.1 + seed * 1.7) +
        0.1 * sin(d[1] * 3.1 + d[0] * 2 + seed * 3));
    return [
      centre[0] + d[0] * q * 1.25,
      max(centre[1] + d[1] * q * 0.72, 0.003),
      centre[2] + d[2] * q,
    ];
  };
  return sheet(26, 16, surface, (_u, _v, p) => [clamp((p[1] / r) * 1.4, 0, 1), 0, 0, 0], {
    flip: true,
  });
}

export const buildLeaves = (): Mesh[] => [
  buildLeaf({ at: [-2.75, 0, 1.15], size: 0.72, yaw: 0.5, tilt: 0.2, curl: 0.42, seed: 1.3 }),
  buildLeaf({ at: [3.75, 0, 0.35], size: 0.66, yaw: -0.9, tilt: 0.16, curl: 0.46, seed: 4.1 }),
];
export const buildStones = (): Mesh[] => [
  buildStone([2.62, 0.08, 1.2], 0.155, 2),
  buildStone([2.95, 0.045, 0.94], 0.09, 5),
  buildStone([-1.62, 0.055, 1.42], 0.11, 7.4),
];

/* ───────── the city: boxes with dark windows, and a list of every light that is on */

function random(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The lamp that rims the snail stands behind it, to the right. */
export const RIM_LAMP: Vec3 = [47, 45, -128];

export const HEADLIGHTS: Vec3 = [-2.5, 7, -380];

export interface Street {
  /** Per box: centre, tone, half size. */
  boxes: number[];
  boxCount: number;
  /** Per light: centre, half width, half height, power, kind (0 window, 1 lamp), colour. */
  lights: number[];
  lightCount: number;
}

const CELL_W = 9;
const CELL_H = 11;

const rowAt = (j: number) => j * CELL_H + 5 + CELL_H * 0.5;

export function buildStreet(): Street {
  const rnd = random(11);
  /** For what was added later, so that the view from the front keeps its lights. */
  const other = random(23);
  const boxes: number[] = [];
  const lights: number[] = [];
  const box = (centre: Vec3, half: Vec3, tone: number) => boxes.push(...centre, tone, ...half);
  const light = (p: Vec3, w: number, h: number, temperature: number, power: number, kind: 0 | 1) =>
    lights.push(...p, w, h, power, kind, ...kelvin(temperature));

  const window = (p: Vec3, facing: 0 | 1 | -1, chance: () => number) => {
    const warm = chance();
    const shade = chance();
    light(
      p,
      facing === 0 ? CELL_W * 0.27 : 0.5,
      CELL_H * 0.31,
      warm < 0.68 ? 2300 + shade * 700 : warm < 0.9 ? 3400 + shade * 900 : 6500 + shade * 2500,
      0.5 + 3.4 * chance() ** 2.4,
      0,
    );
  };

  /** facing: 0 looks at the camera, 1 looks right, -1 looks left. */
  const facade = (
    x0: number,
    z0: number,
    columns: number,
    rows: number,
    facing: 0 | 1 | -1,
    tone: number,
    end = false,
  ) => {
    const width = columns * CELL_W;
    const height = rows * CELL_H + 5;
    const depth = 30;
    if (facing === 0) {
      box([x0 + width / 2, height / 2, z0 - depth], [width / 2, height / 2, depth], tone);
    } else {
      box([x0 - facing * depth, height / 2, z0 - width / 2], [depth, height / 2, width / 2], tone);
      // the end wall, for someone who looks around the corner
      const left = facing === 1 ? x0 - 2 * depth : x0;
      const wide = end ? 6 : 0;
      for (let i = 0; i < wide; i++)
        for (let j = 0; j < rows; j++)
          if (other() < (j < 2 ? 0.6 : 0.34))
            window([left + (i + 0.5) * CELL_W, rowAt(j), z0 + 0.4], 0, other);
    }
    for (let i = 0; i < columns; i++)
      for (let j = 0; j < rows; j++) {
        if (rnd() > 0.27) continue;
        const a = (i + 0.5) * CELL_W;
        const y = rowAt(j);
        window(facing === 0 ? [x0 + a, y, z0 + 0.4] : [x0 + facing * 0.4, y, z0 - a], facing, rnd);
      }
  };

  let z = -70;
  for (const [columns, rows] of [
    [7, 6],
    [6, 8],
    [8, 5],
    [7, 9],
    [9, 7],
  ] as const) {
    facade(-88 - rnd() * 6, z, columns, rows, 1, 0.75 + rnd() * 0.4, z === -70);
    z -= columns * CELL_W + (rnd() < 0.4 ? 24 : 2);
  }
  z = -120;
  for (const [columns, rows] of [
    [8, 7],
    [6, 5],
    [7, 8],
    [8, 6],
  ] as const) {
    facade(104 + rnd() * 8, z, columns, rows, -1, 0.75 + rnd() * 0.4, z === -120);
    z -= columns * CELL_W + (rnd() < 0.4 ? 20 : 2);
  }
  // the end of the street, where it bends away
  facade(-140, -430, 10, 7, 0, 0.9);
  facade(-46, -470, 7, 10, 0, 0.8);
  facade(20, -450, 9, 6, 0, 1);
  facade(104, -480, 9, 9, 0, 0.85);
  // side streets, only seen by someone who looks around
  facade(200, -300, 12, 7, 0, 0.9);
  facade(330, -230, 9, 6, 0, 0.8);
  facade(210, -150, 8, 5, 0, 1);
  facade(-330, -330, 12, 8, 0, 0.85);
  facade(-420, -200, 10, 6, 0, 0.95);
  facade(-306, -64, 15, 7, 0, 0.85);
  facade(176, -112, 15, 7, 0, 0.9);
  facade(320, -96, 12, 6, 0, 0.8);

  const lamp = (x: number, zz: number, h: number, temperature: number, power: number) => {
    box([x, h / 2, zz], [0.55, h / 2, 0.55], 0.5);
    box([x, h + 1.2, zz], [2.6, 0.5, 2.6], 0.5);
    light([x, h - 1, zz], 2.1, 2.1, temperature, power, 1);
  };
  lamp(-62, -105, 52, 2100, 80);
  lamp(-58, -205, 52, 2100, 80);
  lamp(-55, -330, 52, 2100, 88);
  lamp(74, -175, 52, 2100, 80);
  lamp(66, -290, 52, 2100, 88);
  lamp(60, -400, 52, 2100, 88);
  lamp(150, -210, 52, 2100, 80);
  lamp(-190, -240, 52, 2100, 80);
  // around both corners
  lamp(-104, -46, 52, 2100, 80);
  lamp(-150, -58, 52, 2100, 72);
  lamp(118, -96, 52, 2100, 80);
  lamp(172, -108, 52, 2100, 72);
  lamp(RIM_LAMP[0], RIM_LAMP[2], RIM_LAMP[1] + 1, 6800, 60);
  // headlights of a car waiting far down the road: the brightest thing in sight of every layout
  for (const x of [-6.5, 6.5])
    light([HEADLIGHTS[0] + x, HEADLIGHTS[1], HEADLIGHTS[2]], 1.7, 1.7, 4300, 100, 1);
  return { boxes, boxCount: boxes.length / 7, lights, lightCount: lights.length / 10 };
}
