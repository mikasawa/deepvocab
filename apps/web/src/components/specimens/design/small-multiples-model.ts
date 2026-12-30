/** Made-up monthly sales of twelve shops. Seeded, so everyone sees the same tangle. */
export const MONTHS = 36;
const COUNT = 12;

export interface Shop {
  values: readonly number[];
  /** Relative change from the first quarter to the last one. */
  change: number;
}

type Shape = (t: number) => number;
const bump = (t: number, at: number, width: number) => Math.exp(-(((t - at) / width) ** 2));
const SHAPES: readonly Shape[] = [
  (t) => 34 + 38 * t,
  (t) => 58 + 13 * Math.sin(t * 18.8),
  (t) => 76 - 58 / (1 + Math.exp(-(t - 0.62) * 22)),
  (t) => 45 + 5 * Math.sin(t * 7),
  (t) => 30 + 52 * bump(t, 0.42, 0.075),
  (t) => 70 - 30 * bump(t, 0.5, 0.17),
  (t) => 22 + 60 * t * t,
  (t) => 63 - 24 * t,
];

const steady: Shape = () => 45;
const mean = (list: readonly number[]) => list.reduce((a, b) => a + b, 0) / list.length;

export const SHOPS: readonly Shop[] = Array.from({ length: COUNT }, (_, i) => {
  let seed = 977 + i * 7919;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  random();
  const shape = SHAPES[i % SHAPES.length] ?? steady;
  const lift = i < 8 ? 0 : (random() - 0.5) * 24;
  const shift = i < 8 ? 0 : (random() - 0.5) * 0.3;
  let drift = 0;
  const values = Array.from({ length: MONTHS }, (_month, m) => {
    drift = drift * 0.72 + (random() - 0.5) * 7.5;
    return Math.max(4, Math.min(96, shape(m / (MONTHS - 1) + shift) + lift + drift));
  });
  return { values, change: mean(values.slice(-3)) / mean(values.slice(0, 3)) - 1 };
});

const ALL = SHOPS.flatMap((shop) => shop.values);
const [LOW, TOP] = [Math.min(...ALL), Math.max(...ALL)];
/** Height of a value on the one scale that every chart uses, 0 to 1. */
export const heightOf = (value: number) => (value - LOW) / (TOP - LOW);

/** A shop that lost almost half of its sales is the one to find. */
export const isFalling = (shop: Shop) => shop.change < -0.45;

/** The place of every shop when they stand from the biggest gain to the biggest loss. */
export const PLACES: readonly number[] = SHOPS.map(
  (shop) => SHOPS.filter((other) => other.change > shop.change).length,
);
