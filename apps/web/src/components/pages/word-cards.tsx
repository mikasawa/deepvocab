import type { VocabTerm } from '@deepvocab/core/types';
import { CloseIcon } from '@/components/layout/actions';
import type { Atlas } from '@/components/layout/use-atlas';
import { Picture } from '@/components/picture/picture';
import { flips, isUnsplit } from '@/components/picture/pictures';
import { isPlainClick } from '@/lib/plain-click';

/** A word's picture: without it on the left, with it on the right, where one picture can be cut in two. */
export function Pair({ app, term }: { app: Atlas; term: VocabTerm }) {
  const whole = flips(term) || isUnsplit(term.id);
  return (
    <span className="pair" data-cut={!whole || undefined} aria-hidden="true">
      <Picture term={term} side="after" theme={app.theme} sizes="640px" />
      {!whole && <Picture term={term} side="before" theme={app.theme} sizes="640px" />}
    </span>
  );
}

/** Words as pictures with a name under each. */
export function WordCards({
  app,
  terms,
  remove,
  className = '',
}: {
  app: Atlas;
  terms: readonly VocabTerm[];
  /** The name of the button that takes a word away, where that can be done. */
  remove?: string;
  className?: string;
}) {
  return (
    <ul className={`cards ${className}`} data-count={terms.length}>
      {terms.map((term) => (
        <li key={term.id}>
          <a
            href={app.hrefOf(term.id)}
            onClick={(event) => {
              if (!isPlainClick(event)) return;
              event.preventDefault();
              app.visit(term);
            }}
          >
            <Pair app={app} term={term} />
            <b lang="en">{term.term}</b>
          </a>
          {remove && (
            <button
              type="button"
              className="icon-btn"
              aria-label={`${remove} ${term.term}`}
              onClick={() => app.toggle(term.id)}
            >
              <CloseIcon />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
