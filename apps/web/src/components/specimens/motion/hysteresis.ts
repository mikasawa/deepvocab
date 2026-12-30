import { stream } from '../shared/time-kit';

/**
 * Street lamps that watch the daylight. Every lamp has a cell of its own, and the light a
 * cell sees always trembles a little. Half daylight, 0.5, is where a lamp should change.
 */
export const LAMPS = 6;
/** Readings per second. At this pace no lamp can flash more than three times in a second. */
const RATE = 5;
/** Seconds for one day. */
export const DAY = 30;

/** Daylight from 0 to 1. It starts at first light and lingers around both of its turns. */
export function daylight(time: number): number {
  const around = ((time % DAY) / DAY) * 2 * Math.PI - 0.32;
  const sun = Math.sin(around);
  return 0.5 + 0.42 * Math.sign(sun) * Math.abs(sun) ** 3;
}

export interface Lamp {
  /** One threshold: on below it, off above it. */
  single: boolean;
  /** Two thresholds: on below the lower one, off above the upper one, no change between. */
  double: boolean;
}

/** All lamps of the street, after a night. `next` takes the light and gives each a reading. */
export function street(seed = 11) {
  const random = stream(seed);
  const normal = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
  const lamps = Array.from({ length: LAMPS }, (): Lamp => ({ single: true, double: true }));
  return {
    lamps,
    pause: 1 / RATE,
    next(light: number, gap: number) {
      for (const lamp of lamps) {
        const seen = light + 0.055 * normal();
        lamp.single = seen < 0.5;
        if (seen < 0.5 - gap / 2) lamp.double = true;
        else if (seen > 0.5 + gap / 2) lamp.double = false;
      }
    },
  };
}
