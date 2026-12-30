import { lerp } from '../shared/time-kit';

/**
 * Two arms of a jointed figure, thrown up and let down. Joints chase their key poses
 * through damped springs, so both arms are equally smooth. The only things that differ
 * are when the second arm starts and what shape it takes.
 */
export const FPS = 24;
/** Physics steps per drawn frame. */
export const SUB = 8;
/** The gesture repeats after this many frames; the arms leave at `THROW`. */
export const LOOP = 88;
export const THROW = 18;
export const MAX_DELAY = 10;

/** Upper arm from hanging, outward positive; elbow and wrist bend, in radians. */
type Pose = readonly [number, number, number];
const REST: Pose = [0.2, 0.22, 0.1];
const DIP: Pose = [-0.02, 0.95, 0.45];
const UP: Pose = [2.5, 0.2, -0.2];
/** Where the second arm goes when it may finish in a shape of its own. */
const UP_OTHER: Pose = [2.14, 0.6, 0.12];

/** Response in seconds, damping, and how many frames the joint trails the shoulder. */
const JOINTS = [
  [0.42, 0.72, 0],
  [0.4, 0.62, 1.5],
  [0.36, 0.5, 2.5],
] as const;
const MEMORY = (MAX_DELAY + 3) * SUB;

export interface Arms {
  /** What was asked for lately, newest first: −1 wind up, 0 hang, 1 all the way up. */
  asked: number[];
  /** The leading arm and the other one: angle and speed of each joint. */
  joints: [number, number][][];
}

export const armsAtRest = (): Arms => ({
  asked: Array.from({ length: MEMORY }, () => 0),
  joints: [0, 1].map(() => REST.map((angle) => [angle, 0])),
});

/** The gesture as it plays by itself. */
export function askedAt(frame: number): number {
  const at = frame % LOOP;
  if (at < THROW - 7 || at >= 64) return 0;
  return at < THROW ? -1 : 1;
}

/** One step of 1 / (FPS × SUB) seconds. `delay` is in frames. */
export function stepArms(arms: Arms, asked: number, delay: number): void {
  arms.asked.unshift(asked);
  arms.asked.length = MEMORY;
  const dt = 1 / FPS / SUB;
  arms.joints.forEach((arm, second) => {
    const up = second && delay ? UP_OTHER : UP;
    arm.forEach((joint, i) => {
      const [response, damping, lag] = JOINTS[i] ?? JOINTS[0];
      const wish = arms.asked[Math.round((lag + (second ? delay : 0)) * SUB)] ?? 0;
      const goal = lerp(REST[i] ?? 0, (wish < 0 ? DIP : up)[i] ?? 0, Math.abs(wish));
      const omega = (2 * Math.PI) / response;
      joint[1] += (omega * omega * (goal - joint[0]) - 2 * damping * omega * joint[1]) * dt;
      joint[0] += joint[1] * dt;
    });
  });
}

const BONES = [0.44, 0.4, 0.13] as const;

export interface ArmPose {
  elbow: readonly [number, number];
  wrist: readonly [number, number];
  tip: readonly [number, number];
  angle: number;
}

/** Forward kinematics from the shoulder; x points away from the body, y down. */
export function armPose(arm: readonly (readonly [number, number])[] = []): ArmPose {
  const [a = 0, bend = 0, turn = 0] = arm.map(([angle]) => angle);
  const b = a + bend;
  const d = b + turn;
  const elbow = [Math.sin(a) * BONES[0], Math.cos(a) * BONES[0]] as const;
  const wrist = [elbow[0] + Math.sin(b) * BONES[1], elbow[1] + Math.cos(b) * BONES[1]] as const;
  const tip = [wrist[0] + Math.sin(d) * BONES[2], wrist[1] + Math.cos(d) * BONES[2]] as const;
  return { elbow, wrist, tip, angle: a };
}
