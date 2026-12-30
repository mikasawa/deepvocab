import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { SHELF_COPY } from '@deepvocab/core/i18n/shelf';
import { ArrowIcon } from '@/components/layout/actions';
import type { Atlas } from '@/components/layout/use-atlas';
import { WordSlots } from '@/components/specimens/shared/slots';
import { NARROW, useMedia } from '@/lib/media';
import { How } from './how';
import { nameLengths } from './name-lengths';
import { Say } from './say';
import { Stage } from './stage';
import { useSwipe } from './use-swipe';
import { WalkBar } from './walk';

/** One entry of the dictionary: the word, what it means, the live specimen, and the line to give to an AI. */
export function WordPage({ app }: { app: Atlas }) {
  const { term, locale } = app;
  const narrow = useMedia(NARROW);
  const page = useRef<HTMLElement>(null);
  const latest = useRef(app);
  const [caption, setCaption] = useState<HTMLElement | null>(null);
  const [tuning, setTuning] = useState<HTMLElement | null>(null);
  const slots = useMemo(() => ({ caption, tuning }), [caption, tuning]);
  const [how, setHow] = useState(false);
  useLayoutEffect(() => {
    latest.current = app;
  }, [app]);
  useSwipe(
    page,
    useCallback((delta: 1 | -1) => latest.current.step(delta), []),
  );
  // Back and Forward too; closing a panel over the word is not an arrival
  useLayoutEffect(() => {
    if (term.id) window.scrollTo(0, 0);
  }, [term.id]);
  const [opened] = useState(term.id);
  return (
    <>
      <main className="word" id="content" ref={page} aria-labelledby="word-name">
        {narrow && (
          <button type="button" className="word-back" onClick={() => app.showIndex()}>
            <ArrowIcon back />
            {SHELF_COPY[locale].all}
          </button>
        )}
        <h1
          className="word-name"
          id="word-name"
          lang="en"
          tabIndex={-1}
          style={nameLengths(term.term)}
        >
          {term.term}
        </h1>
        {/* The arrow keys leave the focus where it is, so the new word has to be said aloud. */}
        <span className="unseen" role="status" lang="en">
          {opened !== term.id && term.term}
        </span>
        <p className="word-meaning">
          {term.label && <b>{term.label}.</b>} {term.summary}
        </p>
        <WordSlots value={slots}>
          <Stage app={app} narrow={narrow} />
        </WordSlots>
        <Say app={app} caption={setCaption} how={how} setHow={setHow} />
        <How app={app} open={how} tuning={setTuning} />
      </main>
      {narrow && <WalkBar app={app} />}
    </>
  );
}
