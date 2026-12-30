/**
 * The front page. The HTML already holds every word in English; this script puts
 * the other languages in, runs the scene, plays the show and answers hands.
 */
import { EN_HOME, type HomeCopy } from '@deepvocab/core/i18n/home/en';
import { loadHomeCopy } from '@deepvocab/core/i18n/home/loader';
import { LOCALE_META } from '@deepvocab/core/i18n/types';
import { DEFAULT_PUBLIC_URL } from '@deepvocab/core/lib/shared';
import { decodeUrlState } from '@deepvocab/core/lib/url-state';
import type { Locale } from '@deepvocab/core/types';
import { assetUrl } from '@/lib/assets';
import { readPackIds, resolveInitialLocale, savePreference } from '@/lib/preferences';
import { NARROW } from '@/lib/narrow';
import { clearStart, fellBefore, HOME_SCENE, noteFall, noteStart } from '@/lib/once';
import { Shelf, typedEarly, type Found } from '@/shelf/shelf';
import { phrase } from './phrase';
import { Pictures, stillUrl } from './pictures';
import { captioned, hand } from './save';
import { HOME_VIEW } from './scene/camera';
import { SnailEngine } from './scene/engine';
import { play } from './show';
import { Stage } from './stage';
import {
  decodeHome,
  encodeHome,
  promptFor,
  storedAfter,
  storedFor,
  WORDS,
  type HomeState,
} from './words';

function find<T extends Element>(selector: string, kind: abstract new (...args: never[]) => T): T {
  const found = document.querySelector(selector);
  if (!(found instanceof kind)) throw new Error(`Front page: ${selector} is missing`);
  return found;
}
const button = (id: string) => find(`#${id}`, HTMLButtonElement);

const root = document.documentElement;
const el = {
  stage: find('#stage', HTMLElement),
  /** Two stored pictures: without words, and above it the finished one the page opens on. */
  poster: find('#poster', HTMLImageElement),
  first: find('#first', HTMLImageElement),
  canvas: find('#view', HTMLCanvasElement),
  seam: find('#seam', HTMLElement),
  now: find('#now', HTMLElement),
  prompt: find('#prompt', HTMLElement),
  typed: find('#typed', HTMLElement),
  comma: find('#comma', HTMLElement),
};
/** The words of the prompt. */
const switches = [...document.querySelectorAll<HTMLButtonElement>('[data-word]')];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const coarse = matchMedia('(pointer: coarse)').matches;
/** `?renderer=pictures` or `?renderer=live` settles which one is used, for testing. */
const forced = new URLSearchParams(location.search).get('renderer');

/* ───────── what the page knows */

let copy: HomeCopy = EN_HOME;
let locale: Locale = 'en';
let said: number[] = [];
let live: Stage | undefined;
let pictures: Pictures | undefined;
/** The visitor put the lamp behind the window out. */
let dark = false;
let comparing = false;
let seamAt = 0.5;
let show: AbortController | undefined;
/** The show opens on the finished picture, before a word is said. */
let opening = false;
/** What the line under the picture says, kept so that a new language can say it again. */
let line: () => (string | Node)[] = () => [copy.now.bare];

const quiet = () => calm.matches;
const strong = (text: string) => {
  const b = document.createElement('b');
  b.lang = 'en';
  b.textContent = text;
  return b;
};
/** A button inside the line under the picture. */
const press = (text: string, act: () => void) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = text;
  b.addEventListener('click', () => {
    takeOver();
    act();
  });
  return b;
};
const link = (text: string, href: string) => {
  const a = document.createElement('a');
  a.href = href;
  a.textContent = text;
  return a;
};
function tell(next: () => (string | Node)[]): void {
  line = next;
  el.now.replaceChildren(...next());
}

/* ───────── language and theme */

function translate(): void {
  for (const node of document.querySelectorAll<HTMLElement>('[data-t]'))
    if (node.dataset.t && !node.closest('#now')) node.textContent = phrase(copy, node.dataset.t);
  document.title = copy.title;
  el.seam.setAttribute('aria-label', copy.seam);
  el.prompt.setAttribute('aria-label', copy.prompt);
  button('compare').textContent = comparing ? copy.compareEnd : copy.compare;
  tell(line);
  paint();
}
async function speak(next: Locale): Promise<void> {
  locale = next;
  ask(query);
  const loaded = await loadHomeCopy(next).catch(() => EN_HOME);
  if (locale !== next) return;
  copy = loaded;
  root.lang = copy === EN_HOME ? 'en' : LOCALE_META[next].bcp47;
  translate();
  delete root.dataset.wait;
}

/* ───────── the shelf: every word, and the search over them */

let query = typedEarly();
let found: Found | undefined;
/** What `found` answers: another question or language is still on its way. */
let answered = '';
const asked = () => (query.trim() ? `${locale} ${query}` : '');
const shelf = new Shelf({
  search: (text) => ask(text),
  locale: (next) => {
    savePreference('locale', next);
    void speak(next);
  },
  theme: () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    savePreference('theme', next);
    refresh();
  },
});
function refresh(): void {
  // on a phone the answers take the place of the picture
  root.toggleAttribute('data-asking', Boolean(query.trim()));
  shelf.update({
    locale,
    current: 'snail',
    query,
    found,
    dark: root.dataset.theme === 'dark',
    packed: readPackIds().length,
    pending: answered !== asked(),
    carry: { lang: decodeUrlState(location.hash).lang && locale },
  });
}
/** Everything the search needs is only fetched once somebody types. */
function ask(text: string): void {
  query = text;
  if (!text.trim()) {
    found = undefined;
    answered = '';
  }
  refresh();
  if (text.trim())
    answers(text, locale).catch(() => {
      if (text !== query) return;
      found = undefined;
      answered = asked();
      refresh();
    });
}
async function answers(text: string, language: Locale): Promise<void> {
  const [{ searchWords }, { quote }, { loadLocalePack }, { tPath }] = await Promise.all([
    import('@/shelf/find'),
    import('@/components/layout/term-meta'),
    import('@deepvocab/core/i18n/loader'),
    import('@deepvocab/core/i18n/types'),
  ]);
  const pack = await loadLocalePack(language);
  if (text !== query || language !== locale) return;
  answered = asked();
  const { results, matchedPhrase, matchedRoute } = searchWords(text, language, [pack]);
  found = {
    ids: results.map(({ id }) => id),
    phrases: new Map([...matchedPhrase].map(([id, phrase]) => [id, quote(language, phrase)])),
    recipe: matchedRoute && { id: matchedRoute.id, title: tPath(matchedRoute, pack).title },
  };
  refresh();
}
addEventListener('keydown', (event) => {
  if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.target instanceof Element && event.target.closest('input, textarea, select')) return;
  event.preventDefault();
  shelf.ask();
});
/** On a phone the links and the words stand below the picture, for the Tab key and a screen reader too. */
const narrow = matchMedia(NARROW);
function arrange(): void {
  const { root: column, nav, list } = shelf;
  if (narrow.matches) find('.play', HTMLElement).after(nav, list);
  else column.append(nav, list);
}
arrange();
narrow.addEventListener('change', arrange);
// back from a word: the browser may show this page as it was left, pack and all
addEventListener('pageshow', (event) => {
  if (event.persisted) refresh();
});

/* ───────── words */

/** Puts the page in step with `said`. */
function paint(fresh?: number): void {
  // whoever switches the light on again gets it with the lamp lit
  if (!said.includes(0)) dark = false;
  if (pictures) void pictures.show(said.length);
  // before there is a scene, the first two pictures can still show all of the words and none
  else if (!root.dataset.scene && !opening && (complete() || !said.length))
    el.first.hidden = !complete();
  // while the show opens, the finished picture is there before its words are
  const seen = opening ? WORDS.map((_, i) => i) : said;
  switches.forEach((s, i) => {
    s.setAttribute('aria-pressed', String(seen.includes(i)));
    s.toggleAttribute('data-fresh', i === fresh);
    // the show writes the prompt from its beginning; afterwards every word can be reached
    if (s.parentElement) s.parentElement.hidden = Boolean(show) && !seen.includes(i);
  });
  el.comma.hidden = Boolean(show) && !seen.length;
  const names = seen.map((i) => WORDS[i]?.phrase).join(', ');
  const scene = seen.includes(0) ? copy.picture.night : copy.picture.words;
  el.stage.setAttribute(
    'aria-label',
    pictures?.blank
      ? copy.now.missing
      : `${names ? scene.replace('{words}', names) : copy.picture.bare} ${live ? copy.picture.hint : ''}`.trim(),
  );
  if (live) {
    WORDS.forEach((_, i) => {
      if (live) live.goals[i] = opening || said.includes(i) ? 1 : 0;
    });
    // left alone while its word goes, or it would flare up on the way out
    if (live.goals[0]) live.engine.life.lampGoal = dark ? 0 : 1;
    live.wake();
  }
  offerSave();
}

let saving = false;
/** A picture can only be saved while one is there: a click that waits for the scene would get a later choice. */
function offerSave(): void {
  const there = root.dataset.scene === 'live' || (pictures && !pictures.blank);
  button('save').disabled = saving || !there;
}

const remember = () => {
  const state: HomeState = { said, view: live?.view ?? { ...HOME_VIEW }, dark };
  history.replaceState(null, '', `${location.pathname}${location.search}${encodeHome(state)}`);
};

/** Adds a word. While the show runs there is only time to read what it does in five words. */
function say(i: number): void {
  const word = WORDS[i];
  if (!word) return;
  if (!said.includes(i)) said = [...said, i].sort((a, b) => a - b);
  live?.engine.life.startle(0.4);
  const which = show ? 'does' : 'note';
  tell(() => [strong(word.name), ` ${copy.words[word.id][which]}`]);
  paint(i);
}
/**
 * Stored pictures only go in one order. Whoever asks for other words gets the first
 * picture that has all of them, and is told that it has more.
 */
function settle(): void {
  const wasDark = dark;
  dark = false;
  said = storedFor(said);
  tell(() => [copy.now.stored, wasDark ? ` ${copy.now.lampStored}` : '']);
}
/** Is there a stored picture of exactly this? */
const storable = () => !dark && storedFor(said).length === said.length;
/** The scene is on its way, and the picture on the screen is not what was asked for. */
const preparing = () => [copy.now.loading];
/** Do the words ask for exactly the picture that the page opens on? */
const complete = () => said.length === WORDS.length && !dark;
/** Nothing on the screen shows what the words say yet. */
const pending = () =>
  !root.dataset.scene &&
  !pictures &&
  (!complete() || el.first.hidden || (el.first.complete && !el.first.naturalWidth));
/** What the picture that did not load was for, so that another try can finish it. */
let owed: { said: number[]; line: typeof line; comparing: boolean; begins: boolean } | undefined;
const failed = () => [copy.now.missing, ' ', press(copy.now.retry, retry)];
function retry(): void {
  if (!owed) return;
  pictures?.again();
  // the show had no word on yet, so it starts again
  if (owed.begins) {
    perform();
    return;
  }
  said = owed.said;
  if (owed.comparing && !comparing) compare(true);
  tell(owed.line);
  paint();
}
/**
 * A stored picture did not load. The one before it stays, and the page says no more than that
 * one shows. `ground` is the bare picture under the others, which only comparing needs.
 */
function missed(ground: boolean): void {
  if (root.dataset.scene !== 'pictures') {
    // it only stood in for the scene, which will show what was asked for
    pictures?.dispose();
    pictures = undefined;
    unready();
    takeOver();
    tell(preparing);
    return paint();
  }
  // a second picture may fail on the way back from the first
  if (line !== failed) owed = { said, line, comparing, begins: Boolean(show) && !said.length };
  if (!ground) {
    // with nothing at all on the screen, the finished picture is worth a try
    const spare = said.length < WORDS.length ? WORDS.length : 0;
    said = WORDS.slice(0, pictures?.words ?? spare).map((_, i) => i);
  }
  takeOver();
  if (ground || !said.length) endCompare();
  tell(failed);
  return paint();
}
/** What the line says about a picture that nobody is changing right now. */
function sumUp(): void {
  if (!said.length) return tell(() => [copy.now.bare, ' ', press(copy.now.watch, perform)]);
  if (pending()) return tell(preparing);
  if (comparing) return tell(() => [copy.now.compare]);
  const hint = root.dataset.scene === 'pictures' ? 'stored' : dark ? 'lampOff' : 'done';
  return tell(() => [
    copy.now[hint],
    ...(said.length < WORDS.length ? [' ', press(copy.now.watch, perform)] : []),
  ]);
}

function toggle(i: number): void {
  const word = WORDS[i];
  if (!word) return;
  const before = said.length;
  if (pictures) {
    // stored pictures exist in one order only
    said = storedAfter(said, i);
  } else if (said.includes(i)) said = said.filter((k) => k !== i);
  else {
    said = [...said, i].sort((a, b) => a - b);
    live?.engine.life.startle(0.4);
  }
  live?.show(i);
  const on = said.includes(i);
  const others = Math.abs(said.length - before) !== 1;
  tell(() =>
    said.length === 0
      ? [copy.now.bare, others ? ` ${copy.now.order} ` : ' ', press(copy.now.watch, perform)]
      : [
          strong(word.name),
          ` ${on ? copy.words[word.id].note : copy.now.off}`,
          others ? ` ${copy.now.order}` : '',
          ' ',
          link(copy.more, assetUrl(`t/${word.id}/`)),
        ],
  );
  paint(on ? i : undefined);
  remember();
}

switches.forEach((s, i) =>
  s.addEventListener('click', () => {
    keepOpening();
    toggle(i);
  }),
);
function everything(): void {
  said = WORDS.map((_, i) => i);
  dark = false;
  paint();
  sumUp();
}

/* ───────── the show */

/** Settles when there is something that can show the words. */
let sceneReady = Promise.resolve();
let begun: (() => void) | undefined;
/** Nothing shows the words, so the next show waits. One that is waiting already keeps its promise. */
function unready(): void {
  if (begun) return;
  sceneReady = new Promise((resolve) => {
    begun = () => {
      begun = undefined;
      resolve();
    };
  });
}
unready();

/** The finished picture of the opening gives way to what the words say. */
function strip(): void {
  // unless the visitor keeps the finished picture and nothing else can show it yet
  el.first.hidden = Boolean(root.dataset.scene || pictures) || !complete();
  if (!opening) return;
  opening = false;
  paint();
}
/** The finished picture of the opening did not load, and nothing else shows it: the page may not speak of it. */
function noFirst(): void {
  if (!el.first.complete || el.first.naturalWidth || root.dataset.scene === 'live') return;
  if (opening) {
    strip();
    tell(() => [copy.now.bare]);
  } else if (pending() && said.length) tell(preparing);
}
el.first.addEventListener('error', noFirst);
function takeOver(): void {
  if (!show) return;
  show.abort();
  show = undefined;
  // the line may still speak of the finished picture, or of what was being typed
  if (!said.length) tell(() => [copy.now.bare, ' ', press(copy.now.watch, perform)]);
  strip();
  el.now.setAttribute('aria-live', 'polite');
  el.typed.textContent = '';
  delete root.dataset.show;
  paint();
}
/** The show opens on the finished picture: whoever steps in now means that one, with every word on. */
function keepOpening(): void {
  const finished = opening;
  if (finished) everything();
  takeOver();
  if (finished) remember();
}
function perform(): void {
  takeOver();
  endCompare();
  // the show has the bare address; the picture it replaces may not come back from the old one
  if (decodeHome(location.hash))
    history.replaceState(null, '', `${location.pathname}${location.search}`);
  if (quiet()) {
    everything();
    return;
  }
  const act = new AbortController();
  show = act;
  root.dataset.show = '';
  // a screen reader hears the outcome, not twelve lines in ten seconds
  el.now.setAttribute('aria-live', 'off');
  said = [];
  opening = true;
  if (root.dataset.scene !== 'live') el.first.hidden = false;
  live?.turn(HOME_VIEW.az, HOME_VIEW.el);
  tell(() => [copy.now.open]);
  paint();
  noFirst();
  void play(
    {
      ready: sceneReady,
      strip: () => {
        strip();
        tell(() => [copy.now.bare]);
      },
      type: (text) => {
        el.typed.textContent = text && `, ${text}`;
      },
      shrug: () => tell(() => [copy.now.empty]),
      hold: () => tell(() => [copy.now.loading]),
      say,
      finish: () => {
        takeOver();
        sumUp();
      },
    },
    act.signal,
  );
}
/* ───────── comparing */

function seam(at: number, now = true): void {
  seamAt = Math.min(1, Math.max(0, at));
  live?.split(comparing ? Math.max(seamAt, 0.001) : 0, now);
  pictures?.split(comparing ? Math.max(seamAt, 0.001) : 0);
  el.stage.style.setProperty('--seam', String(seamAt));
  el.seam.setAttribute('aria-valuenow', String(Math.round(seamAt * 100)));
}
function compare(on: boolean): void {
  comparing = on;
  el.seam.hidden = !on;
  for (const side of document.querySelectorAll<HTMLElement>('.side')) side.hidden = !on;
  const b = button('compare');
  b.setAttribute('aria-pressed', String(on));
  b.textContent = on ? copy.compareEnd : copy.compare;
  seam(on ? 0.5 : seamAt, true);
}
const endCompare = () => {
  if (comparing) compare(false);
};
button('compare').addEventListener('click', () => {
  takeOver();
  compare(!comparing);
  if (comparing) {
    // nothing to compare yet: show what the words would do
    if (!said.length) everything();
    tell(() => [copy.now.compare]);
  } else sumUp();
});
el.seam.addEventListener('pointerdown', (event) => {
  event.stopPropagation();
  el.seam.setPointerCapture(event.pointerId);
});
el.seam.addEventListener('pointermove', (event) => {
  if (!el.seam.hasPointerCapture(event.pointerId)) return;
  const box = el.stage.getBoundingClientRect();
  seam((event.clientX - box.left) / box.width);
});
el.seam.addEventListener('keydown', (event) => {
  const step = { ArrowLeft: -0.04, ArrowRight: 0.04, Home: -1, End: 1 }[event.key];
  if (step === undefined) return;
  event.preventDefault();
  event.stopPropagation();
  seam(seamAt + step);
});

/* ───────── copy, save */

const waiting = new Map<HTMLButtonElement, number>();
/** Answers on the button itself, then gives it its own name back. */
function answer(b: HTMLButtonElement, text: string): void {
  clearTimeout(waiting.get(b));
  b.textContent = text;
  waiting.set(
    b,
    window.setTimeout(() => {
      if (b.dataset.t) b.textContent = phrase(copy, b.dataset.t);
    }, 1800),
  );
}
async function copyText(b: HTMLButtonElement, text: string, done: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    answer(b, done);
  } catch {
    answer(b, copy.failed);
  }
}
/** The page's own address, except on a local build, whose links nobody else could open. */
const address = () =>
  /^(?:localhost|127\.0\.0\.1)$/.test(location.hostname)
    ? `${DEFAULT_PUBLIC_URL}/`
    : new URL(assetUrl(''), location.origin).href;
button('copy').addEventListener('click', (event) => {
  if (!(event.currentTarget instanceof HTMLButtonElement)) return;
  keepOpening();
  void copyText(event.currentTarget, promptFor(said), copy.promptCopied);
});
button('save').addEventListener('click', () => {
  keepOpening();
  const b = button('save');
  saving = true;
  offerSave();
  void keep()
    .catch(() => undefined)
    .then((done) => {
      saving = false;
      offerSave();
      if (done !== false) answer(b, done ? copy.saved : copy.failed);
    });
});
/** True when the picture was handed over, false when the visitor changed their mind. */
async function keep(): Promise<boolean | undefined> {
  // the words as they are now: somebody may go on while the picture is being drawn
  const prompt = promptFor(said);
  const picture = await (root.dataset.scene === 'live' ? live : pictures)?.capture();
  const file =
    picture && (await captioned(picture, prompt, address().replace(/^https?:\/\/|\/$/g, '')));
  return file ? hand(file, coarse) : undefined;
}

/* ───────── hands on the picture */

let drag: { x: number; y: number; az: number; el: number; moved: boolean } | undefined;
const place = (event: PointerEvent): [number, number] => {
  const box = el.stage.getBoundingClientRect();
  return [(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height];
};
el.stage.addEventListener('pointerdown', (event) => {
  keepOpening();
  if (!live || event.button) return;
  const { az, el: up } = live.view;
  drag = { x: event.clientX, y: event.clientY, az, el: up, moved: false };
  if (event.pointerType === 'mouse') el.stage.setPointerCapture(event.pointerId);
});
el.stage.addEventListener('pointermove', (event) => {
  if (!live) return;
  if (!drag) {
    if (event.pointerType === 'mouse' && !show) live.attend(place(event));
    return;
  }
  const [dx, dy] = [event.clientX - drag.x, event.clientY - drag.y];
  if (!drag.moved && Math.hypot(dx, dy) < 5) return;
  if (!drag.moved) {
    drag.moved = true;
    el.stage.dataset.drag = '';
    live.attend(undefined);
  }
  const turn = 1.9 / el.stage.clientWidth;
  live.turn(drag.az - dx * turn, drag.el + dy * turn);
});
const release = (event: PointerEvent) => {
  const was = drag;
  drag = undefined;
  delete el.stage.dataset.drag;
  if (!live || !was) return;
  if (was.moved) remember();
  else if (event.type === 'pointerup') poke(...place(event));
};
el.stage.addEventListener('pointerup', release);
el.stage.addEventListener('pointercancel', release);
el.stage.addEventListener('pointerleave', () => live?.attend(undefined));

/** A tap: the lamp behind the window, or the snail itself. */
function poke(x: number, y: number): void {
  if (!live) return;
  const { life } = live.engine;
  const what = live.hit(x, y);
  // somebody at a dark window wants the lamp on, and that is one of the words
  if (what === 'window' && !said.includes(0)) {
    toggle(0);
  } else if (what === 'window') {
    dark = !dark;
    const now = dark ? 'lampOff' : 'lampOn';
    tell(() => [copy.now[now]]);
    paint();
    remember();
  } else if (what === 'snail') life.startle(1.6);
  live.wake();
}
el.stage.addEventListener('keydown', (event) => {
  const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[
    event.key
  ];
  if (!live || !step) return;
  event.preventDefault();
  keepOpening();
  const [x = 0, y = 0] = step;
  live.turn(live.view.az + x * 0.1, live.view.el + y * 0.05);
  remember();
});

addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  takeOver();
  if (!comparing) return;
  endCompare();
  sumUp();
});

/* ───────── start */

// past the words the thumb needs no buttons for the picture
new IntersectionObserver(
  ([entry]) => root.toggleAttribute('data-past', entry?.isIntersecting === false),
  // everything still below counts as in sight, so only passing it at the top matters
  { rootMargin: '0px 0px 99999px 0px' },
).observe(el.prompt);

/** How long the shaders may take before stored pictures stand in for them. */
const PATIENCE = 6000;

/** Stored pictures take over: for a while when shaders compile slowly, or for good. */
function standIn(): void {
  pictures ??= new Pictures(el.stage, el.poster, missed);
  // it lies above the stored pictures and would hide every change
  if (!opening) el.first.hidden = true;
  paint();
  if (comparing) seam(seamAt);
  begun?.();
}
function fallBack(): void {
  const engine = live?.engine;
  live?.dispose();
  live = undefined;
  root.dataset.scene = 'pictures';
  // the picture is made of these, so the page may not claim that it is drawn on the spot
  const made = find('[data-t="made.text"], [data-t="made.stored"]', HTMLElement);
  made.dataset.t = 'made.stored';
  made.textContent = copy.made.stored;
  // the address keeps what was asked for: another browser can show exactly that
  if (!show) settle();
  standIn();
  engine?.dispose();
}

/**
 * The browser took the graphics memory back: a driver restart, or a phone that
 * needed it elsewhere. It usually returns within a second, and nothing the
 * visitor chose is touched meanwhile.
 */
let givingUp = 0;
/** The scene has run long enough here to trust this machine with another start. */
let proven = false;
/** Set once the start went wrong, so that leaving the page does not clear the note about it. */
let fell = false;
let proving = 0;
/** This tab's note about its start. */
let noted = '';
/** A scene that has run this long, in milliseconds, is not going to fall over at the start. */
const PROVEN = 8000;
addEventListener('pagehide', () => {
  if (!fell) clearStart(HOME_SCENE, noted);
});
el.canvas.addEventListener('webglcontextlost', (event) => {
  if (root.dataset.scene === 'pictures') return;
  // lost while starting: another try would take the browser's graphics down again
  if (!proven && forced !== 'live') {
    fell = true;
    noteFall(HOME_SCENE);
    clearTimeout(proving);
    fallBack();
    return;
  }
  event.preventDefault();
  live?.dispose();
  live = undefined;
  delete root.dataset.scene;
  offerSave();
  el.first.hidden = !opening && (dark || said.length < WORDS.length / 2);
  if (el.first.hidden && !el.poster.getAttribute('src')) el.poster.src = stillUrl(0);
  unready();
  if (!show) tell(() => [copy.now.lost]);
  clearTimeout(givingUp);
  givingUp = window.setTimeout(fallBack, 9000);
});
el.canvas.addEventListener('webglcontextrestored', () => {
  if (root.dataset.scene === 'pictures') return;
  clearTimeout(givingUp);
  void raise().then(() => {
    if (!show && live) sumUp();
  });
});

async function raise(): Promise<void> {
  if (forced === 'pictures' || fell || (forced !== 'live' && !proven && fellBefore(HOME_SCENE))) {
    fell = true;
    return fallBack();
  }
  noted = noteStart(HOME_SCENE);
  const late = setTimeout(() => {
    // stored pictures only know one order; anybody else's picture is worth the wait
    if (!storable()) return;
    standIn();
    if (line === preparing) sumUp();
  }, PATIENCE);
  const engine = await SnailEngine.create(el.canvas).catch((error: unknown) => {
    console.error(error);
    return undefined;
  });
  if (!engine) {
    clearTimeout(late);
    if (fell) return undefined;
    // lost while the shaders were compiling is not the same as unable: another attempt follows
    if (el.canvas.getContext('webgl2')?.isContextLost()) return undefined;
    return fallBack();
  }
  if (fell) return engine.dispose();
  live = new Stage(el.canvas, engine, coarse, {
    ready: () => {
      if (root.dataset.scene) return;
      root.dataset.scene = 'live';
      clearTimeout(proving);
      proving = window.setTimeout(() => {
        proven = true;
        clearStart(HOME_SCENE, noted);
      }, PROVEN);
      el.first.hidden = true;
      clearTimeout(late);
      pictures?.dispose();
      pictures = undefined;
      offerSave();
      if (line === preparing) sumUp();
      begun?.();
    },
    hopeless: () => {
      if (forced === 'live') return;
      // too slow to be of use, and heavy enough to make the whole machine stutter next time as well
      fell = true;
      clearTimeout(proving);
      noteFall(HOME_SCENE);
      fallBack();
    },
  });
  live.calm = quiet();
  const { az, el: up } = decodeHome(location.hash)?.view ?? HOME_VIEW;
  live.turn(az, up);
  paint();
  // a shared picture appears as it was sent; the show starts from the finished one
  live.jump();
  if (comparing) seam(seamAt);
  return undefined;
}
calm.addEventListener('change', () => {
  if (!live) return;
  live.calm = quiet();
});
addEventListener('hashchange', () => {
  const shared = decodeHome(location.hash);
  if (!shared) return;
  takeOver();
  said = shared.said;
  dark = Boolean(shared.dark);
  live?.turn(shared.view.az, shared.view.el);
  if (root.dataset.scene === 'pictures') settle();
  else {
    // stored pictures that only stood in while the scene gets ready would show the wrong words
    if (pictures && !storable()) {
      pictures.dispose();
      pictures = undefined;
    }
    if (!root.dataset.scene && !complete()) el.first.hidden = true;
    sumUp();
  }
  paint();
});

const shared = decodeHome(location.hash);
if (shared) {
  said = shared.said;
  dark = Boolean(shared.dark);
} else if (quiet()) said = WORDS.map((_, i) => i);
// the page opens on the finished picture; anything else waits for its own
el.first.hidden = Boolean(shared) && !complete();
const { lang } = decodeUrlState(location.hash);
await speak(resolveInitialLocale(lang));
if (!shared && !quiet()) perform();
else sumUp();
void raise();
