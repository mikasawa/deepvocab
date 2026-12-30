import type { EyeTrial } from '@deepvocab/core/data/eye-trials';

/** A trial's parameter with its unit, in the reader's number format. */
export function formatValue(trial: EyeTrial, value: number, bcp47: string): string {
  const { unit, decimals } = trial;
  const write = (n: number, options: Intl.NumberFormatOptions = {}) =>
    // Adding zero turns the -0 of a slider at rest into 0.
    (n + 0).toLocaleString(bcp47, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      ...options,
    });
  // Lengths and percent are spelled differently across languages; pixels are not.
  if (unit === 'mm') return write(value, { style: 'unit', unit: 'millimeter' });
  if (unit === 'cm') return write(value, { style: 'unit', unit: 'centimeter' });
  if (unit === '%') return write(value / 100, { style: 'percent' });
  if (unit === '') return write(value);
  if (unit === 'Lc') return `Lc ${write(value)}`;
  return unit === 'x' ? `${write(value)}×` : `${write(value)} ${unit}`;
}
