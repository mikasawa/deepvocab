/**
 * A cat turns to look at you, then holds the pose. Every joint is the sum of three
 * things: a landing on the pose, a drift that never quite ends, and small signs of
 * life. With `life` at zero only the landing is left, and it ends at exactly zero.
 */
export const LOOP = 8.6;
/** The cat turns toward you, and later away again. */
export const TURN = 0.7;
export const LEAVE = 7.6;
/** From here until it leaves, the pose is held. */
export const HOLD = 2.1;
/** The middle of a blink during the hold. */
export const BLINK = 4.8;

export interface CatPose {
  /** Head turn: 0 faces you, −1 looks away to the left. */
  yaw: number;
  /** Head roll in radians. */
  roll: number;
  /** Head height and side shift, in cat units (1 = height of a sitting cat). */
  rise: number;
  shift: number;
  lean: number;
  breath: number;
  tail: number;
  earLeft: number;
  earRight: number;
  /** 0 open, 1 shut. */
  lid: number;
  gazeX: number;
  gazeY: number;
}

const AWAY = {
  yaw: -0.92,
  roll: 0.1,
  rise: -0.05,
  shift: -0.05,
  lean: -0.035,
  tail: 0.1,
  ear: 0.18,
};
const POSE = { yaw: 0.08, roll: -0.13, rise: 0.03, shift: 0.02, lean: 0.02, tail: 0.55, ear: 0 };

const ease = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * x * (x * (6 * x - 15) + 10);
};

/** Step response of a damped spring: overshoots once, then settles. */
function land(t: number, response: number, damping: number) {
  if (t <= 0) return 0;
  const omega = (2 * Math.PI) / response;
  const wd = omega * Math.sqrt(1 - damping * damping);
  const fade = Math.exp(-damping * omega * t);
  return 1 - fade * (Math.cos(wd * t) + ((damping * omega) / wd) * Math.sin(wd * t));
}

/** A quick bump at `at` seconds, `long` seconds from start to finish. */
const bump = (t: number, at: number, long: number) =>
  t < at || t > at + long ? 0 : Math.sin((Math.PI * (t - at)) / long) ** 2;

export function catAt(time: number, life: number): CatPose {
  const t = ((time % LOOP) + LOOP) % LOOP;
  const living = Math.min(1, life / 0.3);
  // Past the useful range the drift grows into a sway: the under-water look.
  const sway = Math.max(0, life - 0.42) * 1.75;

  const arrive = (lag: number, response: number) => {
    const still = ease((t - TURN - lag * 0.4) / 0.85);
    const alive = land(t - TURN - lag, response, 0.62);
    const there = still + (alive - still) * living;
    const gone = ease((t - LEAVE - lag * 0.3) / 0.8);
    return there * (1 - gone);
  };
  const go = (
    key: 'yaw' | 'roll' | 'rise' | 'shift' | 'lean' | 'tail' | 'ear',
    lag: number,
    r: number,
  ) => AWAY[key] + (POSE[key] - AWAY[key]) * arrive(lag, r);

  // The settle keeps creeping the way the move was going, ever more slowly.
  const held = Math.max(0, t - TURN - 0.7);
  const fade = 1 - ease((t - LEAVE) / 0.8);
  const creep = life * (1 - Math.exp(-held / 2.4)) * fade;
  const wave = (period: number, phase: number) => Math.sin((2 * Math.PI * time) / period + phase);
  const round = (n: number, phase: number) => wave(LOOP / n, phase);

  return {
    yaw: go('yaw', 0, 0.62) + creep * 0.06 + sway * 0.42 * round(3, 0.4),
    roll:
      go('roll', 0.05, 0.7) -
      creep * 0.07 +
      life * 0.012 * round(4, 1) +
      sway * 0.34 * round(2, 1.1),
    rise: go('rise', 0.02, 0.6) + life * 0.012 * round(3, 0) + sway * 0.1 * round(3, 2),
    shift: go('shift', 0.03, 0.66) + creep * 0.02 + sway * 0.22 * round(2, 0),
    lean: go('lean', 0.08, 0.8) + creep * 0.012 + sway * 0.16 * round(2, 0.5),
    breath: living * 0.5 * (1 + round(3, 0)) * (0.6 + life),
    tail: go('tail', 0.12, 1.1) + life * 0.28 * round(3, 2) + sway * 0.9 * round(2, 1.7),
    earLeft: go('ear', 0.1, 0.4) + living * 0.55 * bump(t, 3.35, 0.24),
    earRight: go('ear', 0.14, 0.4) + living * (0.4 * bump(t, 5.6, 0.2) + 0.3 * bump(t, 5.84, 0.18)),
    lid:
      living *
      Math.max(
        bump(t, 0.72, 0.3),
        bump(t, 2.75, 0.2),
        bump(t, BLINK - 0.1, 0.2),
        bump(t, 7.55, 0.3),
      ),
    gazeX: living * 0.3 * (ease((t - 3.9) / 0.07) - ease((t - 4.75) / 0.07)),
    gazeY: living * -0.2 * (ease((t - 5.9) / 0.07) - ease((t - 6.6) / 0.07)),
  };
}
