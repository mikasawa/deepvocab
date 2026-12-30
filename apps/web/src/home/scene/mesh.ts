/** A growing triangle mesh, and the two ways this scene makes one: from a grid and from a field. */
import { at, cross, norm, sub, type Vec3 } from './maths';

export interface Mesh {
  pos: number[];
  nor: number[];
  /** Four free numbers per vertex. Each material reads them its own way. */
  data: number[];
  idx: number[];
}

export const emptyMesh = (): Mesh => ({ pos: [], nor: [], data: [], idx: [] });
export const point = (list: ArrayLike<number>, i: number): Vec3 => [
  at(list, i * 3),
  at(list, i * 3 + 1),
  at(list, i * 3 + 2),
];

/**
 * A sheet of `nu` by `nv` quads over the unit square. Normals are measured on the
 * surface itself, so they stay right however the surface is bent.
 */
export function sheet(
  nu: number,
  nv: number,
  surface: (u: number, v: number) => Vec3,
  data: (u: number, v: number, p: Vec3) => readonly [number, number, number, number],
  options: { flip?: boolean; eu?: number; ev?: number } = {},
): Mesh {
  const mesh = emptyMesh();
  const { flip = false, eu = 0.15 / nu, ev = 0.15 / nv } = options;
  for (let i = 0; i <= nu; i++)
    for (let j = 0; j <= nv; j++) {
      const u = i / nu;
      const v = j / nv;
      const p = surface(u, v);
      const du = sub(surface(u + eu, v), surface(u - eu, v));
      const dv = sub(surface(u, v + ev), surface(u, v - ev));
      const n = norm(flip ? cross(du, dv) : cross(dv, du));
      mesh.pos.push(...p);
      mesh.nor.push(...n);
      mesh.data.push(...data(u, v, p));
    }
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) {
      const a = i * (nv + 1) + j;
      const b = a + nv + 1;
      mesh.idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  return mesh;
}

const EDGES: readonly (readonly [number, number])[] = [
  [0, 1],
  [2, 3],
  [4, 5],
  [6, 7],
  [0, 2],
  [1, 3],
  [4, 6],
  [5, 7],
  [0, 4],
  [1, 5],
  [2, 6],
  [3, 7],
];

/** Position between two grid lines of an axis. */
const lerp = (axis: readonly number[], i: number, t: number) =>
  at(axis, i) + (at(axis, i + 1) - at(axis, i)) * t;

/**
 * Surface nets: one vertex in every cell the surface passes through. The three
 * axes take their own grid lines, so thin parts can have finer cells.
 */
export function surfaceNets(
  field: (x: number, y: number, z: number) => number,
  [xs, ys, zs]: readonly [readonly number[], readonly number[], readonly number[]],
): Pick<Mesh, 'pos' | 'idx'> {
  const nx = xs.length;
  const ny = ys.length;
  const nz = zs.length;
  const val = new Float32Array(nx * ny * nz);
  for (let k = 0, q = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++, q++) val[q] = field(at(xs, i), at(ys, j), at(zs, k));
  const cell = new Int32Array(nx * ny * nz).fill(-1);
  const pos: number[] = [];
  const idx: number[] = [];
  const corner = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1];
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        const o = i + nx * (j + ny * k);
        let mask = 0;
        for (let c = 0; c < 8; c++) if (at(val, o + at(corner, c)) < 0) mask |= 1 << c;
        if (mask === 0 || mask === 255) continue;
        let sx = 0;
        let sy = 0;
        let sz = 0;
        let count = 0;
        for (const [a, b] of EDGES) {
          if (((mask >> a) & 1) === ((mask >> b) & 1)) continue;
          const va = at(val, o + at(corner, a));
          const t = va / (va - at(val, o + at(corner, b)));
          sx += (a & 1) + t * ((b & 1) - (a & 1));
          sy += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1));
          sz += ((a >> 2) & 1) + t * (((b >> 2) & 1) - ((a >> 2) & 1));
          count++;
        }
        cell[o] = pos.length / 3;
        pos.push(lerp(xs, i, sx / count), lerp(ys, j, sy / count), lerp(zs, k, sz / count));
      }
  const step = [1, nx, nx * ny];
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const o = i + nx * (j + ny * k);
        const inside = at(val, o) < 0;
        for (let axis = 0; axis < 3; axis++) {
          if (inside === at(val, o + at(step, axis)) < 0) continue;
          const u = at(step, (axis + 1) % 3);
          const v = at(step, (axis + 2) % 3);
          const a = at(cell, o);
          const b = at(cell, o - u);
          const c = at(cell, o - u - v);
          const d = at(cell, o - v);
          if (a < 0 || b < 0 || c < 0 || d < 0) continue;
          if (inside) idx.push(a, b, c, a, c, d);
          else idx.push(a, c, b, a, d, c);
        }
      }
  return { pos, idx };
}
