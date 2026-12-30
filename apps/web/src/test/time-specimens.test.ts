import { describe, expect, it } from 'vite-plus/test';
import {
  decayTime,
  impulse,
  livingRoom,
  paths,
  speakerGain,
} from '@/components/specimens/audio/worldizing';
import { PHRASES, ROUND, slices } from '@/components/specimens/audio/ducking';
import { BASS, cutoff, passes, TREBLE } from '@/components/specimens/audio/occlusion';
import {
  PASSAGE,
  adaptation,
  buildScene,
  exposureFor,
  sampleCurve,
} from '@/components/specimens/gamefeel/passage-hall';
import { KINDS, deal, waits } from '@/components/specimens/gamefeel/shuffle-bag';
import {
  KEY,
  NARROW,
  WIDE,
  buildLevel,
  cellAt,
  route,
  stranded,
} from '@/components/specimens/gamefeel/softlock-map';
import { sightFrom } from '@/components/specimens/gamefeel/town';
import { EDGE, runTo } from '@/components/specimens/gamefeel/coyote';
import { DAY, daylight, street } from '@/components/specimens/motion/hysteresis';
import { HOLD, LEAVE, catAt } from '@/components/specimens/motion/moving-hold';
import { armsAtRest, askedAt, stepArms, SUB } from '@/components/specimens/motion/twinning';

describe('shuffle bag', () => {
  const longest = (catches: Uint8Array) => Math.max(...waits(catches));
  const limit = (copies: number) => 2 * copies * (KINDS - 1);

  it('never waits longer than 2k(n - 1), whatever the seed', () => {
    for (const copies of [1, 2, 4])
      for (let seed = 1; seed <= 25; seed++)
        expect(longest(deal(copies, 2000, seed))).toBeLessThanOrEqual(limit(copies));
  });

  it('lets independent draws wait far longer', () => {
    expect(longest(deal(0, 2000, 7))).toBeGreaterThan(limit(1) * 2);
  });

  it('puts one of each kind in every bag', () => {
    const pieces = deal(1, KINDS * 20, 3);
    for (let i = 0; i < pieces.length; i += KINDS)
      expect(new Set(pieces.slice(i, i + KINDS)).size).toBe(KINDS);
  });
});

describe('softlock map', () => {
  const key = cellAt(KEY.x, KEY.y);
  for (const plan of [WIDE, NARROW]) {
    const closed = buildLevel(plan, false);

    it('strands the player at the door when the key is above a one-way drop', () => {
      expect(route(closed, closed.start, key).length).toBeGreaterThan(0);
      expect(stranded(closed, key).has(closed.exit)).toBe(true);
    });

    it('has no softlock when the key is by the exit', () => {
      expect(stranded(closed, closed.exit - 1).size).toBe(0);
    });

    it('has none anywhere once there is a way back up', () => {
      const open = buildLevel(plan, true);
      for (const spot of open.moves.keys()) expect(stranded(open, spot).size).toBe(0);
    });
  }
});

describe('compression and release', () => {
  it('makes the same hall dazzle after a low passage and not after a tall one', () => {
    const exposure = (open: number) => {
      const seen = adaptation(buildScene(open));
      return exposureFor(sampleCurve(seen, PASSAGE - 2));
    };
    expect(exposure(0)).toBeGreaterThan(exposure(1) * 1.5);
  });
});

describe('weenie sightlines', () => {
  it('is seen from more of the town as the tower rises', () => {
    const shares = [0, 20, 46].map((height) => sightFrom(height).share);
    expect(shares[1]).toBeGreaterThan(shares[0] ?? 1);
    expect(shares[2]).toBeGreaterThan(shares[1] ?? 1);
  });
});

describe('twinning', () => {
  /** The widest angle between the two shoulders during one gesture. */
  const apart = (delay: number) => {
    const arms = armsAtRest();
    let most = 0;
    for (let i = 0; i < 80 * SUB; i++) {
      stepArms(arms, askedAt(i / SUB), delay);
      const [first, second] = arms.joints.map(([shoulder]) => shoulder?.[0] ?? 0);
      most = Math.max(most, Math.abs((first ?? 0) - (second ?? 0)));
    }
    return most;
  };

  it('mirrors every frame only when both arms start together', () => {
    expect(apart(0)).toBe(0);
    expect(apart(4)).toBeGreaterThan(0.5);
  });
});

describe('moving hold', () => {
  it('stands completely still at zero and never quite still at the default', () => {
    const first = catAt(HOLD + 0.5, 0);
    for (let t = HOLD + 0.5; t < LEAVE; t += 0.1) {
      expect(catAt(t, 0)).toMatchObject(first);
      expect(catAt(t, 0.3).tail).not.toBe(catAt(t + 1 / 60, 0.3).tail);
    }
  });
});

describe('hysteresis', () => {
  it('changes each lamp twice a day with two thresholds, and far more often with one', () => {
    const town = street();
    const { lamps, pause } = town;
    const changes = { single: 0, double: 0 };
    for (let t = 0; t < DAY; t += pause) {
      const before = lamps.map((lamp) => ({ ...lamp }));
      town.next(daylight(t), 0.3);
      lamps.forEach((lamp, i) => {
        if (lamp.single !== before[i]?.single) changes.single++;
        if (lamp.double !== before[i]?.double) changes.double++;
      });
    }
    expect(changes.double).toBe(lamps.length * 2);
    expect(changes.single).toBeGreaterThan(changes.double * 4);
  });
});

describe('coyote time', () => {
  it('lets the same late press through only inside the window', () => {
    expect(runTo(EDGE + 90, 0).y).toBeGreaterThan(0.5);
    expect(runTo(EDGE + 90, 4).y).toBeGreaterThan(0.5);
    expect(runTo(EDGE + 90, 5)).toMatchObject({ y: 0, ground: true });
  });
});

describe('worldizing', () => {
  const living = livingRoom(6);
  const ear = [4.6, 2, 1.1] as const;

  it('starts with silence for the time sound takes to arrive', () => {
    const [direct] = paths(living, ear);
    const [left] = impulse(living, ear, 8000);
    const first = left.findIndex((v) => Math.abs(v) > 1e-6);
    expect(direct?.points).toHaveLength(2);
    expect(first / 8000).toBeGreaterThan(((direct?.metres ?? 0) - 0.2) / 343);
    expect(left.every(Number.isFinite)).toBe(true);
  });

  it('bounces every drawn ray inside the room', () => {
    for (const path of paths(living, ear)) {
      expect(path.points).toHaveLength(path.bounces + 2);
      for (const [x, z] of path.points) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(6);
        expect(z).toBeGreaterThanOrEqual(0);
        expect(z).toBeLessThanOrEqual(2.5);
      }
    }
  });

  it('rings longer in stone than in a furnished room', () => {
    const stone = { ...living, size: [24, 16.8, 9], absorb: [0.14, 0.27] } as const;
    expect(decayTime(stone)).toBeGreaterThan(decayTime(living) * 3);
  });

  it('keeps the voice band of a small speaker and drops the rest', () => {
    expect(speakerGain(1200)).toBeGreaterThan(speakerGain(60) * 4);
    expect(speakerGain(1200)).toBeGreaterThan(speakerGain(12000) * 4);
  });
});

describe('sidechain ducking', () => {
  it('turns the music down under the words and lets it back up between them', () => {
    const at = (seconds: number) => slices(100, ROUND)[Math.floor((seconds / ROUND) * 100)]?.gain;
    for (const [from, to] of PHRASES) expect(at((from + to) / 2)).toBeLessThan(0.4);
    expect(at(0.3)).toBeGreaterThan(0.9);
    expect(at(PHRASES[1][0] - 0.2)).toBeGreaterThan(0.8);
  });
});

describe('audio occlusion', () => {
  it('takes the high notes and leaves the bass', () => {
    expect(passes(BASS, cutoff(1))).toBeGreaterThan(0.9);
    expect(passes(TREBLE, cutoff(1))).toBeLessThan(0.01);
    expect(passes(TREBLE, cutoff(0))).toBeGreaterThan(0.95);
  });
});
