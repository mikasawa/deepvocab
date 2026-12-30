import type { CSSProperties } from 'react';

/** Lengths the stylesheet sizes the word by, so any name fits without measuring it. */
export function nameLengths(name: string): CSSProperties & Record<'--all' | '--longest', number> {
  const words = name.split(/\s+/);
  return { '--all': name.length, '--longest': Math.max(...words.map((word) => word.length)) };
}
