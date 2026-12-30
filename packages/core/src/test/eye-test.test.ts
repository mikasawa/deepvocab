import { describe, expect, it } from 'vite-plus/test';
import { TERM_BY_ID } from '../data/domains';
import { EYE_TRIALS, EYE_TRIAL_BY_ID } from '../data/eye-trials';
import { loadEyeCopy } from '../i18n/eye/loader';
import { loadLocalePack } from '../i18n/loader';
import {
  buildEyeRounds,
  createEyeSeed,
  decodeEyeChallenge,
  encodeEyeChallenge,
  EYE_CHART,
  EYE_ROUNDS,
  eyeChartText,
  scoreEye,
  verdictFor,
  weakerValue,
  type EyeRound,
  type EyeSide,
} from '../lib/eye-test';
import { LOCALES } from '../types/vocab';

/** A fixed, well-spread set of seeds so failures reproduce. */
function seeds(count: number): string[] {
  let state = 7;
  const random = () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
  return Array.from({ length: count }, () => createEyeSeed(random));
}

const SEEDS = seeds(3000);
const GAMES = SEEDS.map(buildEyeRounds);
const share = (rounds: EyeRound[]) => rounds.filter((r) => r.answer === 'a').length / rounds.length;
const flip = (side: EyeSide): EyeSide => (side === 'a' ? 'b' : 'a');
const gap = (round: EyeRound) => Math.abs(round.values.a - round.values.b);

describe('eye trials', () => {
  it('teach real atlas terms under their canonical names, once each', () => {
    for (const trial of EYE_TRIALS) expect(TERM_BY_ID.get(trial.id)?.term).toBe(trial.term);
    expect(new Set(EYE_TRIALS.map((t) => t.id)).size).toBe(EYE_TRIALS.length);
  });

  it('shrink the gap every round without ever crossing the better value', () => {
    for (const trial of EYE_TRIALS) {
      let previous = Infinity;
      for (let round = 1; round <= EYE_ROUNDS; round++) {
        const offset = weakerValue(trial, round) - trial.better;
        expect(Math.sign(offset)).toBe(Math.sign(trial.obvious - trial.better));
        expect(Math.abs(offset)).toBeLessThan(previous);
        previous = Math.abs(offset);
      }
      // Even the hardest round keeps a seventh of the obvious difference.
      const hardest = Math.abs(weakerValue(trial, trial.to) - trial.better);
      expect(hardest / Math.abs(trial.obvious - trial.better)).toBeGreaterThan(0.14);
    }
  });
});

describe('buildEyeRounds', () => {
  it('is a pure function of the seed', () => {
    for (const seed of SEEDS.slice(0, 50)) {
      expect(buildEyeRounds(seed)).toEqual(buildEyeRounds(seed));
    }
    expect(buildEyeRounds('k7f2m')).not.toEqual(buildEyeRounds('k7f2n'));
  });

  it('keeps one published seed stable, so old links still replay the same rounds', () => {
    expect(buildEyeRounds('k7f2m').map((r) => `${r.trialId}:${r.answer}`)).toMatchInlineSnapshot(`
      [
        "gerstner-waves:b",
        "oklch-color-space:a",
        "visual-hierarchy:b",
        "hysteresis:a",
        "tabular-numerals:a",
        "parallax-occlusion-mapping:b",
        "bevel-edges:b",
        "tonal-layering:a",
        "gtao:b",
        "microfacet-roughness:b",
      ]
    `);
  });

  it('always builds ten different trials, each inside its allowed rounds', () => {
    for (const rounds of GAMES) {
      expect(rounds.map((r) => r.index)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
      expect(new Set(rounds.map((r) => r.trialId)).size).toBe(EYE_ROUNDS);
      for (const round of rounds) {
        const trial = EYE_TRIAL_BY_ID.get(round.trialId);
        expect(trial?.from).toBeLessThanOrEqual(round.index);
        expect(trial?.to).toBeGreaterThanOrEqual(round.index);
      }
    }
  });

  it('opens on a scene and mixes scenes, interfaces and one motion round', () => {
    for (const rounds of GAMES) {
      expect(rounds[0]?.kind).toBe('scene');
      const count = (kind: EyeRound['kind']) => rounds.filter((r) => r.kind === kind).length;
      expect([count('scene'), count('interface'), count('motion')]).toEqual([5, 4, 1]);
    }
  });

  it('has exactly one right answer per round', () => {
    for (const round of GAMES.flat()) {
      const better = EYE_TRIAL_BY_ID.get(round.trialId)?.better;
      expect(round.values[round.answer]).toBe(better);
      expect(round.values[round.answer === 'a' ? 'b' : 'a']).not.toBe(better);
      expect(gap(round)).toBeGreaterThan(0);
    }
  });

  it('puts the answer on either side equally often, in every round and for every trial', () => {
    for (let i = 0; i < EYE_ROUNDS; i++) {
      const column = GAMES.flatMap((rounds) => rounds[i] ?? []);
      expect(Math.abs(share(column) - 0.5)).toBeLessThan(0.05);
    }
    for (const trial of EYE_TRIALS) {
      const uses = GAMES.flat().filter((r) => r.trialId === trial.id);
      expect(uses.length).toBeGreaterThan(150);
      expect(Math.abs(share(uses) - 0.5)).toBeLessThan(0.1);
    }
  });

  it('never keeps the answer on one side for four rounds running', () => {
    for (const rounds of GAMES) {
      expect(rounds.map((r) => r.answer).join('')).not.toMatch(/aaaa|bbbb/);
    }
  });
});

describe('scoring', () => {
  const rounds = buildEyeRounds('k7f2m');
  const right = rounds.map((r) => r.answer);

  it('counts hits and names the missed terms in round order', () => {
    const picks = right.map((side, i) => (i === 2 || i === 7 ? flip(side) : side));
    const result = scoreEye(rounds, picks);
    expect(result.score).toBe(8);
    expect(result.missed).toEqual([rounds[2]?.trialId, rounds[7]?.trialId]);
    expect(result.hits.filter((hit) => !hit)).toHaveLength(2);
    expect(scoreEye(rounds, right).verdict).toBe('perfect');
    expect(scoreEye(rounds, []).score).toBe(0);
  });

  it('only compares against a coin, whose average is five', () => {
    expect([10, 9, 6, 5, 4, 0].map(verdictFor)).toEqual([
      'perfect',
      'sharp',
      'sharp',
      'coin',
      'below',
      'below',
    ]);
  });
});

describe('challenge links', () => {
  it('round-trip every possible result in a few characters', () => {
    for (let mask = 0; mask < 1024; mask += 1) {
      const hits = Array.from({ length: EYE_ROUNDS }, (_, i) => ((mask >> i) & 1) === 1);
      const code = encodeEyeChallenge({ seed: 'k7f2m', hits });
      expect(code).toMatch(/^1k7f2m-[0-9a-v]{2}$/);
      expect(decodeEyeChallenge(`#${code}`)).toEqual({ seed: 'k7f2m', hits });
    }
    expect(decodeEyeChallenge(encodeEyeChallenge({ seed: 'k7f2m' }))).toEqual({ seed: 'k7f2m' });
  });

  it('ignores anything that is not a code', () => {
    for (const bad of ['', '#', null, undefined, '#term=fresnel', '1k7f2', '2k7f2m', '1k7f2m-zz']) {
      expect(decodeEyeChallenge(bad)).toBeUndefined();
    }
  });

  it('draws the chart as text with one gap per miss', () => {
    expect(EYE_CHART.flat()).toHaveLength(EYE_ROUNDS);
    const hits = Array.from({ length: EYE_ROUNDS }, (_, i) => i !== 0 && i !== 9);
    expect(eyeChartText(hits)).toBe('░\nA N\nY O U\nS E E ░');
  });
});

describe('eye test copy', () => {
  it.each(LOCALES)('names every trial exactly like the %s atlas does', async (locale) => {
    const [copy, pack] = await Promise.all([loadEyeCopy(locale), loadLocalePack(locale)]);
    expect(pack.ui.eye).toEqual(copy);
    for (const trial of EYE_TRIALS) {
      const { name, note, param } = copy.trials[trial.id];
      expect(name).toBe(locale === 'en' ? trial.term : pack.terms[trial.id]?.label);
      expect(note.length).toBeLessThan(190);
      expect(param.length).toBeLessThan(46);
    }
  });

  it('never tells the player which side to look at', async () => {
    const { trials } = await loadEyeCopy('en');
    for (const { note, param } of Object.values(trials)) {
      expect(`${note} ${param}`).not.toMatch(/\b(left|right|first|second) (one|picture|side)\b/i);
    }
  });
});
