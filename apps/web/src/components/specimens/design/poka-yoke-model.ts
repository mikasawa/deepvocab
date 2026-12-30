/** Nano-SIM geometry in millimetres (12.3 × 8.8), centred on 0,0. Convex throughout. */
export type Point = readonly [number, number];

export const CARD_W = 12.3;
export const CARD_H = 8.8;
export const CUT = 2.6;
/** Play between card and tray. */
const PLAY = 0.12;

export function outline(cut: number, grow = 0): Point[] {
  const x = CARD_W / 2 + grow;
  const y = CARD_H / 2 + grow;
  // Growing a 45° edge outwards by `grow` shortens the cut a little.
  const c = cut ? cut + grow * (2 - Math.SQRT2) : 0;
  return c
    ? [
        [-x, -y],
        [x - c, -y],
        [x, -y + c],
        [x, y],
        [-x, y],
      ]
    : [
        [-x, -y],
        [x, -y],
        [x, y],
        [-x, y],
      ];
}

/** Four ways to hold a rectangle over its slot: turned half round, turned face down. */
export interface Hold {
  turned: boolean;
  faceDown: boolean;
}
export const HOLDS: readonly Hold[] = [
  { turned: false, faceDown: false },
  { turned: true, faceDown: false },
  { turned: true, faceDown: true },
  { turned: false, faceDown: true },
];
export const holdAt = (index: number): Hold => HOLDS[index] ?? { turned: false, faceDown: false };
/** Only this one puts the contacts on the pins. */
export const RIGHT = 0;

function place(points: readonly Point[], hold: Hold): Point[] {
  const moved = points.map(([x, y]): Point => {
    const fx = hold.faceDown ? -x : x;
    return hold.turned ? [-fx, -y] : [fx, y];
  });
  // A mirror image runs the other way round; keep every outline clockwise.
  return hold.faceDown ? [...moved].reverse() : moved;
}

const side = ([ax, ay]: Point, [bx, by]: Point, [px, py]: Point) =>
  (bx - ax) * (py - ay) - (by - ay) * (px - ax);

/** True when every corner of `inner` lies inside the convex `outer`. */
function contains(outer: readonly Point[], inner: readonly Point[]): boolean {
  return outer.every((a, i) => {
    const b = outer[(i + 1) % outer.length] ?? a;
    return inner.every((p) => side(a, b, p) >= -1e-9);
  });
}

export const fits = (cut: number, hold: Hold) =>
  contains(outline(cut, PLAY), place(outline(cut), hold));

/** Part of the card that lands on the tray's filled-in corner (Sutherland–Hodgman clip). */
export function collision(cut: number, hold: Hold): Point[] {
  if (!cut) return [];
  const x = CARD_W / 2;
  const y = CARD_H / 2;
  const corner: Point[] = [
    [x - cut, -y],
    [x, -y],
    [x, -y + cut],
  ];
  let shape = place(outline(cut), hold);
  for (const [i, a] of corner.entries()) {
    const b = corner[(i + 1) % corner.length] ?? a;
    const next: Point[] = [];
    for (const [j, p] of shape.entries()) {
      const q = shape[(j + 1) % shape.length] ?? p;
      const dp = side(a, b, p);
      const dq = side(a, b, q);
      if (dp >= 0) next.push(p);
      if (dp >= 0 !== dq >= 0) {
        const t = dp / (dp - dq);
        next.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
      }
    }
    shape = next;
  }
  // Two edges that only touch clip to a sliver with no area.
  const area = shape.reduce((sum, [px, py], i) => {
    const [qx, qy] = shape[(i + 1) % shape.length] ?? [px, py];
    return sum + (px * qy - qx * py) / 2;
  }, 0);
  return Math.abs(area) > 1e-6 ? shape : [];
}

export const toPath = (points: readonly Point[], scale: number) =>
  'M' +
  points.map(([x, y]) => `${(x * scale).toFixed(2)} ${(y * scale).toFixed(2)}`).join('L') +
  'Z';
