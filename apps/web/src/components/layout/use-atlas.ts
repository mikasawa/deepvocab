/**
 * DeepVocab atlas state: one open word, instant multilingual search, the Prompt
 * Pack, the active locale pack and a stack of the other pages (recipes, pack, A/B
 * tests) that lives in `history.state` so Back closes them in order. Opening a
 * word from the list is a page of its own in the history; stepping to the next
 * one is not. A phone also has the list alone, which is `index`; on a wide
 * screen the list always stands beside a word.
 *
 * URL ⇄ state (see `@/lib/url-state`):
 *   /t/<term>/   /fix/<recipe>/
 *   anything else is the list, or its best answer on a wide screen; `#domain=…` starts at one discipline
 *   #q=…  #pack=…  #lang=ja
 * Original hash links still open: #term=…  #path=…  #lab=…  #view=routes  #view=pack
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ALL_TERMS, DOMAIN_BY_ID, TERM_BY_ID } from '@deepvocab/core/data/domains';
import { PATH_BY_ID } from '@deepvocab/core/data/paths';
import { recipePageTitle, termPageTitle } from '@deepvocab/core/data/share';
import { SPECIMEN_BY_ID } from '@deepvocab/core/data/specimens';
import { FAULTS } from '@deepvocab/core/data/faults';
import { searchWords } from '@/shelf/find';
import {
  EN_PACK,
  getCachedLocalePack,
  getLoadedLocalePacks,
  loadLocalePack,
} from '@deepvocab/core/i18n/loader';
import {
  LOCALE_META,
  tFault,
  tPath,
  tTerm,
  type LocalePack,
  type ResolvedTerm,
} from '@deepvocab/core/i18n/types';
import {
  readPackIds,
  readSavedTheme,
  resolveInitialLocale,
  resolveInitialTheme,
  savePreference,
  writePackIds,
} from '@/lib/preferences';
import { typedEarly } from '@/shelf/shelf';
import { assetUrl } from '@/lib/assets';
import { NARROW } from '@/lib/narrow';
import { normalizeText } from '@deepvocab/core/lib/search';
import { readUrlState, shareAddress, syncCanonical, writeUrlState } from '@/lib/url-state';
import { URL_LIMITS, type UrlState } from '@deepvocab/core/lib/url-state';
import type { Locale, VocabTerm } from '@deepvocab/core/types';

export type Sheet = { kind: 'pack' } | { kind: 'routes'; id?: string } | { kind: 'ab' };

/** What the stage shows: the live specimen, or the term's A/B proof. */
type StageView = 'live' | 'ab';

/** Entries we own carry this marker so manual hash edits can be told apart. */
interface HistoryEntry {
  dv: 1;
  sheets: Sheet[];
  /** How many pages we stacked above the word itself. */
  depth: number;
  /** Entries of one page share it: moving between them only opens and closes the stacked ones. */
  page: number;
  /** The word behind the stack: a recipe's address does not name it. */
  word?: string;
}

/** The word an entry was left on wins over an address that names none. */
function standingOn(state: State, at: HistoryEntry): State {
  const word = TERM_BY_ID.get(at.word ?? '');
  return { ...state, stack: at.sheets, ...(word && { termId: word.id, index: false }) };
}

function isEntry(value: unknown): value is HistoryEntry {
  return (
    typeof value === 'object' &&
    value !== null &&
    'dv' in value &&
    value.dv === 1 &&
    'sheets' in value &&
    Array.isArray(value.sheets)
  );
}
function entry(): HistoryEntry | undefined {
  const state: unknown = history.state;
  return isEntry(state) ? state : undefined;
}

let lastPage = Date.now();
/** Writes one of our entries: a new one with `push`, else over the current one. */
function record(change: Partial<HistoryEntry> & { sheets: Sheet[] }, push = false): HistoryEntry {
  const next: HistoryEntry = {
    dv: 1,
    depth: change.depth ?? 0,
    page: change.page ?? entry()?.page ?? ++lastPage,
    sheets: change.sheets,
    word: change.word,
  };
  if (push) history.pushState(next, '');
  else history.replaceState(next, '');
  return next;
}

const FALLBACK_TERM: VocabTerm = (() => {
  const t = TERM_BY_ID.get('motivated-lighting') ?? ALL_TERMS[0];
  if (!t) throw new Error('DeepVocab: empty dataset');
  return t;
})();

/** A common complaint shared in one language reads in the visitor's own. */
function inLanguage(query: string, locale: Locale): string {
  const pack = getCachedLocalePack(locale);
  const said = normalizeText(query);
  if (!said || !pack) return query;
  const fault = FAULTS.find(({ phrase }) => normalizeText(phrase) === said);
  return fault ? tFault(fault, pack).phrase : query;
}

const answerTo = (query: string, locale: Locale): VocabTerm | undefined =>
  searchWords(query, locale, getLoadedLocalePacks()).results[0];

function fromUrl(url: UrlState, previous?: { termId: string }) {
  const labTerm = url.lab && url.lab !== 'all' ? SPECIMEN_BY_ID.get(url.lab)?.termId : undefined;
  const path = PATH_BY_ID.get(url.path ?? '');
  const named = TERM_BY_ID.get(url.term ?? '') ?? TERM_BY_ID.get(labTerm ?? '');
  const locale = resolveInitialLocale(url.lang);
  const query = inLanguage(url.q ?? '', locale);
  const wide = !matchMedia(NARROW).matches;
  const answer = wide && query.trim() ? answerTo(query, locale) : undefined;
  const term =
    named ??
    answer ??
    (wide ? DOMAIN_BY_ID.get(url.domain ?? '')?.terms[0] : undefined) ??
    TERM_BY_ID.get(previous?.termId ?? '') ??
    TERM_BY_ID.get(path?.termIds[0] ?? '') ??
    FALLBACK_TERM;
  const stack: Sheet[] = path
    ? [{ kind: 'routes', id: path.id }]
    : url.view === 'routes'
      ? [{ kind: 'routes' }]
      : url.view === 'pack' || (url.pack && !url.term && !url.lab && !url.q)
        ? [{ kind: 'pack' }]
        : [];
  const ids = url.pack?.filter((id) => TERM_BY_ID.has(id)) ?? readPackIds();
  return {
    termId: term.id,
    /** A phone with no word chosen: the list is showing. `termId` is then the word last seen, if any. */
    index: !named && !wide,
    query,
    locale,
    explicitLang: Boolean(url.lang),
    ids,
    sharedPack: Boolean(url.pack?.length),
    stack,
  };
}
type State = ReturnType<typeof fromUrl>;

/** The canonical address for a state. The A/B tests have none, so they keep the word's. */
function urlOf(s: State): UrlState {
  const top = s.stack.at(-1);
  const path = top?.kind === 'routes' ? top.id : undefined;
  const view = top && top.kind !== 'ab' && !path ? top.kind : undefined;
  return {
    term: s.index || path || view ? undefined : s.termId,
    q: s.query.trim() || undefined,
    path,
    view,
    pack: s.sharedPack && s.ids.length && s.ids.length <= URL_LIMITS.pack ? s.ids : undefined,
    lang: s.explicitLang && s.locale !== 'en' ? s.locale : undefined,
  };
}

/**
 * The render-ready pack for `locale`. Keeps showing the previous pack while a
 * new one streams in, so switching language never flashes English.
 */
function useLocalePack(locale: Locale): LocalePack {
  const [shown, setShown] = useState<LocalePack>(() => getCachedLocalePack(locale) ?? EN_PACK);
  useEffect(() => {
    let live = true;
    loadLocalePack(locale).then(
      (pack) => {
        if (live) setShown(pack);
      },
      (error: unknown) => {
        console.error(`DeepVocab: failed to load locale "${locale}"`, error);
        if (live) setShown(EN_PACK);
      },
    );
    return () => {
      live = false;
    };
  }, [locale]);
  return shown.locale === locale ? shown : (getCachedLocalePack(locale) ?? shown);
}

function useTheme() {
  const [manual, setManual] = useState(readSavedTheme);
  const [system, setSystem] = useState(() => resolveInitialTheme(manual));
  const theme = manual ?? system;

  useEffect(() => {
    if (manual) return undefined;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event: MediaQueryListEvent) => setSystem(event.matches ? 'dark' : 'light');
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [manual]);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    if (!manual) return undefined;
    root.classList.add('theme-swap');
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => root.classList.remove('theme-swap'));
    });
    return () => {
      cancelAnimationFrame(frame);
      root.classList.remove('theme-swap');
    };
  }, [theme, manual]);

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    savePreference('theme', next);
    setManual(next);
  }
  return { theme, toggleTheme };
}

export function useAtlas() {
  const [state, set] = useState<State>(() => {
    const initial = fromUrl(readUrlState());
    initial.query = typedEarly() || initial.query;
    const restored = entry();
    return restored ? standingOn(initial, restored) : initial;
  });
  const { theme, toggleTheme } = useTheme();
  /** Bound to a term id, so any other way of changing term falls back to `live`. */
  const [view, setView] = useState<{ termId: string; view: StageView }>();
  const { termId, query, locale, explicitLang, ids, sharedPack, stack } = state;
  const pack = useLocalePack(locale);
  const copy = pack.ui;
  /** Resolves any term's human copy for the active locale (English fallback per field). */
  const t = useCallback((target: VocabTerm): ResolvedTerm => tTerm(target, pack), [pack]);
  const term = t(TERM_BY_ID.get(termId) ?? FALLBACK_TERM);
  const sheet = stack.at(-1);
  const stageView: StageView = view?.termId === termId ? view.view : 'live';
  const searching = query.trim() !== '';

  const { results, matchedPhrase, matchedRoute, exactFault } = useMemo(
    () => searchWords(query, pack.locale, getLoadedLocalePacks()),
    [query, pack.locale],
  );
  /** The words that answer the search, or all; the arrows walk through the same ones. */
  const list = searching ? results : ALL_TERMS;

  // ── history-backed stack of pages ──────────────────────────────────────────
  const booted = useRef(false);
  const closingAll = useRef(false);
  /** The page of the history entry we are on: tells the stack apart from new pages. */
  const pageAt = useRef(entry()?.page ?? 0);
  const latest = useRef(state);
  useEffect(() => {
    if (booted.current) return;
    booted.current = true;
    history.scrollRestoration = 'manual';
    if (entry()) return;
    // Nothing goes underneath a page that was opened by its address: Back leaves it.
    pageAt.current = record({ sheets: state.stack }).page;
  }, [state.stack]);
  useEffect(() => {
    function adopt() {
      // A manual hash edit or an external link: adopt the URL as new state.
      const next = fromUrl(readUrlState(), latest.current);
      pageAt.current = record({ sheets: next.stack, page: ++lastPage }).page;
      set(next);
    }
    function onPop() {
      const current = entry();
      if (!current) {
        adopt();
        return;
      }
      if (current.page !== pageAt.current) {
        // Another page of this document's history: its URL wins.
        pageAt.current = current.page;
        closingAll.current = false;
        set(standingOn(fromUrl(readUrlState(), latest.current), current));
        return;
      }
      // Walking our own stack: app state stays authoritative.
      let sheets = current.sheets;
      if (closingAll.current && sheets.length && !current.depth) {
        record({ sheets: [] });
        sheets = [];
      }
      closingAll.current = false;
      set((prev) => ({ ...prev, stack: sheets }));
    }
    function onHash() {
      if (!entry()) adopt();
    }
    window.addEventListener('popstate', onPop);
    window.addEventListener('hashchange', onHash);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('hashchange', onHash);
    };
  }, []);

  // ── URL + storage sync ───────────────────────────────────────────────────
  useEffect(() => {
    latest.current = state;
    const at = entry();
    const word = state.index ? undefined : state.termId;
    if (at && at.word !== word) record({ ...at, word });
    const url = urlOf(state);
    writeUrlState(url);
    syncCanonical(url);
  }, [state]);
  useEffect(() => {
    if (!sharedPack) writePackIds(ids);
  }, [ids, sharedPack]);
  useEffect(() => {
    document.documentElement.lang = LOCALE_META[pack.locale].bcp47;
  }, [pack.locale]);
  const recipe = PATH_BY_ID.get(urlOf(state).path ?? '');
  const title = recipe
    ? recipePageTitle(tPath(recipe, pack))
    : sheet
      ? `${sheet.kind === 'ab' ? copy.ab.title : copy[sheet.kind].title} — ${copy.meta.appName}`
      : state.index
        ? copy.meta.title
        : termPageTitle(term);
  useEffect(() => {
    document.title = title;
  }, [title]);

  /** What came with the address and stays with the visitor. */
  const carry = useMemo(
    () => ({
      lang: explicitLang ? locale : undefined,
      pack: sharedPack && ids.length <= URL_LIMITS.pack ? ids : undefined,
    }),
    [explicitLang, locale, sharedPack, ids],
  );

  // ── actions ──────────────────────────────────────────────────────────────
  const update = useCallback(
    (change: Partial<State>) => set((prev) => ({ ...prev, ...change })),
    [],
  );
  function open(next: Sheet) {
    if (sheet && sheet.kind === next.kind && !('id' in sheet) && !('id' in next)) return;
    const sheets = [...stack, next];
    record({ sheets, depth: (entry()?.depth ?? 0) + 1 }, true);
    update({ stack: sheets });
  }
  function replace(next: Sheet) {
    const sheets = [...stack.slice(0, -1), next];
    record({ sheets, depth: entry()?.depth });
    update({ stack: sheets });
  }
  function back() {
    if (entry()?.depth) {
      history.back();
      return;
    }
    const sheets = stack.slice(0, -1);
    record({ sheets });
    update({ stack: sheets });
  }
  function close() {
    const depth = entry()?.depth ?? 0;
    if (depth > 0) {
      closingAll.current = true;
      history.go(-depth);
      return;
    }
    record({ sheets: [] });
    update({ stack: [] });
  }
  /** Starts a new page in the history, so Back returns to this one, stack and all. */
  function turnPage() {
    pageAt.current = record({ sheets: [], page: ++lastPage }, true).page;
  }
  /** Swaps the word in place, as stepping does. */
  function select(target: VocabTerm) {
    update({ termId: target.id, index: false, stack: [] });
    setView(undefined);
  }
  /** Opens a word as a new page. */
  function visit(target: VocabTerm) {
    turnPage();
    select(target);
    window.scrollTo(0, 0);
  }
  /** Back to all the words, with whatever was asked. */
  function showIndex(change: Partial<Pick<State, 'query'>> = {}) {
    if (state.index && !sheet) {
      update(change);
      return;
    }
    turnPage();
    update({ ...change, index: true, stack: [] });
  }
  /** The address of a word that keeps what this page knows, for a new tab. */
  function hrefOf(id: string): string {
    return assetUrl(shareAddress({ ...carry, q: query.trim() || undefined, term: id }));
  }
  function setStageView(next: StageView) {
    setView({ termId, view: next });
  }
  /** Jumps to `id` with its A/B proof on stage (the A/B page). */
  function showProof(id: string) {
    if (!TERM_BY_ID.has(id)) return;
    turnPage();
    update({ termId: id, index: false, stack: [] });
    setView({ termId: id, view: 'ab' });
    window.scrollTo(0, 0);
  }
  /** The word `delta` places along the list, wrapping round. A search with one answer walks on through all of them. */
  function neighbour(delta: number): VocabTerm {
    const source = list.length > 1 ? list : ALL_TERMS;
    const index = source.findIndex((item) => item.id === termId);
    const at = index === -1 ? (delta > 0 ? 0 : -1) : (index + delta) % source.length;
    return source.at(at) ?? FALLBACK_TERM;
  }
  function step(delta: number) {
    select(neighbour(delta));
    window.scrollTo(0, 0);
  }
  function search(q: string) {
    update({ query: q });
  }
  function toggle(id: string) {
    set((prev) => ({
      ...prev,
      ids: prev.ids.includes(id) ? prev.ids.filter((i) => i !== id) : [...prev.ids, id],
    }));
  }
  function add(additions: readonly string[]) {
    set((prev) => ({ ...prev, ids: [...new Set([...prev.ids, ...additions])] }));
  }
  function clearPack() {
    // A shared link never touches the saved pack: clearing it restores your own.
    update({ ids: sharedPack ? readPackIds() : [], sharedPack: false });
  }
  /** Switches locale; a curated complaint in the box is re-worded in the new language. */
  function setLocale(next: Locale) {
    savePreference('locale', next);
    if (next === locale) {
      if (!state.explicitLang) update({ explicitLang: true });
      return;
    }
    update({ locale: next, explicitLang: true });
    // Preserve free-form complaints, even when part of one suggests a route.
    if (!exactFault) return;
    loadLocalePack(next).then(
      (nextPack) =>
        set((prev) =>
          prev.locale === next && prev.query === query
            ? { ...prev, query: tFault(exactFault, nextPack).phrase }
            : prev,
        ),
      () => {
        /* useLocalePack reports load failures. */
      },
    );
  }
  return {
    ...state,
    theme,
    pack,
    copy,
    t,
    term,
    sheet,
    searching,
    matchedPhrase,
    matchedRoute,
    list,
    results,
    all: ALL_TERMS,
    carry,
    hrefOf,
    open,
    replace,
    back,
    close,
    select,
    visit,
    showIndex,
    neighbour,
    stageView,
    setStageView,
    showProof,
    step,
    search,
    toggle,
    add,
    clearPack,
    setLocale,
    toggleTheme,
  };
}
export type Atlas = ReturnType<typeof useAtlas>;
