/**
 * What the shelf says about each word in one language: the names of the groups,
 * the translated name of every word, and the complaint it answers. The build
 * cuts this out of the locale packs, so a page can list the words in Russian
 * without downloading everything Russian. See `namesPlugin`.
 */
import { ALL_TERMS, DOMAINS } from '@deepvocab/core/data/domains';
import { loadLocalePack } from '@deepvocab/core/i18n/loader';
import { tTerm } from '@deepvocab/core/i18n/types';
import { LOCALES, type Locale } from '@deepvocab/core/types';
import { complaintOf, groupName, quote } from '../components/layout/term-meta';

export interface Names {
  groups: Record<string, string>;
  /** Under the English name: its translation, or in English the complaint. */
  under: Record<string, string>;
}

export async function namesIn(locale: Locale): Promise<Names> {
  const pack = await loadLocalePack(locale);
  const under = Object.fromEntries(
    ALL_TERMS.map((term) => [
      term.id,
      tTerm(term, pack).label ?? quote(locale, complaintOf(term, pack)),
    ]),
  );
  const groups = Object.fromEntries(DOMAINS.map(({ id }) => [id, groupName(id, pack)]));
  return { groups, under };
}

const NAMES = 'virtual:deepvocab/names';

/** `virtual:deepvocab/names` loads the names of one language, each as a chunk of its own. */
export const namesPlugin = () => ({
  name: 'deepvocab:names',
  resolveId: (id: string) => (id.startsWith(NAMES) ? `\0${id}` : undefined),
  async load(id: string) {
    if (!id.startsWith(`\0${NAMES}`)) return undefined;
    const locale = LOCALES.find((code) => id === `\0${NAMES}/${code}`);
    if (locale) return `export default ${JSON.stringify(await namesIn(locale))}`;
    const loaders = LOCALES.map((code) => `${code}: () => import('${NAMES}/${code}')`);
    return `const load = { ${loaders.join(', ')} };
export const loadNames = async (locale) => (await load[locale]()).default;`;
  },
});
