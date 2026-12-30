/**
 * The result card: an eye chart with one letter per round. Missed letters are
 * out of focus, and the blur is a real one: every copy of a letter is spread
 * evenly over a disc, the way a lens that is not in focus spreads each point.
 */
import { EYE_CHART } from '@deepvocab/core/lib/eye-test';
import { splitWords } from '@/lib/text';
import { createCanvas } from './scene-renderer';

export const CARD = { width: 1080, height: 1350 } as const;

export interface CardContent {
  hits: readonly boolean[];
  score: string;
  outOf: string;
  line: string;
  address: string;
  dark: boolean;
}

const FONT = 'Manrope, ui-sans-serif, system-ui, sans-serif';
const MARGIN = 88;
/** Type size and baseline per row of the chart. */
const ROWS = [
  { size: 392, baseline: 372 },
  { size: 238, baseline: 598 },
  { size: 154, baseline: 764 },
  { size: 102, baseline: 890 },
] as const;
const TRACKING = 0.2;
const BLUR = 0.1;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

const PALETTE = {
  light: { paper: '#f3f3f0', ink: '#0d0e10', soft: '#60636b' },
  dark: { paper: '#0c0d0e', ink: '#f2f2ee', soft: '#8d9098' },
} as const;

function tint(pen: CanvasRenderingContext2D, color: string) {
  pen.globalCompositeOperation = 'source-in';
  pen.globalAlpha = 1;
  pen.fillStyle = color;
  pen.fillRect(0, 0, pen.canvas.width, pen.canvas.height);
}

/**
 * Lays translucent prints of a letter over a disc. The alpha of one print is a
 * whole number of 255ths, so together they add up to exactly opaque. They are
 * white until the ink goes on last: a dark colour would not survive the rounding.
 */
function defocus(
  source: HTMLCanvasElement,
  radius: number,
  count: 85 | 255,
  ink: string,
): HTMLCanvasElement {
  const layer = createCanvas(source.width, source.height);
  const pen = layer.getContext('2d');
  if (!pen) return source;
  pen.globalCompositeOperation = 'lighter';
  pen.globalAlpha = 1 / count;
  for (let i = 0; i < count; i++) {
    const r = radius * Math.sqrt((i + 0.5) / count);
    pen.drawImage(source, r * Math.cos(i * GOLDEN_ANGLE), r * Math.sin(i * GOLDEN_ANGLE));
  }
  tint(pen, ink);
  return layer;
}

/** Room around a letter for its blur, and the height of its baseline, in units of type size. */
const PAD = 0.4;
const CAP = 0.75;
const prints = new Map<string, HTMLCanvasElement>();

function cached(key: string, draw: () => HTMLCanvasElement): HTMLCanvasElement {
  const known = prints.get(key);
  if (known) return known;
  const layer = draw();
  // A fallback face must not stay in the cache once Manrope has loaded.
  if (document.fonts.check('800 100px Manrope')) {
    if (prints.size >= 80) prints.clear();
    prints.set(key, layer);
  }
  return layer;
}

function sharpLetter(letter: string, size: number, ink: string): HTMLCanvasElement {
  return cached(`${letter} ${size} ${ink}`, () => {
    const layer = createCanvas(size * (1 + PAD * 2), size * (CAP + PAD * 2));
    const pen = layer.getContext('2d');
    if (!pen) return layer;
    pen.font = `800 ${size}px ${FONT}`;
    pen.textAlign = 'center';
    pen.fillStyle = ink;
    pen.fillText(letter, layer.width / 2, size * (CAP + PAD));
    return layer;
  });
}

/** Cached disc-blurred letter at a fixed relative radius (`start` 0.17 or `BLUR`). */
function blurredLetter(letter: string, size: number, ratio: number, ink: string, moving: boolean) {
  const detail = moving ? 0.5 : 1;
  return cached(`${letter} ${size} ${ink} blur ${ratio} ${detail}`, () =>
    defocus(
      sharpLetter(letter, size * detail, '#fff'),
      size * ratio * detail,
      moving ? 85 : 255,
      ink,
    ),
  );
}

/** Breaks at spaces, or between characters for scripts that do not use them. */
function wrap(pen: CanvasRenderingContext2D, text: string, width: number): string[] {
  const parts = text.includes(' ') ? splitWords(text) : Array.from(text);
  const lines: string[] = [];
  let line = '';
  for (const part of parts) {
    if (line && pen.measureText((line + part).trimEnd()).width > width) {
      lines.push(line.trimEnd());
      line = part;
    } else line += part;
  }
  return [...lines, line.trimEnd()];
}

/** The same number of lines, but as even as they get: no single word on the last one. */
function balance(pen: CanvasRenderingContext2D, text: string, width: number): string[] {
  let lines = wrap(pen, text, width);
  const count = lines.length;
  for (let w = width - 12; w > width * 0.45; w -= 12) {
    const tighter = wrap(pen, text, w);
    if (tighter.length > count) break;
    lines = tighter;
  }
  return lines;
}

/** `focus` runs from 0, everything blurred, to 1, where only the misses still are. */
export function drawCard(pen: CanvasRenderingContext2D, content: CardContent, focus = 1) {
  const { paper, ink, soft } = PALETTE[content.dark ? 'dark' : 'light'];
  pen.globalCompositeOperation = 'source-over';
  pen.fillStyle = paper;
  pen.fillRect(0, 0, CARD.width, CARD.height);

  let i = 0;
  EYE_CHART.forEach((letters, r) => {
    const row = ROWS[r];
    if (!row) return;
    const { size, baseline } = row;
    pen.font = `800 ${size}px ${FONT}`;
    const widths = letters.map((letter) => pen.measureText(letter).width);
    const gap = size * TRACKING;
    let x = (CARD.width - widths.reduce((n, w) => n + w + gap, -gap)) / 2;
    letters.forEach((letter, l) => {
      const width = widths[l] ?? 0;
      const hit = Boolean(content.hits[i++]);
      // Later letters settle later, so the chart is read from top to bottom.
      const settled = Math.min(1, Math.max(0, focus * 2.2 - i * 0.12));
      const w = size * (1 + PAD * 2);
      const h = size * (CAP + PAD * 2);
      const dx = x + width / 2 - w / 2;
      const dy = baseline - size * (CAP + PAD);
      const moving = focus < 1;
      if (!moving || settled >= 1) {
        const layer = hit
          ? sharpLetter(letter, size, ink)
          : blurredLetter(letter, size, BLUR, ink, moving);
        pen.drawImage(layer, dx, dy, w, h);
      } else {
        const mix = 1 - (1 - settled) ** 3;
        const from = blurredLetter(letter, size, 0.17, ink, true);
        const to = hit
          ? sharpLetter(letter, size, ink)
          : blurredLetter(letter, size, BLUR, ink, true);
        if (mix < 0.995) {
          pen.globalAlpha = 1 - mix;
          pen.drawImage(from, dx, dy, w, h);
        }
        if (mix > 0.005) {
          pen.globalAlpha = mix;
          pen.drawImage(to, dx, dy, w, h);
        }
        pen.globalAlpha = 1;
      }
      x += width + gap;
    });
  });

  pen.textAlign = 'left';
  pen.fillStyle = ink;
  pen.font = `800 168px ${FONT}`;
  const bottom = CARD.height - MARGIN;
  pen.fillText(content.score, MARGIN - 8, bottom);
  const scoreWidth = pen.measureText(content.score).width;
  pen.fillStyle = soft;
  pen.font = `600 60px ${FONT}`;
  pen.fillText(content.outOf, MARGIN + scoreWidth + 6, bottom);
  const outWidth = pen.measureText(content.outOf).width;

  const left = Math.max(470, MARGIN + scoreWidth + outWidth + 56);
  pen.fillStyle = ink;
  pen.font = `700 41px ${FONT}`;
  const lines = balance(pen, content.line, CARD.width - MARGIN - left);
  lines.forEach((line, n) => {
    pen.fillText(line, left, bottom - 58 - (lines.length - 1 - n) * 52);
  });
  pen.fillStyle = soft;
  pen.font = `500 28px "IBM Plex Mono", ui-monospace, monospace`;
  pen.fillText(content.address, left, bottom - 2);
}

export async function cardImage(content: CardContent): Promise<Blob | undefined> {
  const canvas = createCanvas(CARD.width, CARD.height);
  const pen = canvas.getContext('2d');
  if (!pen) return undefined;
  drawCard(pen, content);
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob ?? undefined), 'image/png'));
}
