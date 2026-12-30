import { describe, expect, it } from 'vite-plus/test';
import { isOut, newPanel, stepPanel } from '@/components/specimens/design/dark-cockpit-model';
import { walk } from '@/components/specimens/design/information-scent-model';
import {
  BROKEN,
  FEW,
  FLUSH,
  MAX_AGE,
  VISITORS,
  groupsOf,
  moveFloor,
  queue,
} from '@/components/specimens/design/mece-model';
import {
  gridOf,
  ROW,
  furnish,
  lightMap,
  switchAt,
} from '@/components/specimens/design/natural-mapping-model';
import { CUT, HOLDS, RIGHT, collision, fits } from '@/components/specimens/design/poka-yoke-model';
import {
  END,
  HOG,
  PATCH,
  PITCH,
  STOP,
  STOPPED_AT,
  WAIT,
  clock,
  cutAt,
  minutesAt,
  routeAt,
  spotAt,
} from '@/components/specimens/design/state-architecture-model';
import { PLACES, SHOPS, isFalling } from '@/components/specimens/design/small-multiples-model';

describe('MECE floor', () => {
  const homes = (start: number, ages = VISITORS) => ages.map((age) => groupsOf(age, start).length);

  it('opens with people counted twice and people left out, on a phone too', () => {
    for (const ages of [VISITORS, FEW]) {
      expect(homes(BROKEN, ages)).toContain(2);
      expect(homes(BROKEN, ages)).toContain(0);
    }
  });

  it('gives every age one home once the floor lies flush, and snaps to it', () => {
    expect(moveFloor(17.4)).toBe(FLUSH);
    for (let age = 0; age < MAX_AGE; age++) expect(groupsOf(age, FLUSH)).toHaveLength(1);
  });

  it('finds the age at the place of an age', () => {
    const line = queue(VISITORS);
    for (const age of [0, 11, 18, 42.5, 67, MAX_AGE])
      expect(line.ageAt(line.placeOf(age))).toBeCloseTo(age);
    // The edges of the floors fall between two people, never through one.
    for (const edge of [BROKEN, FLUSH, 60, 67])
      expect((line.placeOf(edge) * VISITORS.length) % 1).toBeCloseTo(0);
  });
});

describe('poka-yoke card', () => {
  it('accepts all four ways when plain and only the right one when cut', () => {
    expect(HOLDS.map((h) => fits(0, h))).toEqual([true, true, true, true]);
    expect(HOLDS.map((h) => fits(CUT, h))).toEqual(HOLDS.map((_, i) => i === RIGHT));
  });

  it('shows a collision exactly when the card does not fit', () => {
    for (const hold of HOLDS) expect(collision(CUT, hold).length > 0).toBe(!fits(CUT, hold));
  });
});

describe('information scent', () => {
  it('leads through wrong pages with vague labels and straight there with clear ones', () => {
    expect(walk('vague').length).toBeGreaterThan(2);
    expect(walk('vague').at(-1)).toBe('refund');
    expect(walk('clear')).toEqual(['refund']);
  });
});

describe('natural mapping', () => {
  it('puts every switch where its lamp hangs, in a wide room and in a tall one', () => {
    for (const aspect of [2.2, 0.8]) {
      const room = furnish(aspect);
      for (const [i, lamp] of room.lamps.entries()) {
        const at = switchAt(room, i, true);
        expect(at.x < 0.5).toBe(lamp.x < room.w / 2);
        expect(at.y < 0.5).toBe(lamp.y < room.h / 2);
      }
    }
    expect([...ROW].sort((a, b) => a - b)).toEqual([0, 1, 2, 3]);
  });

  it('never hangs the plate over a lamp or its ring, whatever the shape of the stage', () => {
    for (let aspect = 0.8; aspect < 2.6; aspect += 0.05) {
      const { plate, lamps } = furnish(aspect);
      for (const lamp of lamps) {
        const aside = Math.abs(lamp.x - plate.x) - plate.w / 2;
        const above = Math.abs(lamp.y - plate.y) - plate.h / 2;
        expect(Math.max(aside, above)).toBeGreaterThan(0.42);
      }
    }
  });

  it('lights the floor around a lamp more than the far corner', () => {
    const room = furnish(2.2);
    const { cols, rows } = gridOf(room);
    const [lamp = { x: 0, y: 0 }] = room.lamps;
    const map = lightMap(room, lamp);
    const at = (x: number, y: number) =>
      map[Math.floor((y / room.h) * rows) * cols + Math.floor((x / room.w) * cols)] ?? 0;
    expect(at(lamp.x, lamp.y)).toBeGreaterThan(20 * at(room.w - 0.1, room.h - 0.1));
  });
});

describe('dark cockpit', () => {
  it('keeps healthy readings in range and drives the failing one out', () => {
    let seed = 7;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const panel = newPanel();
    const failing = { index: 5, to: 1.75 };
    for (let i = 0; i < 200; i++) stepPanel(panel, failing, 0.05, random);
    let out = 0;
    for (let i = 0; i < 2000; i++) {
      stepPanel(panel, failing, 0.05, random);
      expect(isOut(panel[5] ?? 0)).toBe(true);
      out += panel.filter((value, k) => k !== 5 && isOut(value)).length;
    }
    expect(out).toBe(0);
  });
});

describe('small multiples', () => {
  it('ranks every shop once from gain to loss, so the two that fall come last', () => {
    expect([...PLACES].sort((a, b) => a - b)).toEqual(SHOPS.map((_, i) => i));
    const falling = PLACES.filter((_, i) => isFalling(SHOPS[i] ?? { values: [], change: 0 }));
    expect(falling.sort((a, b) => a - b)).toEqual([SHOPS.length - 2, SHOPS.length - 1]);
  });
});

describe('State Architecture: the night of the mower', () => {
  it('stops in the lane of the hedgehog, short of it and facing it', () => {
    for (const answer of ['wait', 'round'] as const) {
      const { x, y, turn } = spotAt(STOP, answer);
      expect(x).toBeCloseTo(HOG.x);
      expect(y - HOG.y).toBeCloseTo(10);
      expect(turn).toBe(0);
    }
  });

  it('never touches the hedgehog on the way round, and drives over it only when it has left', () => {
    let round = Infinity;
    let straight = Infinity;
    for (let s = STOP; s < STOP + 25; s += 0.25) {
      const near = (answer: 'wait' | 'round') => {
        const { x, y } = spotAt(s, answer);
        return Math.hypot(x - HOG.x, y - HOG.y);
      };
      round = Math.min(round, near('round'));
      straight = Math.min(straight, near('wait'));
    }
    expect(round).toBeGreaterThan(4);
    expect(straight).toBeLessThan(0.5);
  });

  it('cuts the whole pitch, or all of it but the patch', () => {
    expect(cutAt(END, 'wait')).toBeCloseTo(1);
    expect(cutAt(END, 'round')).toBeCloseTo(1 - (Math.PI * PATCH ** 2) / (PITCH.w * PITCH.h));
  });

  it('stands still for as long as it waited, on one clock', () => {
    expect(routeAt(STOPPED_AT + WAIT - 1)).toBeCloseTo(STOP);
    expect(routeAt(STOPPED_AT + WAIT + 1)).toBeGreaterThan(STOP);
    expect(routeAt(minutesAt(END, true))).toBeCloseTo(END);
    expect(clock(STOPPED_AT)).toBe('02:14');
  });
});
