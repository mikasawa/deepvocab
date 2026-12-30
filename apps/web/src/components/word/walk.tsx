import { ArrowIcon } from '@/components/layout/actions';
import type { Atlas } from '@/components/layout/use-atlas';
import { Picture } from '@/components/picture/picture';
import { isPlainClick } from '@/lib/plain-click';

function useWalk(app: Atlas, delta: 1 | -1) {
  const term = app.neighbour(delta);
  return {
    term,
    link: {
      href: app.hrefOf(term.id),
      onClick: (event: React.MouseEvent) => {
        if (!isPlainClick(event)) return;
        event.preventDefault();
        app.step(delta);
      },
    },
  };
}

/** At the thumb on a phone, where the list is a page away: the word before and the word after. */
export function WalkBar({ app }: { app: Atlas }) {
  const { copy, theme } = app;
  const previous = useWalk(app, -1);
  const next = useWalk(app, 1);
  return (
    <nav className="walk-bar" aria-label={copy.word.walk}>
      <a {...previous.link} aria-label={`${copy.word.previous}: ${previous.term.term}`}>
        <ArrowIcon back />
      </a>
      <a {...next.link} aria-label={`${copy.word.next}: ${next.term.term}`}>
        <Picture term={next.term} side="after" theme={theme} sizes="180px" />
        <b lang="en">{next.term.term}</b>
        <ArrowIcon />
      </a>
    </nav>
  );
}
