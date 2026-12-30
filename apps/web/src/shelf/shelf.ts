/**
 * The column with every word in it. The markup is already in the page (see
 * `html.ts`); this puts it into the visitor's language, filters it, marks where
 * they are and reports what they do. No framework, because the front page has
 * none and the atlas shares this code.
 */
import { SHELF_COPY, type ShelfCopy } from '@deepvocab/core/i18n/shelf';
import { LOCALE_META } from '@deepvocab/core/i18n/types';
import { encodeUrlState, type UrlState } from '@deepvocab/core/lib/url-state';
import { isLocale, LOCALES, type Locale } from '@deepvocab/core/types';
import { loadNames } from 'virtual:deepvocab/names';
import { assetUrl } from '@/lib/assets';

export interface Found {
  /** Best answer first. */
  ids: readonly string[];
  /** The complaint that found a word, in quotation marks. */
  phrases: ReadonlyMap<string, string>;
  recipe?: { id: string; title: string };
}

export interface ShelfState {
  locale: Locale;
  /** `snail`, `recipes` or `pack`, or the id of the open word. */
  current?: string;
  query: string;
  /** Unset while nothing is asked, or while the answer is on its way. */
  found?: Found;
  dark: boolean;
  /** How many words are in the visitor's pack. */
  packed: number;
  /** The answer to what is typed is still on its way; `found` may be the one before. */
  pending?: boolean;
  /** What came with the address and every link has to carry on: a language, a shared pack. */
  carry?: Pick<UrlState, 'lang' | 'pack'>;
}

export interface ShelfEvents {
  search(query: string): void;
  locale(next: Locale): void;
  theme(): void;
  /** A plain click on a word or on one of the ways. True when the page answered it itself. */
  go?(to: { word: string } | { way: string }): boolean;
}

/** Where the list was left, so the next page can start there. */
const PLACE = 'shelf';
const remembered = () => {
  try {
    return Number(sessionStorage.getItem(PLACE) ?? '');
  } catch {
    return 0;
  }
};

const isPlain = (e: MouseEvent) =>
  e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

function need<T extends Element>(
  root: ParentNode,
  selector: string,
  kind: abstract new (...args: never[]) => T,
): T {
  const found = root.querySelector(selector);
  if (!(found instanceof kind)) throw new Error(`Shelf: ${selector} is missing`);
  return found;
}

/** What was typed before any script ran. */
export const typedEarly = (): string =>
  document.querySelector<HTMLInputElement>('#search')?.value ?? '';

export class Shelf {
  readonly root = need(document, '#shelf', HTMLElement);
  private readonly book = need(document, '.book', HTMLElement);
  private readonly form = need(this.root, '.shelf-ask', HTMLFormElement);
  private readonly input = need(this.root, '#search', HTMLInputElement);
  private readonly clear = need(this.root, '#search-clear', HTMLButtonElement);
  private readonly language = need(this.root, '#language', HTMLSelectElement);
  private readonly theme = need(this.root, '#theme', HTMLButtonElement);
  readonly list = need(this.root, '#words-list', HTMLElement);
  /** Links to the other pages. The front page puts these two after its picture on a phone. */
  readonly nav = need(this.root, '.shelf-ways', HTMLElement);
  private readonly packCount = need(this.root, '#pack-count', HTMLElement);
  private readonly none = need(this.root, '.shelf-none', HTMLElement);
  private readonly recipe = need(this.root, '.shelf-recipe', HTMLAnchorElement);
  private readonly links = [...this.root.querySelectorAll<HTMLAnchorElement>('[data-term]')];
  private readonly ways = [...this.root.querySelectorAll<HTMLAnchorElement>('[data-way]')];
  private state: ShelfState | undefined;
  private events: ShelfEvents;
  private spoken: Locale | undefined;
  /** Enter was pressed before the answer had come. */
  private entered = false;

  constructor(events: ShelfEvents) {
    this.events = events;
    this.language.replaceChildren(
      ...LOCALES.map((code) => new Option(LOCALE_META[code].nativeName, code)),
    );
    this.list.scrollTop = remembered();
    this.input.addEventListener('input', () => {
      this.entered = false;
      this.events.search(this.input.value);
    });
    this.clear.addEventListener('click', () => {
      this.events.search('');
      this.input.focus();
    });
    this.language.addEventListener('change', () => {
      if (isLocale(this.language.value)) this.events.locale(this.language.value);
    });
    this.theme.addEventListener('click', () => this.events.theme());
    this.form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (this.state?.pending) this.entered = true;
      else this.openBest();
    });
    need(this.root, '.skip', HTMLAnchorElement).addEventListener('click', (event) => {
      event.preventDefault();
      this.skip();
    });
    for (const part of [this.nav, this.list])
      part.addEventListener('click', (event) => this.click(event));
    for (const part of [this.form, this.list])
      part.addEventListener('keydown', (event) => this.key(event));
  }

  /** Whoever answers from now on. */
  listen(events: ShelfEvents): void {
    this.events = events;
  }
  /** Ready to type, with what was asked before selected. */
  ask(): void {
    this.input.focus();
    this.input.select();
  }

  /** What the atlas shows beside it (a phone shows only one of the two). */
  stand(view: 'index' | 'word'): void {
    this.book.dataset.view = view;
  }

  /** Puts the keyboard on a word in the list, if the list is there to be seen. */
  focusWord(id: string): void {
    const link = this.links.find(({ dataset }) => dataset.term === id);
    if (link?.offsetParent) link.focus({ preventScroll: true });
  }

  private openBest(): void {
    const best = this.state?.found?.ids[0];
    this.links.find(({ dataset }) => dataset.term === best)?.click();
  }

  /** To the heading of the page, or to the list where a phone shows only that. */
  private skip(): void {
    const heading = document.querySelector<HTMLElement>('main h1');
    const target = heading?.getClientRects().length ? heading : this.list;
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'center' });
  }

  private click(event: MouseEvent): void {
    const link = event.target instanceof Element ? event.target.closest('a') : null;
    if (!link) return;
    try {
      sessionStorage.setItem(PLACE, String(this.list.scrollTop));
    } catch {
      /* The list then starts at the open word. */
    }
    if (!isPlain(event)) return;
    const { term, way } = link.dataset;
    const to = term ? { word: term } : way ? { way } : undefined;
    if (to && this.events.go?.(to)) event.preventDefault();
  }

  /** Down from the field into the list, up and down in it, and back. */
  private key(event: KeyboardEvent): void {
    if (event.target === this.input && event.key === 'Escape' && this.input.value) {
      event.preventDefault();
      event.stopPropagation();
      this.events.search('');
      return;
    }
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    if (!step || event.isComposing) return;
    const shown = this.links.filter((link) => link.offsetParent);
    const at = shown.findIndex((link) => link === event.target);
    if (at < 0 && (event.target !== this.input || step < 0)) return;
    event.preventDefault();
    if (at === 0 && step < 0) this.input.focus();
    else shown[at + step]?.focus();
  }

  update(next: ShelfState): void {
    const before = this.state;
    this.state = next;
    if (this.input.value !== next.query) this.input.value = next.query;
    this.clear.hidden = !next.query;
    this.language.value = next.locale;
    this.theme.setAttribute('aria-pressed', String(next.dark));
    for (const link of [...this.links, ...this.ways]) {
      const here = next.current === (link.dataset.term ?? link.dataset.way);
      if (here) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    const pack = this.ways.find(({ dataset }) => dataset.way === 'pack');
    if (pack) pack.hidden = !next.packed;
    this.packCount.textContent = String(next.packed);
    this.address(next);
    if (before?.found !== next.found || before?.locale !== next.locale) this.filter(next);
    if (before?.locale !== next.locale) void this.speak(next.locale);
    if (before?.current !== next.current) this.reveal();
    if (this.entered && !next.pending) {
      this.entered = false;
      this.openBest();
    }
  }

  /** A word opened in a new tab still knows what was asked, and in which language. */
  private address({ query, carry }: ShelfState): void {
    const word = encodeUrlState({ ...carry, q: query.trim() || undefined });
    for (const link of this.links) link.hash = word;
    const page = encodeUrlState({ lang: carry?.lang });
    const mine = encodeUrlState({ ...carry, view: 'pack' });
    for (const link of this.ways) {
      const { way } = link.dataset;
      if (way === 'snail' || way === 'eye') link.hash = page;
      if (way === 'recipes') link.hash = page ? `view=routes&${page}` : 'view=routes';
      if (way === 'pack') link.hash = mine;
    }
  }

  private filter({ found, locale }: ShelfState): void {
    const { recipe } = found ?? {};
    for (const link of this.links) {
      const id = link.dataset.term ?? '';
      const item = link.parentElement;
      if (item) item.hidden = Boolean(found && !found.ids.includes(id));
      const phrase = found?.phrases.get(id);
      // in English the line under a word is a complaint too, and two of them say no more than one
      const under = link.querySelector('span');
      if (under) under.hidden = Boolean(phrase) && locale === 'en';
      let line = link.querySelector('em');
      if (!phrase) line?.remove();
      else {
        if (!line) {
          line = document.createElement('em');
          link.append(line);
        }
        line.textContent = phrase;
      }
    }
    for (const group of this.list.querySelectorAll('section')) {
      group.hidden = ![...group.querySelectorAll('li')].some(({ hidden }) => !hidden);
    }
    this.none.hidden = !found || found.ids.length > 0;
    this.none.textContent = this.none.hidden ? '' : SHELF_COPY[locale].none;
    this.recipe.hidden = !recipe;
    if (recipe) {
      this.recipe.href = assetUrl(`fix/${recipe.id}/`);
      this.recipe.dataset.recipe = recipe.id;
      this.recipe.textContent = `${SHELF_COPY[locale].recipe}: ${recipe.title}`;
    }
    if (found) this.list.scrollTop = 0;
    else this.reveal();
  }

  private async speak(locale: Locale): Promise<void> {
    if (this.spoken === locale) return;
    this.spoken = locale;
    const names = await loadNames(locale).catch(() => undefined);
    if (this.spoken !== locale) return;
    const copy = SHELF_COPY[locale];
    for (const node of document.querySelectorAll<HTMLElement>('[data-shelf]')) {
      const key = node.dataset.shelf as keyof ShelfCopy | undefined;
      if (key) node.textContent = copy[key];
    }
    this.input.placeholder = copy.question;
    this.input.setAttribute('aria-label', copy.question);
    this.clear.setAttribute('aria-label', copy.clear);
    this.language.setAttribute('aria-label', copy.language);
    this.theme.setAttribute('aria-label', copy.theme);
    this.theme.title = copy.theme;
    this.list.setAttribute('aria-label', copy.words);
    this.book.dataset.spoken = '';
    if (!names) return;
    for (const link of this.links) {
      const under = link.querySelector('span');
      if (under) under.textContent = names.under[link.dataset.term ?? ''] ?? '';
    }
    for (const group of this.list.querySelectorAll<HTMLElement>('[data-group]')) {
      const name = group.querySelector('h2 span');
      if (name) name.textContent = names.groups[group.dataset.group ?? ''] ?? '';
    }
  }

  /** Brings the open word into sight. Only the list scrolls, never the page. */
  private reveal(): void {
    const { list } = this;
    if (list.scrollHeight <= list.clientHeight) return;
    const link = this.links.find((one) => one.hasAttribute('aria-current'));
    if (!link?.offsetParent) return;
    const [box, frame] = [link.getBoundingClientRect(), list.getBoundingClientRect()];
    if (box.top >= frame.top && box.bottom <= frame.bottom) return;
    list.scrollTop += box.top - frame.top - (frame.height - box.height) / 2;
  }
}
