/** Two platforms with a gap between them, and a runner who never stops. 60 frames per second. */
const SPEED = 0.0068;
const GRAVITY = 0.00067;
const LEAP = -0.021;

/** The frame in which the ground ends, and the one where the next round starts. */
export const EDGE = 52;
export const FINISH = 158;
/** Across, in lane widths. */
export const xAt = (frame: number) => 0.33 + (frame - EDGE) * SPEED;
/** Where the second platform begins. */
export const FAR = 0.67;

export interface Runner {
  frame: number;
  /** Feet below the ground line, in lane heights; negative in the air. */
  y: number;
  speed: number;
  ground: boolean;
  /** Frames since the feet left the ground without a jump. */
  late: number;
  /** Where jump was pressed last, whether or not it counted. */
  pressed: readonly [number, number] | undefined;
  /** The way through the air. */
  trail: (readonly [number, number])[];
}

export const start = (): Runner => ({
  frame: -6,
  y: 0,
  speed: 0,
  ground: true,
  late: 0,
  pressed: undefined,
  trail: [],
});

/** One frame. A jump counts on the ground, or up to `grace` frames after running off it. */
export function tick(r: Runner, jump: boolean, grace: number): void {
  r.frame++;
  const x = xAt(r.frame);
  const solid = r.frame <= EDGE || x >= FAR;
  if (r.ground && !solid) r.ground = false;
  if (!r.ground) r.late++;
  if (jump && r.y < 0.5) r.pressed = [x, r.y];
  if (jump && (r.ground || r.late <= grace)) {
    r.speed = LEAP;
    r.ground = false;
    // A jump uses the grace up, or it would allow a second one in the air.
    r.late = Infinity;
    r.trail = [];
  }
  if (r.ground) return;
  r.speed += GRAVITY;
  const before = r.y;
  r.y += r.speed;
  // Only from above: whoever is already below the edge runs into the wall.
  if (solid && before <= 0 && r.y >= 0) {
    Object.assign(r, { y: 0, speed: 0, ground: true, late: 0 });
    return;
  }
  if (r.frame % 4 === 0) r.trail.push([x, r.y]);
}

/** When the picture presses jump by itself: a moment past the edge. */
export const TOO_LATE = EDGE + 4;

/** A round with that one press, up to `frame`. */
export function runTo(frame: number, grace: number): Runner {
  const r = start();
  while (r.frame < frame) tick(r, r.frame === TOO_LATE, grace);
  return r;
}
