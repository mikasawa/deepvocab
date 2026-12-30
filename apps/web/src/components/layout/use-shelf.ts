import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { TERM_BY_ID } from '@deepvocab/core/data/domains';
import { tPath } from '@deepvocab/core/i18n/types';
import { Shelf, type Found, type ShelfEvents } from '@/shelf/shelf';
import { quote } from './term-meta';
import type { Atlas } from './use-atlas';

const NOTHING: ShelfEvents = { search() {}, locale() {}, theme() {} };
/** The shelf is part of the page, so there is one, whatever React does. */
let only: Shelf | undefined;

/** Keeps the column of words in step with the atlas, and the atlas with it. */
export function useShelf(app: Atlas): Shelf {
  const [shelf] = useState(() => (only ??= new Shelf(NOTHING)));
  const { results, matchedPhrase, matchedRoute, pack, searching } = app;
  const found = useMemo((): Found | undefined => {
    if (!searching) return undefined;
    return {
      ids: results.map(({ id }) => id),
      phrases: new Map([...matchedPhrase].map(([id, text]) => [id, quote(pack.locale, text)])),
      recipe: matchedRoute && { id: matchedRoute.id, title: tPath(matchedRoute, pack).title },
    };
  }, [searching, results, matchedPhrase, matchedRoute, pack]);

  useLayoutEffect(() => {
    shelf.listen({
      search: app.search,
      locale: app.setLocale,
      theme: app.toggleTheme,
      go(to) {
        if ('word' in to) {
          const term = TERM_BY_ID.get(to.word);
          if (term) app.visit(term);
          return Boolean(term);
        }
        if (to.way === 'recipes') app.open({ kind: 'routes' });
        else if (to.way === 'recipe') app.open({ kind: 'routes', id: matchedRoute?.id });
        else if (to.way === 'pack') app.open({ kind: 'pack' });
        else return false;
        return true;
      },
    });
  });
  const { locale, index, termId, query, theme, ids, carry, sheet } = app;
  useLayoutEffect(() => {
    shelf.stand(index && !sheet ? 'index' : 'word');
  }, [shelf, index, sheet]);
  const current = sheet
    ? { routes: 'recipes', pack: 'pack', ab: undefined }[sheet.kind]
    : index
      ? undefined
      : termId;
  useEffect(() => {
    shelf.update({
      locale,
      current,
      query,
      found,
      dark: theme === 'dark',
      packed: ids.length,
      carry,
    });
  }, [shelf, locale, current, query, found, theme, ids.length, carry]);
  return shelf;
}
