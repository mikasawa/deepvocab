import { useEffect, useLayoutEffect, useRef } from 'react';
import { PATH_BY_ID } from '@deepvocab/core/data/paths';
import { Footer } from '@/components/layout/footer';
import { askAgain } from '@/components/layout/ask-again';
import { useAtlas, type Atlas } from '@/components/layout/use-atlas';
import { useScrollMemory } from '@/components/layout/use-scroll-memory';
import { useShelf } from '@/components/layout/use-shelf';
import { PackPage } from '@/components/pages/pack-page';
import { ProofsPage } from '@/components/pages/proofs-page';
import { RecipePage, RecipesPage } from '@/components/pages/recipes-page';
import { ListPlace } from '@/components/word/list-place';
import { WordPage } from '@/components/word/word-page';
import { NARROW, useMedia } from '@/lib/media';
import type { Shelf } from '@/shelf/shelf';

/** Controls that already use the arrow keys. */
const ARROWS_TAKEN = '.stage, [role="slider"], [role="listbox"], pre';

/**
 * Escape steps back, the arrows walk from word to word, and a slash goes to the
 * question. No letters: dictation and a slip of the hand would set them off.
 */
function useShortcuts(atlas: Atlas, shelf: Shelf) {
  const latest = useRef(atlas);
  useLayoutEffect(() => {
    latest.current = atlas;
  }, [atlas]);

  useEffect(() => {
    function handle(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing || e.defaultPrevented) return;
      const app = latest.current;
      const target = e.target instanceof HTMLElement ? e.target : null;
      if (e.key === 'Escape') {
        if (app.sheet) app.close();
        else if (app.query) app.search('');
        else if (!app.index && matchMedia(NARROW).matches) app.showIndex();
        else target?.blur();
        e.preventDefault();
        return;
      }
      if (target?.matches('input, textarea, select') || target?.isContentEditable) return;
      if (app.sheet) return;
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (e.key === '/') askAgain(app, shelf);
      else if (step && !app.index && !target?.closest(ARROWS_TAKEN)) app.step(step);
      else return;
      e.preventDefault();
    }
    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  }, [shelf]);
}

/**
 * Focus goes to the name of the word that opened, unless whatever was used is
 * still there: somebody walking down the list, or stepping with the arrow keys,
 * keeps their place. Back in the list, it goes to the word they came from.
 */
function useArrival({ index, termId }: Atlas, shelf: Shelf) {
  const at = useRef({ index, termId });
  useLayoutEffect(() => {
    const from = at.current;
    if (from.index === index && from.termId === termId) return;
    at.current = { index, termId };
    const held = document.activeElement;
    if (held && held !== document.body && held.getClientRects().length) return;
    if (index) shelf.focusWord(from.termId);
    else document.getElementById('word-name')?.focus({ preventScroll: true });
  }, [index, termId, shelf]);
}

function Shown({ app }: { app: Atlas }) {
  const { sheet } = app;
  if (sheet?.kind === 'ab') return <ProofsPage app={app} />;
  if (sheet?.kind === 'pack') return <PackPage app={app} />;
  if (sheet) {
    const route = PATH_BY_ID.get(sheet.id ?? '');
    return route ? (
      <RecipePage key={route.id} app={app} route={route} />
    ) : (
      <RecipesPage app={app} />
    );
  }
  return app.index ? <ListPlace /> : <WordPage app={app} />;
}

export function App() {
  const app = useAtlas();
  const shelf = useShelf(app);
  useShortcuts(app, shelf);
  useArrival(app, shelf);
  // after the shelf has put the list on the page, or there is nothing to scroll
  useScrollMemory(app.index && !app.sheet);
  // the window has grown wide enough for a word beside the list
  const { index, sheet, term, select } = app;
  const narrow = useMedia(NARROW);
  useEffect(() => {
    if (index && !narrow && !sheet) select(term);
  });
  return (
    <div className="app">
      <Shown app={app} />
      <Footer app={app} />
    </div>
  );
}
