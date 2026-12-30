/**
 * The snail, from formulas. No model files.
 *
 * Units: the shell is about two across. x is the way the snail walks, y is up,
 * z comes towards the camera, which looks at the snail's right side.
 */
import {
  add,
  at,
  clamp,
  cross,
  dot,
  length,
  mix3,
  mul,
  norm,
  smin,
  smoothstep,
  sub,
  type Vec3,
} from './maths';
import { emptyMesh, sheet, surfaceNets, type Mesh } from './mesh';

const { cos, sin, exp, log, sqrt, abs, max, min, hypot, PI } = Math;
const TAU = 2 * PI;

type Joint = readonly [centre: Vec3, radius: number];

/* ───────── shell: a tube swept along a logarithmic spiral (Raup's model) */

const TURNS = 4.7;
const FIRST_TURN = 0.35;
/** Each full turn is 1.98 times the one before. */
const GROW = log(1.98) / TAU;
const SHELL_SCALE = 1.13;
/** The apex points at the viewer, a little up and back. */
const AXIS = norm([-0.2, 0.3, 0.93]);
const E1 = norm(sub([1, 0, 0], mul(AXIS, AXIS[0])));
const E2 = cross(AXIS, E1);
export const SHELL_CENTRE: Vec3 = [-0.38, 1.21, -0.04];
/** Angle of the innermost point of the lip, seen from the apex. */
const LAST_ANGLE = -1.62;
/** The outer lip stops this much of a turn before the inner one, so the mouth faces the ground. */
const RECEDE = 0.21;

const SPIRAL_R = 0.53;
const TUBE_R = 0.5;
/** How far the last whorl hangs below the apex. */
const DROP = 0.62;
const APEX = add(SHELL_CENTRE, mul(AXIS, 0.56));

/** The turn at which the shell ends. phi = 0 is the outer side, pi the inner. */
const lipTurn = (phi: number) => TURNS - RECEDE * ((1 + cos(phi)) / 2) ** 2;
const turnAt = (angle: number) => TURNS - (angle - LAST_ANGLE) / TAU;

function tubePoint(turn: number, phi: number, inflate = 0): Vec3 {
  const scale = exp(GROW * (turn - TURNS) * TAU) * SHELL_SCALE;
  const angle = LAST_ANGLE + (TURNS - turn) * TAU;
  const radial = add(mul(E1, cos(angle)), mul(E2, sin(angle)));
  // the last bit of the last whorl opens a little, as a grown shell does
  const flare = 0.05 * smoothstep(-0.1, 0, turn - lipTurn(phi));
  const r = TUBE_R + flare + inflate;
  const centre = add(mul(radial, SPIRAL_R), mul(AXIS, -DROP));
  const p = add(centre, add(mul(radial, r * cos(phi)), mul(AXIS, r * sin(phi) * 0.94)));
  return add(APEX, mul(p, scale));
}

function tubeNormal(turn: number, phi: number): Vec3 {
  const e = 0.004;
  return norm(
    cross(
      sub(tubePoint(turn, phi + e), tubePoint(turn, phi - e)),
      sub(tubePoint(turn + e, phi), tubePoint(turn - e, phi)),
    ),
  );
}

/* ───────── the window, set flush into a swelling of the last whorl */

const WINDOW_R = 0.225;
export const WINDOW = (() => {
  const turn = turnAt(0.12);
  const phi = 1.08;
  const wall = tubePoint(turn, phi);
  // mostly the wall's own direction, turned a little towards the street
  const n = norm(mix3(tubeNormal(turn, phi), norm([0.24, -0.02, 0.97]), 0.5));
  const u = norm(cross([0, 1, 0], n));
  const v = cross(n, u);
  const c = add(wall, mul(n, 0.012));
  // the bulb hangs inside, above and behind the opening, so its light falls on the street
  const lamp = add(c, add(mul(n, -0.36), mul(v, 0.4)));
  return { c, n, u, v, r: WINDOW_R, lamp };
})();

/** The shell wall itself, pulled flat around the window so the frame has something to sit in. */
function wallPoint(turn: number, phi: number, inflate = 0): Vec3 {
  const p = tubePoint(turn, phi, inflate);
  const d = sub(p, WINDOW.c);
  const h = dot(d, WINDOW.n);
  if (abs(h) > 0.5 || dot(d, d) > 0.6) return p;
  const flat = length(sub(d, mul(WINDOW.n, h)));
  const pull = 1 - smoothstep(WINDOW_R * 1.1, WINDOW_R * 1.7, flat);
  return add(p, mul(WINDOW.n, -h * pull));
}

const LIP_BEAD = 0.03;
const ROWS = { wall: 300, bead: 8, inside: 10 };

function buildShell(): Mesh {
  const total = ROWS.wall + ROWS.bead + ROWS.inside;
  const wallEnd = ROWS.wall / total;
  const beadEnd = (ROWS.wall + ROWS.bead) / total;
  const surface = (s: number, t: number): Vec3 => {
    const phi = (t - 0.5) * TAU;
    const end = lipTurn(phi);
    if (s <= wallEnd) {
      const k = 1 - (1 - max(s, 0) / wallEnd) ** 1.3;
      return wallPoint(FIRST_TURN + (end - FIRST_TURN) * k, phi);
    }
    const lip = wallPoint(end, phi);
    const along = norm(sub(lip, wallPoint(end - 0.006, phi)));
    const out = norm(cross(sub(wallPoint(end, phi + 0.01), wallPoint(end, phi - 0.01)), along));
    if (s <= beadEnd) {
      const a = ((s - wallEnd) / (beadEnd - wallEnd)) * PI;
      const centre = add(lip, mul(out, -LIP_BEAD));
      return add(centre, add(mul(out, cos(a) * LIP_BEAD), mul(along, sin(a) * LIP_BEAD * 1.3)));
    }
    const k = (s - beadEnd) / (1 - beadEnd);
    const back = wallPoint(end - 0.12 * k, phi, -2 * LIP_BEAD);
    return mix3(add(lip, mul(out, -2 * LIP_BEAD)), back, smoothstep(0, 0.5, k));
  };
  return sheet(
    total,
    56,
    surface,
    (s, t) => {
      const phi = (t - 0.5) * TAU;
      const k = 1 - (1 - min(s / wallEnd, 1)) ** 1.3;
      const turn = FIRST_TURN + (lipTurn(phi) - FIRST_TURN) * k;
      // growth lines run parallel to the lip, so the turn is counted back from it
      const age = TURNS - (lipTurn(phi) - turn);
      return [age, phi, s > wallEnd ? 1 : 0, clamp((s - wallEnd) / (1 - wallEnd), 0, 1)];
    },
    { eu: 0.0006, ev: 0.0016 },
  );
}

/** The flesh inside the last whorl follows the tube, so it can never come out through the wall. */
const MANTLE: readonly Joint[] = [0.14, 0.07, 0].map((back) => {
  const turn = TURNS - back;
  const centre = mul(add(tubePoint(turn, 0), tubePoint(turn, PI)), 0.5);
  return [centre, length(sub(tubePoint(turn, 0.5 * PI), centre)) * 0.8];
});

/* ───────── body: one signed distance field, turned into a mesh */

const SPINE: readonly Joint[] = [
  [[-2.7, 0.02, 0.12], 0.012],
  [[-1.95, 0.08, 0.07], 0.07],
  [[-1.35, 0.2, 0.03], 0.19],
  [[-0.85, 0.36, 0], 0.31],
  [[-0.3, 0.44, 0], 0.39],
  [[0.4, 0.47, 0], 0.4],
  [[1.0, 0.7, 0.03], 0.325],
  [[1.45, 0.98, 0.06], 0.245],
  [[1.75, 1.1, 0.08], 0.215],
  [[1.97, 1.04, 0.09], 0.155],
];

function roundCone(x: number, y: number, z: number, [a, ra]: Joint, [b, rb]: Joint): number {
  const bx = b[0] - a[0];
  const by = b[1] - a[1];
  const bz = b[2] - a[2];
  const px = x - a[0];
  const py = y - a[1];
  const pz = z - a[2];
  const h = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz), 0, 1);
  return hypot(px - bx * h, py - by * h, pz - bz * h) - (ra + (rb - ra) * h);
}

const FOOT = { tail: -2.92, front: 1.36, width: 0.6 };
/** The middle line of the sole: the tail trails off to one side. */
const footLine = (x: number) => 0.1 * smoothstep(-0.8, -2.8, x) + 0.03;

function footWidth(x: number): number {
  const tail = clamp((x - FOOT.tail) / 2.3, 0, 1);
  const front = clamp((FOOT.front - x) / 0.72, 0, 1);
  const ripple = 0.024 * sin(x * 6.1 + 0.8) + 0.012 * sin(x * 14.7 + 2);
  return (FOOT.width + ripple) * tail ** 0.72 * sqrt(front * (2 - front)) + 0.03;
}

/** How close a point is to the edge of the sole: 0 along the middle, 1 at the edge. */
export const footEdge = (x: number, z: number): number => abs(z - footLine(x)) / footWidth(x);

/** Where the eye stalks and feelers grow out of the head. */
export const STALK_ROOTS: readonly Vec3[] = [
  [1.72, 1.24, 0.19],
  [1.72, 1.24, -0.03],
  [2.02, 0.95, 0.17],
  [2.02, 0.95, 0.02],
];

function bodyField(x: number, y: number, z: number): number {
  let d = 1e3;
  for (let i = 1; i < SPINE.length; i++) {
    const a = SPINE[i - 1];
    const b = SPINE[i];
    if (a && b) d = smin(d, roundCone(x, y, z * 0.94, a, b), 0.1);
  }
  // cheeks, the soft lip below them, and a low brow where the stalks begin
  d = smin(d, hypot(x - 1.98, (y - 0.93) * 1.1, z - 0.19) - 0.085, 0.09);
  d = smin(d, hypot(x - 1.98, (y - 0.93) * 1.1, z + 0.01) - 0.085, 0.09);
  d = smin(d, hypot(x - 1.7, y - 1.22, z - 0.19) - 0.085, 0.1);
  d = smin(d, hypot(x - 1.7, y - 1.22, z + 0.03) - 0.085, 0.1);

  // the foot: a low dome that thins out to nothing, with an edge that ruffles
  const w = footWidth(x);
  const u = (z - footLine(x)) / w;
  const lift =
    0.022 *
    (0.5 + 0.5 * sin(x * 11 + 2 * sin(x * 3.1) + (z > 0 ? 0 : 1.7))) *
    smoothstep(0.72, 1, abs(u));
  const dome = 0.05 + 0.17 * smoothstep(FOOT.tail, -0.6, x) * smoothstep(1.55, 0.7, x) + 0.03;
  const slope = sqrt((4 * u * u) / (w * w) + 1 / (dome * dome));
  const across = max((u * u + (y - lift) / dome - 1) / slope, (abs(u) - 1) * w, y - lift - dome);
  const beyond = max(x - FOOT.front + 0.05, FOOT.tail + 0.05 - x, 0);
  const foot = beyond > 0 ? hypot(max(across, 0), beyond) + min(across, 0) : across;
  d = smin(d, foot, 0.3);

  // the mantle: flesh that fills the shell mouth and carries the shell
  let mantle = 1e3;
  for (let i = 1; i < MANTLE.length; i++) {
    const a = MANTLE[i - 1];
    const b = MANTLE[i];
    if (a && b) mantle = min(mantle, roundCone(x, y, z, a, b));
  }
  d = smin(d, mantle, 0.12);
  return max(d, -y - 0.03);
}

const ramp = (from: number, to: number, step: number) =>
  Array.from({ length: Math.ceil((to - from) / step) + 1 }, (_, i) => from + i * step);

function buildBody(): Mesh {
  const net = surfaceNets(bodyField, [
    ramp(-3.02, 2.3, 0.043),
    [...ramp(-0.07, 0.24, 0.022), ...ramp(0.28, 1.56, 0.042)],
    ramp(-0.86, 0.86, 0.04),
  ]);
  const mesh: Mesh = { ...emptyMesh(), pos: net.pos, idx: net.idx };
  const e = 0.012;
  const slope = (x: number, y: number, z: number): Vec3 =>
    mul(
      [
        bodyField(x + e, y, z) - bodyField(x - e, y, z),
        bodyField(x, y + e, z) - bodyField(x, y - e, z),
        bodyField(x, y, z + e) - bodyField(x, y, z - e),
      ],
      0.5 / e,
    );
  for (let i = 0; i < net.pos.length; i += 3) {
    let p: Vec3 = [at(net.pos, i), at(net.pos, i + 1), at(net.pos, i + 2)];
    const g = slope(...p);
    const g2 = dot(g, g);
    // one Newton step puts the vertex on the true surface
    if (g2 > 0.1) {
      const move = clamp(bodyField(...p) / g2, -0.03, 0.03);
      p = sub(p, mul(g, move));
      mesh.pos[i] = p[0];
      mesh.pos[i + 1] = p[1];
      mesh.pos[i + 2] = p[2];
    }
    let n = norm(slope(...p));
    if (!(length(n) > 0.5)) n = [0, 1, 0];
    mesh.nor.push(...n);
    // how much flesh light must cross behind this point, read straight from the field
    let thick = 0;
    for (const s of [0.08, 0.18, 0.32]) {
      const q = sub(p, mul(n, s));
      thick += clamp(-bodyField(...q) / s, 0, 1) * s;
    }
    // open space in front of it, with the shell counted as a ball
    let open = 0;
    for (const s of [0.05, 0.13, 0.3]) {
      const q = add(p, mul(n, s));
      const ball = length(sub(q, SHELL_CENTRE)) - 0.98;
      open += clamp(min(bodyField(...q), ball, q[1] + 0.02) / s, 0, 1) / 3;
    }
    const edge = footEdge(p[0], p[2]);
    const skirt = smoothstep(0.55, 0.95, edge) * smoothstep(0.17, 0.05, p[1]);
    mesh.data.push(min(thick / 0.58, 1), open, skirt, 0);
  }
  return mesh;
}

/* ───────── window frame: a brass ring, a short sleeve behind it, and a cross bar */

function buildFrame(): Mesh {
  const mesh = emptyMesh();
  const { c, n, u, v, r } = WINDOW;
  const place = (x: number, y: number, z: number) =>
    add(c, add(mul(u, x), add(mul(v, y), mul(n, z))));
  const turn = (x: number, y: number, z: number) => norm(add(mul(u, x), add(mul(v, y), mul(n, z))));
  const bead = 0.027;
  // (radius, depth, normal out, normal forward), turned around the window's own axis
  const profile: (readonly [number, number, number, number])[] = [
    [r, -0.13, -1, 0],
    [r, 0, -1, 0],
  ];
  for (let i = 0; i <= 14; i++) {
    const a = PI - (i / 14) * PI * 1.15;
    profile.push([r + bead + bead * cos(a), bead * sin(a) * 1.15, cos(a), sin(a)]);
  }
  const seg = 80;
  for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * TAU;
    for (const [rr, z, nr, nz] of profile) {
      mesh.pos.push(...place(cos(a) * rr, sin(a) * rr, z));
      mesh.nor.push(...turn(cos(a) * nr, sin(a) * nr, nz));
      mesh.data.push(0, 0, 0, 0);
    }
  }
  const rows = profile.length;
  for (let i = 0; i < seg; i++)
    for (let j = 0; j < rows - 1; j++) {
      const a = i * rows + j;
      mesh.idx.push(a, a + rows, a + 1, a + rows, a + rows + 1, a + 1);
    }
  // half-round bars catch light along their length
  for (const level of [true, false]) {
    const w = 0.017;
    const sides = 8;
    const base = mesh.pos.length / 3;
    for (const end of [-1, 1])
      for (let i = 0; i <= sides; i++) {
        const a = (i / sides) * PI;
        const s = cos(a) * w;
        const z = -0.03 + sin(a) * w * 1.1;
        const l = end * (r + 0.008);
        mesh.pos.push(...(level ? place(l, s, z) : place(s, l, z)));
        mesh.nor.push(...(level ? turn(0, cos(a), sin(a)) : turn(cos(a), 0, sin(a))));
        mesh.data.push(0, 1, 0, 0);
      }
    for (let i = 0; i < sides; i++) {
      const a = base + i;
      const b = base + sides + 1 + i;
      mesh.idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  return mesh;
}

/** The pane: a flat disc. Everything behind it is traced per pixel. */
export function buildPane(): Mesh {
  const mesh = emptyMesh();
  const { c, n, u, v, r } = WINDOW;
  const seg = 56;
  const depth = add(c, mul(n, -0.045));
  mesh.pos.push(...depth);
  mesh.nor.push(...n);
  mesh.data.push(0, 0, 0, 0);
  for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * TAU;
    const rr = r + 0.004;
    mesh.pos.push(...add(depth, add(mul(u, cos(a) * rr), mul(v, sin(a) * rr))));
    mesh.nor.push(...n);
    mesh.data.push(cos(a), sin(a), 0, 0);
    if (i) mesh.idx.push(0, i, i + 1);
  }
  return mesh;
}

/** Eye stalk: a tube the vertex shader bends along a live curve. */
export function buildStalk(): { pos: number[]; idx: number[] } {
  const pos: number[] = [];
  const idx: number[] = [];
  const nu = 56;
  const nv = 20;
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) pos.push(i / nu, (j / nv) * TAU);
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) {
      const a = i * (nv + 1) + j;
      const b = a + nv + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  return { pos, idx };
}

export const buildSnail = () => ({ body: buildBody(), shell: buildShell(), frame: buildFrame() });
