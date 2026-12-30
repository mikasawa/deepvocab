/**
 * Writes the English copy and the twelve words into `index.html` when the
 * site is built, so the page can be read before (and without) its script and the
 * words exist in one place only. Runs in Vite's config and in tests.
 */
import { EN_HOME } from '@deepvocab/core/i18n/home/en';
import { escapeHtml as escape, shelfHtml } from '../shelf/html';
import { phrase } from './phrase';
import { SUBJECT, WORDS } from './words';

export { phrase };

/** A line may break before a phrase, never between it and its comma. */
const phrases = (put: (word: (typeof WORDS)[number]) => string) =>
  WORDS.map((word, i) => `<span>${put(word)}${i < WORDS.length - 1 ? ',' : '.'}</span>`).join(
    '\n              ',
  );
/** Every word is in the prompt all the time; pressing one takes it out or puts it back. */
const words = () =>
  phrases(
    ({ id, phrase: said }) =>
      `<button type="button" data-word="${id}" aria-pressed="true">${escape(said)}</button>`,
  );
/** The same lines without the buttons. */
const room = () => `${SUBJECT}, ${phrases(({ phrase: said }) => `<b>${escape(said)}</b>`)}`;

/** The atlas only needs the shelf: React fills in the rest. */
export const fillAtlas = (html: string, base: string): string =>
  html.replace('<!--shelf-->', () => shelfHtml(base));

export function fillHome(html: string, base: string): string {
  return (
    html
      .replace(
        /(<(\w+)\b[^>]*\sdata-t="([\w.-]+)"[^>]*>)\s*(<\/\2>)/g,
        (_all, open: string, _tag: string, key: string, close: string) =>
          `${open}${escape(phrase(EN_HOME, key))}${close}`,
      )
      .replaceAll('%title%', escape(EN_HOME.title))
      .replaceAll('%description%', escape(EN_HOME.description))
      .replaceAll('%heading%', escape(EN_HOME.heading))
      .replaceAll('%bare%', escape(EN_HOME.picture.bare))
      .replaceAll('%prompt%', escape(EN_HOME.prompt))
      .replace('<!--subject-->', SUBJECT)
      .replace('<!--words-->', words)
      .replace('<!--room-->', room)
      // last: its own copy has attributes of its own
      .replace('<!--shelf-->', () => shelfHtml(base))
  );
}
