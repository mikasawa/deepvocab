import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import type { EyeTrial } from '@deepvocab/core/data/eye-trials';
import type { EyeCopy } from '@deepvocab/core/i18n/eye/en';
import type { EyeRound, EyeSide } from '@deepvocab/core/lib/eye-test';
import { formatValue } from './format';
import type { SceneDirector } from './scene-director';
import {
  AlignmentSpecimen,
  ColorSpecimen,
  ContrastSpecimen,
  ElevationSpecimen,
  FiguresSpecimen,
  HierarchySpecimen,
  RadiusSpecimen,
} from './specimens/interface-specimens';
import {
  NeedleSpecimen,
  RecorderSpecimen,
  WindowSpecimen,
  type MotionSpecimenProps,
} from './specimens/motion-specimens';

const SPECIMENS: Readonly<Record<string, React.ComponentType<MotionSpecimenProps>>> = {
  'concentric-border-radius': RadiusSpecimen,
  'optical-alignment': AlignmentSpecimen,
  'tabular-numerals': FiguresSpecimen,
  'apca-perceptual-contrast': ContrastSpecimen,
  'visual-hierarchy': HierarchySpecimen,
  'tonal-layering': ElevationSpecimen,
  'oklch-color-space': ColorSpecimen,
  'spring-damper': NeedleSpecimen,
  'interruptible-transitions': RecorderSpecimen,
  hysteresis: WindowSpecimen,
};

export type Mark = 'better' | 'wrong';

export interface PaneProps {
  side: EyeSide;
  round: EyeRound;
  trial: EyeTrial;
  director: SceneDirector;
  copy: EyeCopy;
  bcp47: string;
  dark: boolean;
  still: boolean;
  epoch: number;
  ready: boolean;
  /** Present once the round is answered. */
  reveal?: {
    picked: boolean;
    mark?: Mark;
    /** Where the difference is, in percent of the frame. */
    look?: { x: number; y: number; r: number; low: number };
    /** The weaker side only: 0 as asked, 1 healed. */
    share?: number;
    onShare: (share: number) => void;
    /** Slow machines step between the two finished pictures. */
    step: number | 'any';
    numbers: boolean;
  };
  onPick: (side: EyeSide) => void;
}

function MarkIcon({ mark }: { mark: Mark }) {
  return (
    <svg className={`eye-mark is-${mark}`} viewBox="-1 -1 42 42" aria-hidden="true">
      <circle cx="20" cy="20" r="20" />
      <path d={mark === 'better' ? 'M12 20.5l5.6 5.6L28.4 14.6' : 'M14 14l12 12M26 14L14 26'} />
    </svg>
  );
}

export function Pane(props: PaneProps) {
  const { side, round, trial, director, copy, bcp47, ready, reveal, onPick } = props;
  const canvas = useRef<HTMLCanvasElement>(null);
  const isScene = round.kind === 'scene';
  const own = round.values[side];
  const healed = round.values[round.answer];
  const share = reveal?.share ?? 0;
  const value = share === 1 ? healed : own + (healed - own) * share;
  const isWeaker = side !== round.answer;

  useLayoutEffect(() => {
    if (!isScene) return undefined;
    director.attach(side, canvas.current);
    return () => director.attach(side, null);
  }, [director, side, isScene]);

  useLayoutEffect(() => {
    if (isScene && isWeaker && reveal) director.setPreview(round, value);
  }, [director, round, isScene, isWeaker, reveal, value]);

  const Specimen = SPECIMENS[round.trialId];
  const low: (CSSProperties & { '--low': number }) | undefined = reveal?.look && {
    '--low': reveal.look.low / 100,
  };
  const label = side === 'a' ? copy.optionA : copy.optionB;
  // Stored pictures are not made at the round's own values, so a number would be wrong.
  const shown = reveal?.numbers
    ? formatValue(trial, value, bcp47)
    : share < 1
      ? label
      : copy.better;
  return (
    <div
      className="eye-pane"
      data-picked={reveal?.picked || undefined}
      data-mark={reveal?.mark}
      style={low}
    >
      <div
        className="eye-picture"
        data-ready={ready || undefined}
        data-lifted={(!isScene && reveal && true) || undefined}
      >
        {isScene ? (
          <canvas ref={canvas} />
        ) : (
          Specimen && (
            <Specimen
              value={value}
              view={round.variation}
              sample={copy.sample}
              dark={props.dark}
              revealed={Boolean(reveal)}
              epoch={props.epoch}
              still={props.still}
            />
          )
        )}
      </div>
      {reveal?.look && (
        <span
          className="eye-look"
          style={
            {
              left: `${reveal.look.x}%`,
              top: `calc(${reveal.look.y}% - var(--lift))`,
              width: `${reveal.look.r * 2}%`,
            } satisfies CSSProperties
          }
        />
      )}
      {reveal?.mark && <MarkIcon mark={reveal.mark} />}
      {reveal ? (
        <div className="eye-foot">
          {reveal.picked && <span className="sr">{copy.yourPick}</span>}
          {reveal.numbers && (
            <span className="eye-value">
              <span>{copy.trials[round.trialId].param}</span>
              <b>{shown}</b>
            </span>
          )}
          {isWeaker ? (
            <input
              type="range"
              min="0"
              max="1"
              step={reveal.step}
              value={share}
              aria-label={copy.drag}
              title={copy.drag}
              aria-valuetext={shown}
              onChange={(e) => reveal.onShare(Number(e.target.value))}
            />
          ) : (
            <span className="eye-better">{copy.better}</span>
          )}
        </div>
      ) : (
        <button
          type="button"
          className="eye-pick"
          aria-label={label}
          disabled={!ready}
          // Answer on contact: waiting for the release makes the game feel late.
          onPointerDown={(e) => {
            if (e.button === 0 && e.pointerType === 'mouse') onPick(side);
          }}
          onClick={() => onPick(side)}
        />
      )}
    </div>
  );
}
