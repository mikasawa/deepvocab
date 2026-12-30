import { REPO_URL } from '@/lib/assets';
import type { Atlas } from './use-atlas';

export function Footer({ app }: { app: Atlas }) {
  const { copy } = app;
  return (
    <footer className="foot">
      <button type="button" onClick={() => app.open({ kind: 'ab' })}>
        {copy.ab.title}
      </button>
      <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
        {copy.nav.source}
      </a>
    </footer>
  );
}
