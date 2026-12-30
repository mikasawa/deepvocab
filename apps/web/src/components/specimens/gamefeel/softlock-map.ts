/**
 * A side-on level as a state graph. A state is where you stand and whether you
 * hold the key. Forward search from the start gives everything that can happen;
 * backward search from the exit gives everything that can still be won. A state in
 * the first set and not in the second is a softlock.
 */

export interface Ladder {
  x: number;
  /** The ladder is in every row below `top`, down to `bottom`. */
  top: number;
  bottom: number;
}

/** `#` rock, `S` start, `D` exit door. */
interface Plan {
  rows: readonly string[];
  /** Always there, up to the loft. */
  loft: Ladder;
  /** The way back that the designer can add. */
  wayBack: Ladder;
}

export const WIDE: Plan = {
  rows: [
    '######################',
    '#          ###########',
    '#              #######',
    '######            ####',
    '#                   ##',
    '#        S           #',
    '#  ##########        #',
    '#                    #',
    '##                 D #',
    '######################',
  ],
  loft: { x: 6, top: 2, bottom: 5 },
  wayBack: { x: 13, top: 5, bottom: 8 },
};
/** The same story for a phone. */
export const NARROW: Plan = {
  rows: [
    '############',
    '#       ####',
    '#         ##',
    '####       #',
    '#          #',
    '#    S     #',
    '#######    #',
    '#          #',
    '#        D #',
    '############',
  ],
  loft: { x: 4, top: 2, bottom: 5 },
  wayBack: { x: 7, top: 5, bottom: 8 },
};

/** Where the key lies at first, on both plans. */
export const KEY = { x: 2, y: 2 } as const;

/** Cells are numbered row by row, on a grid wide enough for any plan. */
export type Cell = number;
const STRIDE = 32;
export const cellAt = (x: number, y: number): Cell => y * STRIDE + x;
export const xOf = (cell: Cell) => cell % STRIDE;
export const yOf = (cell: Cell) => Math.floor(cell / STRIDE);

export interface Level {
  cols: number;
  rows: number;
  start: Cell;
  exit: Cell;
  isRock: (x: number, y: number) => boolean;
  /** Legal moves out of each cell somebody can stand in. */
  moves: ReadonlyMap<Cell, readonly Cell[]>;
  /** Where you land if you let go in this cell. */
  landing: ReadonlyMap<Cell, Cell>;
}

export function buildLevel(plan: Plan, open: boolean): Level {
  const { rows } = plan;
  const cols = rows[0]?.length ?? 0;
  const find = (mark: string) => {
    const y = rows.findIndex((row) => row.includes(mark));
    return cellAt(rows[y]?.indexOf(mark) ?? 0, y);
  };
  const isRock = (x: number, y: number) => (rows[y]?.[x] ?? '#') === '#';
  const ladders = open ? [plan.loft, plan.wayBack] : [plan.loft];
  const onLadder = (x: number, y: number) =>
    ladders.some((l) => l.x === x && y > l.top && y <= l.bottom);
  const stands = (x: number, y: number) =>
    !isRock(x, y) && (isRock(x, y + 1) || onLadder(x, y + 1) || onLadder(x, y));
  const landing = new Map<Cell, Cell>();
  for (let y = 0; y < rows.length; y++)
    for (let x = 0; x < cols; x++) {
      if (isRock(x, y)) continue;
      let fall = y;
      while (fall < rows.length && !stands(x, fall)) fall++;
      landing.set(cellAt(x, y), cellAt(x, fall));
    }
  const moves = new Map<Cell, Cell[]>();
  for (const [cell, floor] of landing) {
    if (cell !== floor) continue;
    const x = xOf(cell);
    const y = yOf(cell);
    const out: Cell[] = [];
    for (const dx of [-1, 1]) {
      if (!isRock(x + dx, y)) out.push(landing.get(cellAt(x + dx, y)) ?? cell);
      // One step up is a climb; two is a wall.
      else if (!isRock(x + dx, y - 1) && !isRock(x, y - 1)) out.push(cellAt(x + dx, y - 1));
    }
    if (onLadder(x, y)) out.push(cellAt(x, y - 1));
    if (onLadder(x, y + 1)) out.push(cellAt(x, y + 1));
    moves.set(cell, out);
  }
  return { cols, rows: rows.length, start: find('S'), exit: find('D'), isRock, moves, landing };
}

const search = (from: readonly number[], next: (state: number) => readonly number[]) => {
  const seen = new Set(from);
  const queue = [...from];
  for (let at = queue.pop(); at !== undefined; at = queue.pop())
    for (const state of next(at))
      if (!seen.has(state)) {
        seen.add(state);
        queue.push(state);
      }
  return seen;
};

/** A state packs the cell and one bit for the key. */
const pack = (cell: Cell, hasKey: boolean) => cell * 2 + (hasKey ? 1 : 0);

/** The places without the key from which the exit can no longer be reached. */
export function stranded(level: Level, key: Cell): Set<Cell> {
  const forward = (state: number) => {
    const cell = state >> 1;
    const had = (state & 1) === 1;
    if (had && cell === level.exit) return [];
    return (level.moves.get(cell) ?? []).map((to) => pack(to, had || to === key));
  };
  const reachable = search([pack(level.start, level.start === key)], forward);
  const back = new Map<number, number[]>();
  for (const state of reachable)
    for (const to of forward(state)) back.set(to, [...(back.get(to) ?? []), state]);
  const won = [pack(level.exit, true)].filter((state) => reachable.has(state));
  const finishable = search(won, (state) => back.get(state) ?? []);
  return new Set([...reachable].filter((s) => !finishable.has(s)).map((s) => s >> 1));
}

/** Where a player ends up who wants to get as near to a place as the level allows. */
export function nearest(level: Level, from: Cell, to: Cell): Cell {
  const far = (cell: Cell) => Math.hypot(xOf(cell) - xOf(to), yOf(cell) - yOf(to));
  const reachable = search([from], (cell) => level.moves.get(cell) ?? []);
  return [...reachable].reduce((best, cell) => (far(cell) < far(best) ? cell : best), from);
}

/** Shortest list of moves, for a player who knows where to go. */
export function route(level: Level, from: Cell, to: Cell): Cell[] {
  const parent = new Map<Cell, Cell>([[from, from]]);
  const queue = [from];
  for (const cell of queue) {
    if (cell === to) break;
    for (const next of level.moves.get(cell) ?? [])
      if (!parent.has(next)) {
        parent.set(next, cell);
        queue.push(next);
      }
  }
  const path: Cell[] = [];
  for (let at = to; at !== from; at = parent.get(at) ?? from) {
    if (!parent.has(at)) return [];
    path.unshift(at);
  }
  return path;
}
