import { Suspense, lazy, useEffect, useRef, type CSSProperties, type RefObject } from 'react';
import { AB_PROOF_BY_TERM } from '@deepvocab/core/data/ab-proofs';
import { getTermPresentation } from '@deepvocab/core/data/presentation';
import { isStudio3DSpecimen } from '@deepvocab/core/types';
import type { Atlas } from '@/components/layout/use-atlas';
import { Picture } from '@/components/picture/picture';
import { isUnsplit } from '@/components/picture/pictures';
import { loadSpecimens } from './load-specimens';
import { PHONE_ROOM } from './room';

const VisualStage = lazy(async () => ({ default: (await loadSpecimens()).VisualStage }));
const AbProofStage = lazy(async () => ({
  default: (await import('@/components/ab/ab-proof-stage')).AbProofStage,
}));

/** The switch to the A/B proof may stand with the stage out of sight: bring back what it changed. */
function useInSight(stage: RefObject<HTMLElement | null>, view: string) {
  const shown = useRef(view);
  useEffect(() => {
    if (shown.current === view) return;
    shown.current = view;
    const el = stage.current;
    const box = el?.getBoundingClientRect();
    if (!el || !box || (box.top >= 0 && box.top < window.innerHeight / 2)) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ block: 'start', behavior: still ? 'instant' : 'smooth' });
  }, [stage, view]);
}

/** The specimen itself: live by default, or the word's A/B proof. */
export function Stage({ app, narrow }: { app: Atlas; narrow: boolean }) {
  const { term, theme, locale, copy } = app;
  const { kind, specimenId } = getTermPresentation(term);
  const stage = useRef<HTMLDivElement>(null);
  useInSight(stage, app.stageView);
  const proof = app.stageView === 'ab' ? AB_PROOF_BY_TERM.get(term.id) : undefined;
  // A scene takes a moment to compile, so its own stored render waits
  // underneath, out of focus: the small copy is enough for that.
  const poster = kind === '3d' && !proof && (
    <span
      className="poster"
      key={term.id}
      data-unsplit={isUnsplit(term.id) || undefined}
      aria-hidden="true"
    >
      {!isUnsplit(term.id) && (
        <Picture term={term} side="after" theme={theme} sizes="320px" eager />
      )}
      <Picture term={term} side="before" theme={theme} sizes="320px" eager />
    </span>
  );
  const room: CSSProperties & Record<'--room', string> = {
    '--room': isStudio3DSpecimen(specimenId) ? 'auto' : PHONE_ROOM[specimenId],
  };
  return (
    <div
      className="stage"
      data-kind={kind}
      data-view={proof ? 'ab' : 'live'}
      style={room}
      ref={stage}
    >
      {poster}
      <Suspense fallback={<div className="plate" />}>
        {proof ? (
          <AbProofStage key={proof.id} proof={proof} copy={copy.ab} label={copy.ab.title} />
        ) : (
          <VisualStage
            termName={term.term}
            specimenId={specimenId}
            kind={kind}
            locale={locale}
            theme={theme}
            compact={narrow}
            label={copy.word.specimen}
          />
        )}
      </Suspense>
    </div>
  );
}
