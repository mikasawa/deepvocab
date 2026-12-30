import { clearStart, fellBefore, noteFall, noteStart } from '@/lib/once';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vite-plus/test';
import { TERM_BY_ID } from '@deepvocab/core/data/domains';
import { EN_HOME, HOME_WORD_IDS } from '@deepvocab/core/i18n/home/en';
import { loadHomeCopy } from '@deepvocab/core/i18n/home/loader';
import { LOCALES, TERM_IDS } from '@deepvocab/core/types';
import { fillHome, phrase } from '@/home/fill';
import {
  decodeHome,
  encodeHome,
  isAtlasAddress,
  promptFor,
  storedAfter,
  storedFor,
  SUBJECT,
  WORDS,
} from '@/home/words';
import {
  frameFor,
  HOME_VIEW,
  leanInto,
  limitView,
  STILL_FRAME,
  VIEW_LIMITS,
  WIDEST,
} from '@/home/scene/camera';
import { WORD_SLOTS } from '@/home/scene/shaders/common';

const WEB = path.resolve(import.meta.dirname, '../..');
const source = readFileSync(path.join(WEB, 'index.html'), 'utf8');
const html = fillHome(source, '/');

const index = (id: string) => WORDS.findIndex((word) => word.id === id);
const slots = (text = '') => [...text.matchAll(/\{\w+\}/g)].map(String).toSorted();

/** Every leaf of the copy as `next.eye.text` → text. */
function leaves(value: object, prefix = ''): Map<string, string> {
  return new Map(
    Object.entries(value).flatMap(([key, inner]: [string, unknown]) =>
      typeof inner === 'object' && inner !== null
        ? [...leaves(inner, `${prefix}${key}.`)]
        : [[prefix + key, String(inner)] as const],
    ),
  );
}

describe('the twelve words', () => {
  it('has one switch in the renderer for each word', () => {
    expect(WORDS.map(({ id }) => id)).toEqual(HOME_WORD_IDS);
    expect(WORDS).toHaveLength(WORD_SLOTS.length);
  });

  it('puts the exact trigger of each term in the prompt', () => {
    for (const word of WORDS)
      expect(TERM_BY_ID.get(word.id)?.triggerHighlight, word.id).toBe(word.phrase);
    expect(promptFor([])).toBe(`${SUBJECT}.`);
    expect(promptFor([4, 10])).toBe(`${SUBJECT}, Fresnel reflections, physically plausible bloom.`);
  });
});

describe('the address of a picture', () => {
  it('round-trips the words and the camera, whatever order the words come in', () => {
    const state = { said: [0, 4, 10], view: { az: -0.42, el: 0.3 } };
    expect(encodeHome(state)).toBe('#motivated-lighting+fresnel+bloom@-42,30');
    expect(decodeHome('#bloom+fresnel+motivated-lighting@-42,30')).toEqual(state);
    expect(decodeHome(encodeHome(state))).toEqual(state);
    expect(decodeHome('#fresnel%2Bbloom')).toEqual({ said: [4, 10], view: { ...HOME_VIEW } });
  });

  it('remembers a lamp that was put out, and only where there is one', () => {
    const view = { ...HOME_VIEW };
    const all = WORDS.map((_, i) => i);
    expect(encodeHome({ said: [0, 4], view, dark: true })).toBe(
      '#motivated-lighting+fresnel+lamp-off',
    );
    for (const said of [[0], [0, 4], all])
      for (const state of [
        { said, view, dark: true },
        { said, view: { az: 0.5, el: 0.3 } },
      ])
        expect(decodeHome(encodeHome(state))).toEqual(state);
    expect(decodeHome('#fresnel+lamp-off')?.dark).toBeUndefined();
  });

  it('is short for everything, and nothing has an address too', () => {
    const all = WORDS.map((_, i) => i);
    expect(encodeHome({ said: all, view: { ...HOME_VIEW } })).toBe('#all');
    expect(decodeHome('#all')?.said).toEqual(all);
    // without one, going back to a cleared picture would start the show again
    expect(encodeHome({ said: [], view: { ...HOME_VIEW } })).toBe('#plain');
    expect(decodeHome('#plain')).toEqual({ said: [], view: { ...HOME_VIEW } });
  });

  it('switches a lit word off among stored pictures, with the ones after it', () => {
    const upTo = (n: number) => WORDS.slice(0, n).map((_, i) => i);
    expect(storedAfter(upTo(11), 4)).toEqual(upTo(4));
    expect(storedAfter(upTo(11), 10)).toEqual(upTo(10));
    expect(storedAfter(upTo(11), 0)).toEqual([]);
    expect(storedAfter(upTo(3), 6)).toEqual(upTo(7));
  });

  it('finds the first stored picture that has every word somebody asked for', () => {
    expect(storedFor([])).toEqual([]);
    expect(storedFor([index('fresnel')])).toEqual([0, 1, 2, 3, 4]);
    expect(storedFor([index('bloom'), 0])).toContain(index('bloom'));
    expect(storedFor([2, 0, 1])).toEqual([0, 1, 2]);
  });

  it('ignores what it does not know and keeps the camera in bounds', () => {
    for (const hash of ['', '#', '#agents', '#lang=ja', '#%E0%A4%A', '#term=fresnel'])
      expect(decodeHome(hash), hash).toBeUndefined();
    const [low, high] = [VIEW_LIMITS.az[0], VIEW_LIMITS.el[1]];
    expect(decodeHome('#bloom@-999,999')?.view).toEqual({ az: low, el: high });
    expect(limitView({ az: 0, el: 0 }).el).toBeGreaterThan(0);
  });
});

describe('old links to the atlas', () => {
  const script = /<script>([\s\S]*?)<\/script>/.exec(source)?.[1] ?? '';
  const open = (search: string, hash: string) => {
    let went: string | undefined;
    const location = { search, hash, replace: (to: string) => (went = to) };
    runInNewContext(script, {
      location,
      addEventListener: () => undefined,
      document: { documentElement: { dataset: {} } },
      localStorage: { getItem: () => null },
      matchMedia: () => ({ matches: false }),
      navigator: { language: 'en' },
    });
    return went;
  };

  it.each([
    ['', '#term=fresnel'],
    ['', '#domain=graphics&term=fresnel&lang=ja'],
    ['', '#lang=ja&pack=fresnel,gtao'],
    ['?term=fresnel', ''],
    ['?utm_source=x', '#lab=bloom-hdr'],
    ['', '#view=routes'],
    ['', '#path=fix-plastic-3d'],
    ['', '#q=looks+plastic'],
  ])('passes %s%s on to /atlas/', (search, hash) => {
    expect(open(search, hash)).toBe(`atlas/${search}${hash}`);
    expect(isAtlasAddress(search + hash)).toBe(true);
  });

  it.each([
    ['', ''],
    ['', '#all'],
    ['', '#plain'],
    ['', '#fresnel+bloom@-42,8'],
    ['', '#lang=ja'],
    ['', '#agents'],
    ['?utm_source=x', ''],
  ])('keeps %s%s on the front page', (search, hash) => {
    expect(open(search, hash)).toBeUndefined();
    expect(isAtlasAddress(search + hash)).toBe(false);
  });
});

describe('the page itself', () => {
  it('has no element that the browser would scroll to when a picture is opened', () => {
    const ids = [...source.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id);
    for (const word of ['all', 'plain', ...WORDS.map(({ id }) => id)])
      expect(ids).not.toContain(word);
  });

  it('can be read without its script', () => {
    expect(html).not.toMatch(/%[a-z]+%|<!--(?:words|subject|room)-->/);
    expect(html).toContain(`<h1 data-t="heading">${EN_HOME.heading}</h1>`);
    expect(html).toContain(SUBJECT);
    expect(html.match(/data-word=/g)).toHaveLength(WORDS.length);
    for (const [, key = ''] of html.matchAll(/data-t="([^"]+)"/g))
      expect(phrase(EN_HOME, key).length, key).toBeGreaterThan(0);
  });

  it('runs in every browser that has WebGL2', () => {
    const files = readdirSync(path.join(WEB, 'src/home'), { recursive: true, encoding: 'utf8' });
    // array methods from 2022 and later: Safari 15 can draw the scene and has none of them
    for (const file of files.filter((name) => name.endsWith('.ts')))
      expect(readFileSync(path.join(WEB, 'src/home', file), 'utf8'), file).not.toMatch(
        /\.(?:toSorted|toReversed|toSpliced|findLast|findLastIndex|with)\(|Object\.groupBy|Promise\.withResolvers/,
      );
  });

  it('takes the number of words from the dataset', () => {
    expect(html.match(/data-term=/g)).toHaveLength(TERM_IDS.length);
    expect(source).not.toMatch(/\b\d+ words\b/);
    const readme = readFileSync(path.resolve(import.meta.dirname, '../../../../README.md'), 'utf8');
    expect(readme).toContain(`DeepVocab has ${TERM_IDS.length} of them`);
  });

  it('loads none of the atlas', () => {
    const files = [
      'main.ts',
      'stage.ts',
      'show.ts',
      'save.ts',
      'pictures.ts',
      'fill.ts',
      'words.ts',
    ];
    for (const file of files) {
      const code = readFileSync(path.join(WEB, 'src/home', file), 'utf8');
      expect(code, file).not.toMatch(/from '(?:react|@\/components|@\/styles)/);
    }
  });

  it('has a stored picture for every step, and covers every layout with it', () => {
    for (let n = 0; n <= WORDS.length; n++)
      expect(
        existsSync(path.join(WEB, 'public/home', `${String(n).padStart(2, '0')}.webp`)),
        String(n),
      ).toBe(true);
    for (let aspect = 1; aspect <= WIDEST; aspect += 0.05) {
      const { cx, cy, halfW, halfH } = frameFor(aspect);
      expect(Math.abs(cx - STILL_FRAME.cx) + halfW, `${aspect}`).toBeLessThanOrEqual(
        STILL_FRAME.halfW + 1e-6,
      );
      expect(Math.abs(cy - STILL_FRAME.cy) + halfH, `${aspect}`).toBeLessThanOrEqual(
        STILL_FRAME.halfH + 1e-6,
      );
    }
  });
});

describe.each(LOCALES)('front page in %s', (locale) => {
  it('is complete, keeps its placeholders and never contradicts the switches', async () => {
    const copy = leaves(await loadHomeCopy(locale));
    const english = leaves(EN_HOME);
    expect([...copy.keys()].toSorted()).toEqual([...english.keys()].toSorted());
    for (const [key, text] of copy) {
      expect(text.trim(), key).not.toBe('');
      expect(slots(text), key).toEqual(slots(english.get(key)));
      if (locale !== 'en') expect(text, key).not.toBe(english.get(key));
      // short enough to read while the show runs
      if (key.endsWith('.does')) expect(text.length, `${key}: ${text}`).toBeLessThanOrEqual(46);
    }
  });
});

describe('leaning in', () => {
  it('starts from the whole picture and ends with the point in the middle', () => {
    const whole = frameFor(2);
    expect(leanInto(whole, [0.8, 0.7], 2, 0)).toEqual(whole);
    const close = leanInto(whole, [0.8, 0.7], 2, 1);
    expect(close.halfW).toBeCloseTo(whole.halfW / 2);
    expect(close.cx).toBeCloseTo(whole.cx + 0.6 * whole.halfW);
    expect(close.cy).toBeCloseTo(whole.cy - 0.4 * whole.halfH);
  });
});

describe('starting the scene', () => {
  const store = () => {
    const kept = new Map<string, string>();
    return {
      getItem: (key: string) => kept.get(key) ?? null,
      setItem: (key: string, value: string) => void kept.set(key, value),
      removeItem: (key: string) => void kept.delete(key),
    };
  };

  it('is not repeated on a machine where it went wrong, until a month has passed', () => {
    const notes = store();
    const day = 24 * 3600 * 1000;
    expect(fellBefore('a', day, notes)).toBe(false);
    noteFall('a', day, notes);
    expect(fellBefore('a', day + 1, notes)).toBe(true);
    expect(fellBefore('b', day + 1, notes)).toBe(false);
    expect(fellBefore('a', 32 * day, notes)).toBe(false);
  });

  it('counts a start without an ending for a day, unless it may still be under way', () => {
    const notes = store();
    const day = 24 * 3600 * 1000;
    noteStart('a', day, notes);
    expect(fellBefore('a', day + 5000, notes)).toBe(false);
    expect(fellBefore('a', day + 60_000, notes)).toBe(true);
    expect(fellBefore('a', 2 * day + 1, notes)).toBe(false);
  });

  it('is taken back only by the tab that noted it', () => {
    const notes = store();
    const healthy = noteStart('a', 1000, notes);
    noteStart('a', 2000, notes);
    clearStart('a', healthy, notes);
    expect(fellBefore('a', 60_000, notes)).toBe(true);
    const own = noteStart('a', 3000, notes);
    clearStart('a', own, notes);
    expect(fellBefore('a', 60_000, notes)).toBe(false);
    noteFall('a', 4000, notes);
    clearStart('a', own, notes);
    expect(fellBefore('a', 5000, notes)).toBe(true);
  });
});
