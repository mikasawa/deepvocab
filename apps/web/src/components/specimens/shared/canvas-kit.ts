import { useLayoutEffect, useState } from 'react';
import type { SpecimenPalette } from '@/components/specimens/types';

// Drawing coordinates are CSS pixels.
export type Pen = CanvasRenderingContext2D;
export interface Frame {
  c: Pen;
  w: number;
  h: number;
  p: SpecimenPalette;
  dt: number;
}
export const clamp = (x: number, min = 0, max = 1) => Math.min(max, Math.max(min, x));
export function line(c: Pen, color: string, x: number, y: number, u: number, v: number, width = 1) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(u, v);
  c.stroke();
}
export function dot(c: Pen, color: string, x: number, y: number, r = 3) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}
export function label(
  c: Pen,
  color: string,
  text: string,
  x: number,
  y: number,
  align: CanvasTextAlign = 'left',
  size = 11,
) {
  c.fillStyle = color;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.font = `500 ${size}px Manrope, system-ui, sans-serif`;
  c.fillText(text, x, y);
}

const reducedMotion = '(prefers-reduced-motion: reduce)';

export function useReduced() {
  const [reduced, set] = useState(
    () =>
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia(reducedMotion).matches,
  );
  useLayoutEffect(() => {
    const query = window.matchMedia?.(reducedMotion);
    if (!query) return undefined;
    const update = () => set(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}
