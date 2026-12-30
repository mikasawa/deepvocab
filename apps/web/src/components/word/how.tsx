import { Suspense, lazy, useEffect, useRef, type Ref } from 'react';
import { AB_PROOF_BY_TERM } from '@deepvocab/core/data/ab-proofs';
import { getRelatedTerms, TERM_BY_ID } from '@deepvocab/core/data/domains';
import { SPECIMEN_BY_ID } from '@deepvocab/core/data/specimens';
import { tSpecimen } from '@deepvocab/core/i18n/types';
import type { Atlas } from '@/components/layout/use-atlas';
import { isPlainClick } from '@/lib/plain-click';

const AbProofWords = lazy(async () => ({
  default: (await import('@/components/ab/ab-proof-stage')).AbProofWords,
}));

interface HowProps {
  app: Atlas;
  open: boolean;
  /** Where the specimen puts its finer settings. */
  tuning: Ref<HTMLDivElement>;
}

/** For those who ask: how it works, when to leave it alone, and the words around it. */
export function How({ app, open, tuning }: HowProps) {
  const { term, copy, pack } = app;
  const box = useRef<HTMLDivElement>(null);
  const was = useRef(open);
  useEffect(() => {
    if (was.current === open) return;
    was.current = open;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (open)
      box.current?.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' });
  }, [open]);
  const specimen = SPECIMEN_BY_ID.get(term.specimenId);
  const math = specimen && tSpecimen(specimen, pack).physicsNote;
  const base = TERM_BY_ID.get(term.id);
  const related = base ? getRelatedTerms(base) : [];
  const proof = AB_PROOF_BY_TERM.get(term.id);
  if (proof && app.stageView === 'ab')
    return (
      <div className="how" ref={box} hidden={!open}>
        <Suspense fallback={null}>
          <AbProofWords proof={proof} copy={copy.ab} />
        </Suspense>
      </div>
    );
  return (
    <div className="how" ref={box} hidden={!open}>
      <div>
        <p>{term.explanation}</p>
        <p>
          <b>{copy.word.pitfall}.</b> {term.pitfall}
        </p>
        {math && (
          <p>
            <b>{copy.word.math}.</b> {math}
          </p>
        )}
      </div>
      <div>
        <div ref={tuning} />
        {related.length > 0 && (
          <p className="nearby">
            <b>{copy.word.related}</b>
            {related.map((other) => (
              <a
                key={other.id}
                lang="en"
                href={app.hrefOf(other.id)}
                onClick={(event) => {
                  if (!isPlainClick(event)) return;
                  event.preventDefault();
                  app.visit(other);
                }}
              >
                {other.term}
              </a>
            ))}
          </p>
        )}
        {term.aliases?.length ? (
          <p>
            <b>{copy.word.aliases}</b> <span lang="en">{term.aliases.join(', ')}</span>
          </p>
        ) : null}
        {proof && (
          <button type="button" className="link" onClick={() => app.setStageView('ab')}>
            {proof.kind === 'image' ? copy.word.proofImages : copy.word.proof}
          </button>
        )}
      </div>
    </div>
  );
}
