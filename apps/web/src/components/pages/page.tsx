import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { SHELF_COPY } from '@deepvocab/core/i18n/shelf';
import { ArrowIcon } from '@/components/layout/actions';
import type { Atlas } from '@/components/layout/use-atlas';
import { nameLengths } from '@/components/word/name-lengths';
import { NARROW, useMedia } from '@/lib/media';

interface PageProps {
  app: Atlas;
  name: string;
  lead?: ReactNode;
  /** One level up, when that is not the list of words. */
  up?: { label: string; go: () => void };
  children: ReactNode;
}

/** A page beside the words: its name, one line about it, and what is on it. */
export function Page({ app, name, lead, up, children }: PageProps) {
  const narrow = useMedia(NARROW);
  const heading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    const held = document.activeElement;
    if (!held || held === document.body) heading.current?.focus({ preventScroll: true });
  }, []);
  const back =
    up ?? (narrow ? { label: SHELF_COPY[app.locale].all, go: () => app.showIndex() } : undefined);
  return (
    <main className="word" id="content">
      {back && (
        <button type="button" className="word-back" onClick={back.go}>
          <ArrowIcon back />
          {back.label}
        </button>
      )}
      <h1 className="word-name" style={nameLengths(name)} ref={heading} tabIndex={-1}>
        {name}
      </h1>
      {lead && <p className="word-meaning">{lead}</p>}
      {children}
    </main>
  );
}
