/** Small vector and matrix kit. Matrices are column-major, ready for WebGL. */
export type Vec3 = readonly [number, number, number];
export type Mat4 = Float32Array<ArrayBuffer>;

export const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const length = (a: Vec3): number => Math.hypot(a[0], a[1], a[2]);
export const norm = (a: Vec3): Vec3 => mul(a, 1 / (length(a) || 1));
export const mix3 = (a: Vec3, b: Vec3, t: number): Vec3 => add(mul(a, 1 - t), mul(b, t));

export const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));
export const smoothstep = (a: number, b: number, x: number): number => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
/** Smooth minimum: joins two distance fields with a fillet of width `k`. */
export const smin = (a: number, b: number, k: number): number => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
/** Reads a numeric array without the `undefined` that index access carries in strict mode. */
export const at = (list: ArrayLike<number>, i: number): number => list[i] ?? 0;

export function multiply(a: ArrayLike<number>, b: ArrayLike<number>): Mat4 {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++) {
      let sum = 0;
      for (let k = 0; k < 4; k++) sum += at(a, k * 4 + r) * at(b, c * 4 + k);
      out[c * 4 + r] = sum;
    }
  return out;
}

export function viewMatrix(eye: Vec3, right: Vec3, up: Vec3, forward: Vec3): Mat4 {
  return new Float32Array([
    right[0],
    up[0],
    -forward[0],
    0,
    right[1],
    up[1],
    -forward[1],
    0,
    right[2],
    up[2],
    -forward[2],
    0,
    -dot(right, eye),
    -dot(up, eye),
    dot(forward, eye),
    1,
  ]);
}

/** Perspective through a shifted window: `cx`, `cy` move the frame without turning the camera. */
export function shiftedPerspective(
  tanX: number,
  tanY: number,
  cx: number,
  cy: number,
  near: number,
  far: number,
): Mat4 {
  return new Float32Array([
    1 / tanX,
    0,
    0,
    0,
    0,
    1 / tanY,
    0,
    0,
    cx / tanX,
    cy / tanY,
    (far + near) / (near - far),
    -1,
    0,
    0,
    (2 * far * near) / (near - far),
    0,
  ]);
}

export function orthographic(w: number, h: number, near: number, far: number): Mat4 {
  return new Float32Array([
    1 / w,
    0,
    0,
    0,
    0,
    1 / h,
    0,
    0,
    0,
    0,
    -2 / (far - near),
    0,
    0,
    0,
    -(far + near) / (far - near),
    1,
  ]);
}

/** Low-discrepancy sequence for sub-pixel jitter. */
export function halton(index: number, base: number): number {
  let f = 1;
  let r = 0;
  for (let i = index; i > 0; i = Math.floor(i / base)) {
    f /= base;
    r += f * (i % base);
  }
  return r;
}

/** Colour of a black body in linear sRGB at luminance 1 (Kim et al., fit of the Planckian locus). */
export function kelvin(temperature: number): Vec3 {
  const t = 1000 / temperature;
  const x =
    temperature < 4000
      ? ((-0.2661239 * t - 0.234358) * t + 0.8776956) * t + 0.17991
      : ((-3.0258469 * t + 2.1070379) * t + 0.2226347) * t + 0.24039;
  const y =
    temperature < 2222
      ? ((-1.1063814 * x - 1.3481102) * x + 2.18555832) * x - 0.20219683
      : temperature < 4000
        ? ((-0.9549476 * x - 1.37418593) * x + 2.09137015) * x - 0.16748867
        : ((3.081758 * x - 5.8733867) * x + 3.75112997) * x - 0.37001483;
  const X = x / y;
  const Z = (1 - x - y) / y;
  return [
    Math.max(3.2406 * X - 1.5372 - 0.4986 * Z, 0.02),
    Math.max(-0.9689 * X + 1.8758 + 0.0415 * Z, 0.02),
    Math.max(0.0557 * X - 0.204 + 1.057 * Z, 0.02),
  ];
}
