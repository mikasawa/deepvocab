/** A room in metres seen from above, four lamps, and the light each one throws on it. */
const LAMP_Z = 1.65;
/** The four corners are furnished for a room this large; a larger one moves them apart. */
const CORE_W = 5.6;
const CORE_H = 4.1;

export interface Spot {
  x: number;
  y: number;
}
/** A piece of furniture: x, y, width, depth, height. */
type Block = readonly [x: number, y: number, w: number, d: number, h: number];

export interface Room {
  w: number;
  h: number;
  lamps: readonly Spot[];
  blocks: readonly Block[];
  /** How far the right and the lower corners have moved. */
  right: number;
  down: number;
  /** Middle and size of the switch plate. */
  plate: Spot & { w: number; h: number };
}

const SOFA: readonly Block[] = [
  [0.45, 0.3, 1.9, 0.32, 0.85],
  [0.45, 0.62, 1.9, 0.62, 0.45],
  [0.95, 1.75, 0.8, 0.5, 0.38],
];
const TABLE: readonly Block[] = [
  [3.6, 0.55, 1.35, 0.85, 0.75],
  [3.75, 0.2, 0.42, 0.28, 0.5],
  [4.4, 0.2, 0.42, 0.28, 0.5],
  [3.75, 1.47, 0.42, 0.28, 0.5],
  [4.4, 1.47, 0.42, 0.28, 0.5],
];
const BED: Block = [3.55, 2.45, 1.9, 1.3, 0.5];
const DESK: readonly Block[] = [
  [0.35, 3.4, 1.6, 0.55, 0.74],
  [0.9, 2.95, 0.42, 0.36, 0.48],
];

const shift = ([x, y, w, d, h]: Block, dx: number, dy: number): Block => [x + dx, y + dy, w, d, h];

/**
 * The room that fills a stage of this shape, with its furniture in the four corners. The plate
 * hangs between the left and the right lamps, or in a narrower room between the upper and the lower.
 */
export function furnish(aspect: number): Room {
  const low = CORE_H * aspect < 6.9;
  const h = low ? Math.max(5.26, 4.9 / aspect) : CORE_H;
  const w = h * aspect;
  const right = w - CORE_W;
  const down = h - CORE_H;
  return {
    w,
    h,
    right,
    down,
    lamps: [
      { x: 1.3, y: 1.45 },
      { x: 4.25 + right, y: 0.98 },
      { x: 4.65 + right, y: 3.05 + down },
      { x: 1.05, y: 3.4 + down },
    ],
    blocks: [
      ...SOFA,
      ...TABLE.map((b) => shift(b, right, 0)),
      shift(BED, right, down),
      ...DESK.map((b) => shift(b, 0, down)),
    ],
    plate: {
      x: w / 2,
      y: low ? 1.72 + down : h / 2,
      w: Math.min(3.3, w - 1.2),
      h: low ? 1.7 : 2.1,
    },
  };
}

/** The light is worked out on a grid of 42 points to the metre. */
export const gridOf = ({ w, h }: Room) => ({ cols: Math.round(w * 42), rows: Math.round(h * 42) });

function heightAt(blocks: readonly Block[], x: number, y: number) {
  let top = 0;
  for (const [bx, by, w, d, h] of blocks)
    if (x >= bx && x <= bx + w && y >= by && y <= by + d) top = Math.max(top, h);
  return top;
}

/** The lamp is a small disc, and these points stand for it. */
const LAMP_R = 0.13;
const GLOW: readonly Spot[] = Array.from({ length: 12 }, (_, i) => {
  const r = LAMP_R * Math.sqrt((i + 0.5) / 12);
  return { x: Math.cos(i * 2.39996) * r, y: Math.sin(i * 2.39996) * r };
});

/** True when this piece of furniture stands between the point and a point of the lamp. */
function hides([bx, by, w, d, h]: Block, x: number, y: number, z: number, lx: number, ly: number) {
  const dx = lx - x || 1e-9;
  const dy = ly - y || 1e-9;
  const a0 = (bx - x) / dx;
  const a1 = (bx + w - x) / dx;
  const b0 = (by - y) / dy;
  const b1 = (by + d - y) / dy;
  const enter = Math.max(Math.min(a0, a1), Math.min(b0, b1), 0);
  const leave = Math.min(Math.max(a0, a1), Math.max(b0, b1), (h - z) / (LAMP_Z - z));
  return enter < leave;
}

/** A piece of furniture with the box on the floor that its whole shadow stays inside. */
function shadowOf(block: Block, lamp: Spot) {
  const [x, y, w, d, h] = block;
  const reach = LAMP_Z / (LAMP_Z - h);
  const blur = LAMP_R * (reach - 1);
  const far = (edge: number, from: number) => from + (edge - from) * reach;
  return {
    block,
    x0: Math.min(x, far(x, lamp.x)) - blur,
    x1: Math.max(x + w, far(x + w, lamp.x)) + blur,
    y0: Math.min(y, far(y, lamp.y)) - blur,
    y1: Math.max(y + d, far(y + d, lamp.y)) + blur,
  };
}

/** Inverse-square light with a soft shadow, sampled over the lamp's own size. */
export function lightMap(room: Room, lamp: Spot): Float32Array {
  const { w, h, blocks } = room;
  const { cols, rows } = gridOf(room);
  const map = new Float32Array(cols * rows);
  const shadows = blocks.map((block) => shadowOf(block, lamp));
  for (let j = 0; j < rows; j++) {
    const y = ((j + 0.5) / rows) * h;
    const across = shadows.filter((s) => y > s.y0 && y < s.y1);
    for (let i = 0; i < cols; i++) {
      const x = ((i + 0.5) / cols) * w;
      const near: Block[] = [];
      for (const s of across) if (x > s.x0 && x < s.x1) near.push(s.block);
      const z = near.length ? heightAt(near, x, y) : 0;
      const above = near.filter((block) => block[4] > z + 0.01);
      let open = 1;
      if (above.length)
        for (const { x: gx, y: gy } of GLOW)
          if (above.some((block) => hides(block, x, y, z, lamp.x + gx, lamp.y + gy)))
            open -= 1 / GLOW.length;
      const drop = LAMP_Z - z;
      const d2 = (x - lamp.x) ** 2 + (y - lamp.y) ** 2 + drop * drop;
      map[j * cols + i] = (Math.max(0, open) * drop) / (d2 * Math.sqrt(d2));
    }
  }
  return map;
}

/** The lamp behind each switch of the tidy row, from left to right. */
export const ROW: readonly number[] = [1, 3, 0, 2];

/** Where the switch of a lamp sits on the plate (0 to 1): in the row, or where its lamp hangs. */
export function switchAt({ w, h, lamps }: Room, lamp: number, mapped: boolean): Spot {
  if (!mapped) return { x: 0.155 + ROW.indexOf(lamp) * 0.23, y: 0.5 };
  const { x, y } = lamps[lamp] ?? { x: 0, y: 0 };
  return { x: x < w / 2 ? 0.2 : 0.8, y: y < h / 2 ? 0.27 : 0.73 };
}
