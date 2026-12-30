/** Simulated readings: four rows of instruments, eight in a row. */
export const COLUMNS = 8;
const ROWS = 4;

/** Position inside the normal range: 0 is the lower limit, 1 the upper one. */
export type Panel = Float64Array;

export const newPanel = (): Panel =>
  Float64Array.from({ length: COLUMNS * ROWS }, (_, i) => 0.4 + ((i * 37) % 21) / 100);

/**
 * One tick of a mean-reverting random walk. A healthy reading is pulled to the
 * middle of its range, the failing one to a point outside it.
 */
export function stepPanel(
  panel: Panel,
  failing: { index: number; to: number } | null,
  dt: number,
  random: () => number,
) {
  for (const [i, value] of panel.entries()) {
    const bad = failing?.index === i;
    const noise = (random() + random() + random() - 1.5) * 0.42 * Math.sqrt(dt);
    panel[i] = value + ((bad ? failing.to : 0.5) - value) * (bad ? 7 : 2.2) * dt + noise;
  }
}

export const isOut = (value: number) => value < 0 || value > 1;
