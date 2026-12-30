import {
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { EN_PACK, getCachedLocalePack } from '@deepvocab/core/i18n/loader';
import type { SpecimenProps } from '@/components/specimens/types';
import { clamp } from './canvas-kit';
import { Caption, Tuning } from './slots';
// oxlint-disable-next-line import/no-unassigned-import -- Vite injects this shared stylesheet.
import '../specimens.css';

interface SplitStageProps extends SpecimenProps {
  domain: 'graphics' | 'design' | 'gamefeel' | 'motion' | 'audio';
  /** The same drawing twice: what is wrong on the left of the line, put right on the right. */
  before: ReactNode;
  after: ReactNode;
  /** What each side is, in two or three words. */
  beforeLabel?: string;
  afterLabel?: string;
  /** Said under the prompt instead of "Drag the line to compare." */
  caption?: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** One line of controls under the drawing, or nothing. */
  children?: ReactNode;
  /** Finer settings, shown inside "How it works". */
  tuning?: ReactNode;
}

/** Two versions of one drawing under a line you drag, as on the 3D scenes. Both sides stay live. */
export function SplitStage({
  domain,
  before,
  after,
  beforeLabel,
  afterLabel,
  caption,
  className = '',
  style,
  children,
  tuning,
  locale,
  theme,
}: SplitStageProps) {
  const chrome = (getCachedLocalePack(locale) ?? EN_PACK).ui.scene;
  const stage = useRef<HTMLDivElement>(null);
  const [split, setSplit] = useState(0.5);
  const id = useId();
  const names = [beforeLabel ?? chrome.before, afterLabel ?? chrome.after] as const;
  const percent = Math.round(split * 100);

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = stage.current?.getBoundingClientRect();
    if (box?.width) setSplit(clamp((event.clientX - box.left) / box.width));
  }
  function onKeyDown(event: KeyboardEvent) {
    const by = event.shiftKey ? 0.1 : 0.05;
    if (event.key === 'ArrowLeft') setSplit((at) => clamp(at - by));
    else if (event.key === 'ArrowRight') setSplit((at) => clamp(at + by));
    else if (event.key === 'Home') setSplit(0);
    else if (event.key === 'End') setSplit(1);
    else return;
    event.preventDefault();
  }

  return (
    <div className="dv-specimen" data-domain={domain} data-theme={theme} lang={locale}>
      <div
        ref={stage}
        className={`dv-specimen-stage dv-split ${className}`}
        style={{ ...style, '--split': `${split * 100}%` } as CSSProperties}
      >
        <div className="dv-side" data-side="before" id={`${id}b`}>
          {before}
        </div>
        <div className="dv-side" data-side="after" id={`${id}a`}>
          {after}
        </div>
        {split >= 0.08 && <span className="pl-tag pl-tb">{names[0]}</span>}
        {split <= 0.92 && <span className="pl-tag pl-ta">{names[1]}</span>}
        <div
          className="dv-line"
          role="slider"
          tabIndex={0}
          aria-label={names.join(' / ')}
          aria-controls={`${id}b ${id}a`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-valuetext={`${names[0]} ${percent} %, ${names[1]} ${100 - percent} %`}
          onPointerDown={(event) => {
            if (event.button !== 0 || !event.isPrimary) return;
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={onPointerMove}
          onKeyDown={onKeyDown}
        >
          <span className="knob" />
        </div>
      </div>
      <Caption>{caption ?? chrome.compare}</Caption>
      {tuning && <Tuning>{tuning}</Tuning>}
      {children && <div className="dv-specimen-controls">{children}</div>}
    </div>
  );
}
