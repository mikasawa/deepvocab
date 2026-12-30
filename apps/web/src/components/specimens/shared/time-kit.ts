import { splitWords } from '@/lib/text';
import type { TimeFrame } from './time-stage';

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

/** A seeded random stream, so the same state always draws the same picture. */
export function stream(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Keeps what never moves as a picture, painted again only when `key`, the size or the
 * screen changes. A software canvas would otherwise repaint all of it every frame.
 */
export function stillLayer() {
  const layer = document.createElement('canvas');
  let painted = '';
  return (
    { c, dpr }: Pick<TimeFrame, 'c' | 'dpr'>,
    key: string,
    w: number,
    h: number,
    paint: (c: CanvasRenderingContext2D) => void,
  ) => {
    const now = [key, w, h, dpr].join(' ');
    const pen = layer.getContext('2d');
    if (pen && now !== painted) {
      painted = now;
      layer.width = Math.ceil(w * dpr);
      layer.height = Math.ceil(h * dpr);
      pen.scale(dpr, dpr);
      paint(pen);
    }
    c.drawImage(layer, 0, 0, layer.width / dpr, layer.height / dpr);
  };
}

/** `#rrggbb` to numbers, for mixing in pixel buffers. */
export function rgb(hex: string): [number, number, number] {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
/** Mixes two `#rrggbb` colours and returns another, so results can be mixed again. */
export function mix(a: string, b: string, t: number) {
  const x = rgb(a);
  const y = rgb(b);
  const n = x.reduce((sum, v, i) => sum * 256 + Math.round(lerp(v, y[i] ?? v, t)), 0);
  return `#${n.toString(16).padStart(6, '0')}`;
}

/** Writes a few words on the canvas, breaking lines to fit. Returns the last baseline. */
export function wrap(
  f: TimeFrame,
  value: string,
  x: number,
  y: number,
  width: number,
  leading: number,
  color: string,
  size = 14,
  weight = 500,
): number {
  // Chinese and Japanese break anywhere; the rest break at spaces.
  const parts = /[\u3040-\u30ff\u4e00-\u9fff]/.test(value) ? Array.from(value) : splitWords(value);
  f.text('', 0, 0, { size, weight });
  let current = '';
  let at = y;
  for (const part of parts) {
    if (current && f.c.measureText((current + part).trimEnd()).width > width) {
      f.text(current.trimEnd(), x, at, { size, weight, color });
      current = '';
      at += leading;
    }
    current += part;
  }
  f.text(current, x, at, { size, weight, color });
  return at;
}
