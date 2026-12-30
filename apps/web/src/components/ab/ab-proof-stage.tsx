import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import {
  abAsset,
  AB_FRAME,
  splitAbLine,
  type AbProof,
  type AbSide,
} from '@deepvocab/core/data/ab-proofs';
import type { AbCopy } from '@deepvocab/core/i18n/en';
import { interpolate } from '@deepvocab/core/lib/i18n';
import { assetUrl } from '@/lib/assets';
import { HAS_ROUND_RECT } from '@/lib/round-rect';
// oxlint-disable-next-line import/no-unassigned-import -- Styles load with the lazy proof stage.
import './ab-proof.css';

const proofAsset = (proof: AbProof, side: AbSide, ext: 'webp' | 'html') =>
  assetUrl(abAsset(proof, side, ext));

type Mode = 'split' | AbSide;

/**
 * What the scored apps need from the browser. They stay exactly as they were scored, so where
 * something is missing the pair is shown by its captures: Bloom would stop drawing without the
 * two canvas methods, and without the canvas filter (Safari) its control would glow unblurred.
 */
const NEEDS: Readonly<Record<string, () => boolean>> = {
  bloom: () =>
    HAS_ROUND_RECT &&
    ['createConicGradient', 'filter'].every((name) => name in CanvasRenderingContext2D.prototype) &&
    CSS.supports('width', '1cqw'),
  dark: () => CSS.supports('color', 'oklch(0.5 0 0)'),
  tonal: () => CSS.supports('color', 'oklch(0.5 0 0)'),
  tabular: () => CSS.supports('color', 'color-mix(in srgb, red, blue)'),
};
const runsLive = (proof: AbProof) => proof.kind === 'interactive' && (NEEDS[proof.id]?.() ?? true);

/** Largest 16:9 box that fits the viewport area above the deck. */
function useFit() {
  const view = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = view.current;
    if (!el) return undefined;
    const measure = () => {
      const { width, height } = el.getBoundingClientRect();
      const w = Math.floor(Math.min(width, (height * 16) / 9));
      setSize((prev) => (prev.w === w ? prev : { w, h: Math.round((w * 9) / 16) }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { view, size };
}

function SplitCompare({
  proof,
  copy,
  pos,
  setPos,
}: {
  proof: AbProof;
  copy: AbCopy;
  pos: number;
  setPos: (next: number) => void;
}) {
  const [drag, setDrag] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  // Curtain position as a CSS variable: clip-path and the rule read it directly.
  useLayoutEffect(() => {
    root.current?.style.setProperty('--pos', pos + '%');
  }, [pos]);
  const at = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setPos(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)));
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 2;
    const next =
      e.key === 'ArrowLeft'
        ? pos - step
        : e.key === 'ArrowRight'
          ? pos + step
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? 100
              : undefined;
    if (next === undefined) return;
    e.preventDefault();
    setPos(Math.min(100, Math.max(0, next)));
  };
  return (
    <div
      ref={root}
      className={'ab-split' + (drag ? ' drag' : '')}
      role="slider"
      tabIndex={0}
      aria-label={copy.compare}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pos)}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        setDrag(true);
        at(e);
      }}
      onPointerMove={(e) => {
        if (drag) at(e);
      }}
      onPointerUp={() => setDrag(false)}
      onPointerCancel={() => setDrag(false)}
      onKeyDown={onKey}
    >
      <img src={proofAsset(proof, 'before', 'webp')} alt={copy.plainTag} draggable={false} />
      <img
        className="ab-after"
        src={proofAsset(proof, 'after', 'webp')}
        alt={copy.deepTag}
        draggable={false}
      />
      <span className="ab-rule" aria-hidden="true">
        <span className="knob" />
      </span>
      <span className="pl-tag pl-tb" aria-hidden="true">
        {copy.plainTag}
      </span>
      <span className="pl-tag pl-ta" aria-hidden="true">
        {copy.deepTag}
      </span>
    </div>
  );
}

/** A real proof app, rendered at its native 1280×720 and scaled to fit the stage. */
function LiveFrame({
  proof,
  side,
  scale,
  copy,
}: {
  proof: AbProof;
  side: AbSide;
  scale: number;
  copy: AbCopy;
}) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className={'ab-live' + (loaded ? ' on' : '')}>
      <img
        className="ab-poster"
        src={proofAsset(proof, side, 'webp')}
        alt=""
        aria-hidden="true"
        draggable={false}
      />
      <div
        className="ab-scaler"
        style={{
          width: AB_FRAME.width,
          height: AB_FRAME.height,
          transform: `scale(${scale})`,
        }}
      >
        <iframe
          src={proofAsset(proof, side, 'html')}
          title={`${proof.title}. ${side === 'before' ? copy.plainTag : copy.deepTag}`}
          width={AB_FRAME.width}
          height={AB_FRAME.height}
          sandbox="allow-scripts"
          scrolling="no"
          onLoad={() => setLoaded(true)}
        />
      </div>
      {!loaded && <span className="ab-loading">{copy.loading}</span>}
    </div>
  );
}

/**
 * The word's A/B pair in place of its specimen: a line to drag over the two captures, or, for
 * apps, either of them running. What each was told stands in "How it works" (`AbProofWords`).
 */
export function AbProofStage({
  proof,
  copy,
  label,
}: {
  proof: AbProof;
  copy: AbCopy;
  label: string;
}) {
  const live = runsLive(proof);
  const [mode, setMode] = useState<Mode>('split');
  const [pos, setPos] = useState(50);
  const { view, size } = useFit();
  const modes: readonly (readonly [Mode, string])[] = [
    ['split', copy.split],
    ['before', copy.plainTag],
    ['after', copy.deepTag],
  ];
  return (
    <div className="plate ab-plate" role="group" aria-label={`${proof.title}. ${label}`}>
      <div className="ab-view" ref={view}>
        <div className="ab-media" style={size.w ? { width: size.w, height: size.h } : undefined}>
          {mode === 'split' ? (
            <SplitCompare proof={proof} copy={copy} pos={pos} setPos={setPos} />
          ) : (
            <LiveFrame
              key={mode}
              proof={proof}
              side={mode}
              scale={size.w / AB_FRAME.width}
              copy={copy}
            />
          )}
        </div>
      </div>
      {(live || proof.score) && (
        <div className="ab-deck">
          {live && (
            <div className="choice" role="group" aria-label={label}>
              {modes.map(([id, name]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={mode === id}
                  onClick={() => setMode(id)}
                >
                  {name}
                </button>
              ))}
            </div>
          )}
          {proof.score && <p>{interpolate(copy.score, { ...proof.score })}</p>}
        </div>
      )}
    </div>
  );
}

/** What both models were told, what only one was told, and what the judge said. */
export function AbProofWords({ proof, copy }: { proof: AbProof; copy: AbCopy }) {
  const [pre, hit, post] = splitAbLine(proof);
  const ext = runsLive(proof) ? 'html' : 'webp';
  return (
    <>
      <div>
        <p>
          <b>{copy.basePrompt}.</b> <span lang="en">{proof.basePrompt}</span>
        </p>
        {proof.plainLine && (
          <p>
            <b>{copy.plainLine}.</b> <span lang="en">{proof.plainLine}</span>
          </p>
        )}
        <p>
          <b>{copy.deepTag}.</b>{' '}
          <span lang="en">
            {pre}
            <mark>{hit}</mark>
            {post}
          </span>
        </p>
      </div>
      <div>
        {proof.verdict && proof.judge && (
          <p>
            <b>{interpolate(copy.verdict, { judge: proof.judge })}.</b>{' '}
            <span lang="en">{proof.verdict}</span>
          </p>
        )}
        {proof.kind === 'interactive' &&
          (['before', 'after'] as const).map((side) => (
            <a
              key={side}
              className="link"
              href={proofAsset(proof, side, ext)}
              target="_blank"
              rel="noopener"
            >
              {side === 'before' ? copy.openPlain : copy.openDeep}
            </a>
          ))}
      </div>
    </>
  );
}
