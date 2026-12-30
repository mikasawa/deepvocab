import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vite-plus/test';
import { formatValue } from '@/eye/format';
import { Pane } from '@/eye/pane';
import { SceneDirector } from '@/eye/scene-director';
import { buildShot, projectLook, SCENE_TRIALS, sceneTrial } from '@/eye/scene-trials';
import {
  countSwitches,
  sampleTrack,
  schmitt,
  springTrack,
  tremblingEdge,
} from '@/eye/specimens/motion';
import { EYE_TRIAL_BY_ID, EYE_TRIALS } from '@deepvocab/core/data/eye-trials';
import { EN_EYE } from '@deepvocab/core/i18n/eye/en';
import { EYE_ROUNDS, weakerValue, type EyeRound } from '@deepvocab/core/lib/eye-test';

type Trial = (typeof EYE_TRIALS)[number];
const roundOf = (trial: Trial, variation: EyeRound['variation'] = [0.3, 0.6, 0.8]): EyeRound => ({
  index: 1,
  trialId: trial.id,
  kind: trial.kind,
  answer: 'a',
  values: { a: trial.better, b: trial.obvious },
  variation,
});
const trialOf = (id: string): Trial => {
  const trial = EYE_TRIALS.find((t) => t.id === id);
  if (!trial) throw new Error(`Unknown trial ${id}`);
  return trial;
};

describe('scene rounds', () => {
  const scenes = EYE_TRIALS.filter((t) => t.kind === 'scene');

  it('use the atlas scene of the same term, one mapping per trial', () => {
    expect(Object.keys(SCENE_TRIALS).toSorted()).toEqual(scenes.map((t) => t.id).toSorted());
  });

  it.each(scenes.map((t) => [t.id, t] as const))(
    '%s: both sides share camera and time, and the better one has no defect',
    async (_, trial) => {
      const round = roundOf(trial);
      const scene = await sceneTrial(round)?.load();
      if (!scene) throw new Error('No scene');
      expect(scene.id).toBe(trial.id);
      const { a, b, defect, ...better } = buildShot(scene, round, trial.better);
      const { a: a2, b: b2, defect: defect2, ...weaker } = buildShot(scene, round, trial.obvious);
      expect(weaker).toEqual(better);
      expect(defect).toBeCloseTo(0);
      // Exactly one uniform tells the two sides apart.
      const changed = [a !== a2, b !== b2, defect !== defect2].filter(Boolean);
      expect(changed).toHaveLength(1);
      expect(defect2).toBeGreaterThanOrEqual(0);
      expect(defect2).toBeLessThanOrEqual(1);
    },
  );

  it('point at a spot inside the frame on desktop and on a phone', async () => {
    for (const trial of scenes) {
      for (const variation of [
        [0, 0, 0],
        [0.99, 0.99, 0.99],
      ] as const) {
        const round = roundOf(trial, variation);
        const scene = await sceneTrial(round)?.load();
        if (!scene) throw new Error('No scene');
        for (const aspect of [718 / 692, 390 / 278]) {
          const look = projectLook(round, buildShot(scene, round, trial.better), aspect);
          if (!look) continue;
          expect(look.x - look.r, trial.id).toBeGreaterThan(0);
          expect(look.x + look.r, trial.id).toBeLessThan(100);
          expect(look.y, trial.id).toBeGreaterThan(5);
          expect(look.low, trial.id).toBeLessThan(105);
        }
      }
    }
  });
});

describe('motion rounds', () => {
  it('switch once each way with a dead zone and more often without one', () => {
    const trial = trialOf('hysteresis');
    for (let phase = 0; phase < 1; phase += 0.05) {
      const edge = tremblingEdge(7, phase);
      expect(countSwitches(schmitt(edge, trial.better))).toBe(2);
      for (let round = trial.from; round <= EYE_ROUNDS; round++) {
        const switches = countSwitches(schmitt(edge, weakerValue(trial, round)));
        expect(switches).toBeGreaterThan(2);
        // WCAG 2.3.1: never more than three flashes, six switches, in a second.
        expect(switches / edge.seconds).toBeLessThan(6);
      }
    }
  });

  it('loop without a jump', () => {
    const track = springTrack({
      seconds: 4,
      cues: [
        { at: 0, target: 1 },
        { at: 2, target: 0 },
      ],
      period: 0.6,
      damping: 0.2,
      keep: 1,
    });
    const step = Math.abs(sampleTrack(track, 4 + 1 / 120) - sampleTrack(track, 4 - 1 / 120));
    expect(step).toBeLessThan(0.02);
    expect(sampleTrack(track, -1)).toBeCloseTo(sampleTrack(track, 3));
  });
});

describe('panes before an answer', () => {
  const director = new SceneDirector(undefined);
  const markup = (round: EyeRound, side: 'a' | 'b') => {
    const trial = EYE_TRIAL_BY_ID.get(round.trialId);
    if (!trial) throw new Error('No trial');
    return renderToStaticMarkup(
      createElement(Pane, {
        side,
        round,
        trial,
        director,
        copy: EN_EYE,
        bcp47: 'en',
        dark: false,
        still: true,
        epoch: 0,
        ready: true,
        onPick: () => {},
      }),
    );
  };

  it('differ only in their neutral label and the specimen itself', () => {
    for (const trial of EYE_TRIALS) {
      const round = roundOf(trial);
      const [a, b] = [markup(round, 'a'), markup(round, 'b')];
      for (const html of [a, b]) {
        expect(html).not.toMatch(/data-mark|data-picked|better|weaker|wrong/i);
        expect(html).not.toContain(trial.id);
      }
      if (trial.kind === 'scene') {
        expect(a.replace(EN_EYE.optionA, '')).toBe(b.replace(EN_EYE.optionB, ''));
      } else {
        expect(a, trial.id).not.toBe(b.replace(EN_EYE.optionB, EN_EYE.optionA));
      }
    }
  });
});

describe('formatValue', () => {
  it('writes units the way each language does', () => {
    expect(formatValue(trialOf('apca-perceptual-contrast'), 74.6, 'en')).toBe('Lc 75');
    expect(formatValue(trialOf('visual-hierarchy'), 1.25, 'de')).toBe('1,3×');
    expect(formatValue(trialOf('fresnel'), 40, 'en')).toBe('40%');
    expect(formatValue(trialOf('fresnel'), 40, 'de')).toMatch(/^40\s%$/);
    expect(formatValue(trialOf('bevel-edges'), 5.9, 'ru')).toMatch(/^5,9\sмм$/);
    expect(formatValue(trialOf('concentric-border-radius'), -0, 'en')).toBe('0 px');
  });
});
