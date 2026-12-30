/**
 * The camera, and how one picture is cut to fit any screen.
 *
 * The eye never moves for the sake of a layout. A wide screen and a phone see two
 * crops of the same image plane, which is why a stored picture of that plane can
 * stand in for the live one, to the pixel, before the shaders are ready.
 */
import {
  add,
  clamp,
  cross,
  dot,
  mul,
  multiply,
  norm,
  shiftedPerspective,
  sub,
  viewMatrix,
  type Mat4,
  type Vec3,
} from './maths';

export interface View {
  /** Radians around the snail; 0 looks along -z. */
  az: number;
  /** Radians above the street. */
  el: number;
}

export const HOME_VIEW: Readonly<View> = { az: 0.13, el: 0.085 };
export const VIEW_LIMITS = { az: [-0.85, 0.85], el: [0.025, 0.62] } as const;
export const limitView = ({ az, el }: View): View => ({
  az: clamp(az, ...VIEW_LIMITS.az),
  el: clamp(el, ...VIEW_LIMITS.el),
});

const TARGET: Vec3 = [0, 0.84, 0.1];
export const DISTANCE = 10;

/** A rectangle on the image plane at distance 1: centre and half size. */
export interface Frame {
  cx: number;
  cy: number;
  halfW: number;
  halfH: number;
}

/**
 * The crop for a picture of this shape. `home.css` does the same sum for stored
 * pictures (`.stage img`), so a change here is a change there.
 */
export function frameFor(aspect: number): Frame {
  const halfH = Math.max(0.181, 0.3 / aspect);
  const cx = clamp((0.146 * aspect - 0.2272) * 2 * halfH, -0.026, 0.034);
  return { cx, cy: -0.009, halfW: halfH * aspect, halfH };
}

/** A closer crop of `whole` around a point of it (0..1 from the left and from the top). `amount` runs 0..1. */
export function leanInto(
  whole: Frame,
  [x, y]: readonly [number, number],
  zoom: number,
  amount: number,
): Frame {
  const now = zoom ** amount;
  // the centre moves in step with the crop, so the point drifts to the middle without a swerve
  const way = (1 - 1 / now) / (1 - 1 / zoom);
  return {
    cx: whole.cx + (x * 2 - 1) * whole.halfW * way,
    cy: whole.cy + (1 - y * 2) * whole.halfH * way,
    halfW: whole.halfW / now,
    halfH: whole.halfH / now,
  };
}

/** Wider pictures than this would show more street than the stored pictures cover. */
export const WIDEST = 2.7;
/** The part of the image plane that stored pictures cover. Every layout crops inside it. */
export const STILL_FRAME: Readonly<Frame> = { cx: 0.004, cy: 0, halfW: 0.52, halfH: 0.32 };

export interface Camera {
  eye: Vec3;
  /** Centre of the picture, and its half width and half height as vectors. */
  forward: Vec3;
  right: Vec3;
  up: Vec3;
  matrix: Mat4;
  /** The same without sub-pixel jitter. */
  steady: Mat4;
}

export function cameraFor(view: View, frame: Frame, jitter: readonly [number, number]): Camera {
  const ce = Math.cos(view.el);
  const eye = add(TARGET, [
    DISTANCE * ce * Math.sin(view.az),
    DISTANCE * Math.sin(view.el),
    DISTANCE * ce * Math.cos(view.az),
  ]);
  const f = norm(sub(TARGET, eye));
  const r = norm(cross(f, [0, 1, 0]));
  const u = cross(r, f);
  const look = viewMatrix(eye, r, u, f);
  const lens = (jx: number, jy: number) =>
    shiftedPerspective(frame.halfW, frame.halfH, frame.cx + jx, frame.cy + jy, 0.6, 2400);
  return {
    eye,
    forward: add(f, add(mul(r, frame.cx), mul(u, frame.cy))),
    right: mul(r, frame.halfW),
    up: mul(u, frame.halfH),
    matrix: multiply(lens(jitter[0] * frame.halfW, jitter[1] * frame.halfH), look),
    steady: multiply(lens(0, 0), look),
  };
}

/** Where a point lands in the picture: 0..1 from the left and from the top. */
export function project(p: Vec3, camera: Camera): [x: number, y: number] {
  const d = sub(p, camera.eye);
  const m = camera.steady;
  const [x, y, z] = p;
  const row = (i: number) =>
    (m[i] ?? 0) * x + (m[4 + i] ?? 0) * y + (m[8 + i] ?? 0) * z + (m[12 + i] ?? 0);
  const w = row(3) || dot(d, camera.forward);
  return [0.5 + (0.5 * row(0)) / w, 0.5 - (0.5 * row(1)) / w];
}

/** The direction through a point of the picture (0..1 from the left and from the top). */
export const rayThrough = (x: number, y: number, camera: Camera): Vec3 =>
  norm(add(camera.forward, add(mul(camera.right, x * 2 - 1), mul(camera.up, 1 - y * 2))));
