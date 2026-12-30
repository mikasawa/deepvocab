/** Who stands on which floor in the MECE lab. Pure, so tests can check it. */
export const MAX_AGE = 84;
/** Child ends here and Senior begins there; only the floor between them moves. */
export const CHILD_END = 18;
export const SENIOR_START = 67;
const WIDTH = SENIOR_START - CHILD_END;

/** Where the middle floor starts: as found, and with every age in exactly one group. */
export const BROKEN = 11;
export const FLUSH = CHILD_END;

/** The brackets as half-open intervals [from, to). */
export const spans = (start: number): readonly (readonly [number, number])[] => [
  [0, CHILD_END],
  [start, start + WIDTH],
  [SENIOR_START, MAX_AGE],
];

export function groupsOf(age: number, start: number): number[] {
  const at = age + 0.5;
  return spans(start).flatMap(([from, to], i) => (at >= from && at < to ? [i] : []));
}

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));

/** Moves the middle floor; close to the right place it snaps in. */
export function moveFloor(start: number, snap = 1.1): number {
  return Math.abs(start - FLUSH) < snap ? FLUSH : clamp(start, 3, MAX_AGE - 3 - WIDTH);
}

/** Visitors by age. On a phone every second one stays at home. */
export const VISITORS: readonly number[] = [
  4, 7, 9, 12, 14, 15, 20, 26, 31, 37, 43, 50, 57, 62, 64, 65, 68, 73, 79,
];
export const FEW: readonly number[] = [4, 9, 12, 15, 20, 37, 57, 62, 65, 68, 73, 79];

/**
 * A line of people with equal room for each, instead of an axis of years. Returns the
 * place (0 to 1) of an age and the age at a place, straight between two neighbours.
 */
export function queue(ages: readonly number[]) {
  const edges = [
    0,
    ...ages.slice(1).map((age, i) => ((ages[i] ?? 0) + age + 1) / 2),
    MAX_AGE,
  ] as const;
  const n = ages.length;
  return {
    placeOf(age: number): number {
      const i = clamp(edges.findIndex((edge) => edge >= age) - 1, 0, n - 1);
      const [from, to] = [edges[i] ?? 0, edges[i + 1] ?? MAX_AGE];
      return (i + (age - from) / (to - from)) / n;
    },
    ageAt(place: number): number {
      const at = clamp(place, 0, 1) * n;
      const i = Math.min(n - 1, Math.floor(at));
      const [from, to] = [edges[i] ?? 0, edges[i + 1] ?? MAX_AGE];
      return from + (to - from) * (at - i);
    },
  };
}

/** Average height by age in cm, linear between the points. */
const GROWTH: readonly (readonly [number, number])[] = [
  [0, 52],
  [2, 87],
  [6, 116],
  [10, 139],
  [14, 162],
  [18, 173],
  [60, 171],
  [84, 163],
];
export function heightCm(age: number): number {
  for (let i = 1; i < GROWTH.length; i++) {
    const [a0, h0] = GROWTH[i - 1] ?? [0, 52];
    const [a1, h1] = GROWTH[i] ?? [84, 163];
    if (age <= a1) return h0 + ((h1 - h0) * (age - a0)) / (a1 - a0);
  }
  return 163;
}
