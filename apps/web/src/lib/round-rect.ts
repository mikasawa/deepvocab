/**
 * `roundRect` for canvases that lack it: Safari before 16, Firefox before 112.
 * Half of the labs draw with it, and a missing method stops the whole drawing.
 */
type Radii = number | readonly number[];

export function roundRectPath(
  c: Pick<CanvasRenderingContext2D, 'moveTo' | 'lineTo' | 'arcTo' | 'closePath'>,
  x: number,
  y: number,
  w: number,
  h: number,
  radii: Radii = 0,
): void {
  const list = typeof radii === 'number' ? [radii] : radii;
  // CSS order: one value for all, or top-left, top-right, bottom-right, bottom-left.
  const [a = 0, b = a, d = a, e = b] = list;
  // Corners that would overlap shrink together, as in CSS.
  const wide = Math.abs(w);
  const tall = Math.abs(h);
  const fit = Math.min(
    1,
    wide / Math.max(a + b, 1e-9),
    wide / Math.max(e + d, 1e-9),
    tall / Math.max(a + e, 1e-9),
    tall / Math.max(b + d, 1e-9),
  );
  const [tl, tr, br, bl] = [a * fit, b * fit, d * fit, e * fit];
  const [sx, sy] = [Math.sign(w), Math.sign(h)];
  const [right, bottom] = [x + w, y + h];
  c.moveTo(x + sx * tl, y);
  c.lineTo(right - sx * tr, y);
  c.arcTo(right, y, right, y + sy * tr, tr);
  c.lineTo(right, bottom - sy * br);
  c.arcTo(right, bottom, right - sx * br, bottom, br);
  c.lineTo(x + sx * bl, bottom);
  c.arcTo(x, bottom, x, bottom - sy * bl, bl);
  c.lineTo(x, y + sy * tl);
  c.arcTo(x, y, x + sx * tl, y, tl);
  c.closePath();
}

/** Read before the stand-in goes in: a document in a frame gets no stand-in of its own. */
export const HAS_ROUND_RECT =
  typeof CanvasRenderingContext2D !== 'undefined' &&
  'roundRect' in CanvasRenderingContext2D.prototype;

/** Adds the method where the browser has none; every call in the labs passes plain numbers. */
export function ensureRoundRect(): void {
  if (typeof CanvasRenderingContext2D === 'undefined') return;
  const proto: Partial<CanvasRenderingContext2D> = CanvasRenderingContext2D.prototype;
  if (proto.roundRect) return;
  proto.roundRect = function roundRect(
    this: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    radii?: number | DOMPointInit | Iterable<number | DOMPointInit>,
  ) {
    const list = typeof radii === 'object' && Symbol.iterator in radii ? [...radii] : [radii ?? 0];
    const numbers = list.map((r) => (typeof r === 'number' ? r : (r.x ?? 0)));
    roundRectPath(this, x, y, w, h, numbers);
  };
}
