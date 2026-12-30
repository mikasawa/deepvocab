/**
 * One night of a robot that mows a football pitch. Both screens of the lab read this
 * model: where the mower is, what it has cut and what the clock says.
 */
export const PITCH = { w: 105, h: 68 };
export const LANES = 15;
export const LANE = PITCH.w / LANES;
/** The half circle between two lanes. */
const TURN = (Math.PI * LANE) / 2;
export const STEP = PITCH.h + TURN;
/** The length of the whole route, in metres. */
export const END = LANES * STEP - TURN;

/** The lane that has company, and where in it. */
const HOG_LANE = 8;
export const HOG = { x: (HOG_LANE + 0.5) * LANE, y: 29 };
/** What stays long when the mower goes round. */
export const PATCH = 3.2;
/** It leaves its lane this far before the hedgehog and is back as far behind it. */
const ASIDE = 9.5;
/** Where the mower sees the hedgehog and stops. */
export const STOP = HOG_LANE * STEP + PITCH.h - HOG.y - 10;
const PAST = HOG_LANE * STEP + PITCH.h - HOG.y + ASIDE;

const START_MINUTE = 22 * 60;
/** Minutes of mowing until the hedgehog, and how long the question went unanswered. */
const UNTIL_STOP = 254;
export const WAIT = 27;
const PER_MINUTE = STOP / UNTIL_STOP;

export type Answer = 'wait' | 'round';

export interface Spot {
  x: number;
  y: number;
  /** Clockwise, in degrees; 0 drives up the pitch. */
  turn: number;
}

/** Where the mower is after so many metres. */
export function spotAt(s: number, answer: Answer): Spot {
  const at = Math.max(0, Math.min(END, s));
  const lane = Math.min(LANES - 1, Math.floor(at / STEP));
  const along = at - lane * STEP;
  const up = lane % 2 === 0;
  if (along > PITCH.h) {
    const a = (along - PITCH.h) / (LANE / 2);
    const out = (LANE / 2) * Math.sin(a);
    return {
      x: (lane + 1) * LANE - (LANE / 2) * Math.cos(a),
      y: up ? -out : PITCH.h + out,
      turn: up ? (a * 180) / Math.PI : 180 - (a * 180) / Math.PI,
    };
  }
  const y = up ? PITCH.h - along : along;
  const x = (lane + 0.5) * LANE;
  const near = (y - HOG.y) / ASIDE;
  if (answer !== 'round' || lane !== HOG_LANE || Math.abs(near) >= 1)
    return { x, y, turn: up ? 0 : 180 };
  // Aside and back, over grass that is cut already.
  const slope = ((3 * Math.PI) / ASIDE) * Math.sin(Math.PI * near);
  return {
    x: x - 3 * (1 + Math.cos(Math.PI * near)),
    y,
    turn: (-Math.atan(slope) * 180) / Math.PI,
  };
}

/** Every lane that has been started: how far it is cut, and which way it was driven. */
export function lanesAt(s: number): { up: boolean; cut: number }[] {
  const lanes = [];
  for (let lane = 0; lane < LANES && lane * STEP < s; lane++)
    lanes.push({ up: lane % 2 === 0, cut: Math.min(PITCH.h, s - lane * STEP) });
  return lanes;
}

/** The share of the pitch that is cut, 0 to 1. */
export function cutAt(s: number, answer: Answer): number {
  const cut = lanesAt(s).reduce((sum, lane) => sum + lane.cut * LANE, 0);
  const patch = answer === 'round' && s > PAST ? Math.PI * PATCH ** 2 : 0;
  return (cut - patch) / (PITCH.w * PITCH.h);
}

/** Minutes since the start; `answered` adds the time it stood and waited. */
export const minutesAt = (s: number, answered: boolean) => s / PER_MINUTE + (answered ? WAIT : 0);

/** The other way round: where the route had got to at that minute. */
export const routeAt = (minutes: number) =>
  minutes <= UNTIL_STOP
    ? minutes * PER_MINUTE
    : Math.max(STOP, Math.min(END, (minutes - WAIT) * PER_MINUTE));

export const STOPPED_AT = UNTIL_STOP;
export const NIGHT = minutesAt(END, true);

export function clock(minutes: number): string {
  const m = Math.round(START_MINUTE + minutes) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

/** Percent left in the battery: driving empties it, standing does not. */
export const batteryAt = (s: number) => Math.round(100 - (72 * s) / END);
