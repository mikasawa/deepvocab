import { describe, expect, it } from 'vite-plus/test';
import { ALL_TERMS, TERM_BY_ID } from '../data/domains';
import { FAULTS } from '../data/faults';
import { PLAIN_COMPLAINTS } from '../data/plain-complaints';
import { answersOnly, correctNames, normalizeText, searchTerms } from '../lib/search';
import { loadLocalePack } from '../i18n/loader';
import { LOCALES, type Locale } from '../types/vocab';

async function ask(query: string, locale: Locale = 'en') {
  const packs = locale === 'en' ? [] : [await loadLocalePack(locale)];
  return answersOnly(
    searchTerms(ALL_TERMS, query, locale, {
      limit: ALL_TERMS.length,
      packs,
      faults: FAULTS,
      plain: PLAIN_COMPLAINTS,
    }),
  ).map(({ term }) => term.id);
}

describe('everyday complaints', () => {
  it('names real words and has phrases in every language', () => {
    for (const { id, termIds, phrases } of PLAIN_COMPLAINTS) {
      expect(
        termIds.filter((termId) => !TERM_BY_ID.has(termId)),
        id,
      ).toEqual([]);
      for (const locale of LOCALES) expect(phrases[locale].length, id).toBeGreaterThan(0);
    }
  });

  it('answers every one of its own phrases with the words it names', async () => {
    for (const { termIds, phrases } of PLAIN_COMPLAINTS)
      for (const locale of LOCALES)
        for (const phrase of phrases[locale])
          // oxlint-disable-next-line no-await-in-loop -- Order makes a failure readable.
          expect(await ask(phrase, locale), `${locale}: ${phrase}`).toEqual(
            expect.arrayContaining(termIds.slice(0, 2)),
          );
  });

  it.each([
    ['looks fake', 'en', 'motivated-lighting'],
    ['not realistic', 'en', 'motivated-lighting'],
    ['slow', 'en', 'interruptible-transitions'],
    ['feels cheap', 'en', 'visual-hierarchy'],
    ['why is my website so ugly?', 'en', 'visual-hierarchy'],
    ['my website is boring', 'en', 'visual-hierarchy'],
    ['colors are off', 'en', 'kelvin-color-temperature'],
    ['too dark', 'en', 'multi-bounce-gi'],
    ['некрасиво', 'ru', 'visual-hierarchy'],
    ['медленно', 'ru', 'interruptible-transitions'],
    ['сайт выглядит дёшево', 'ru', 'visual-hierarchy'],
    ['sieht hässlich aus', 'de', 'visual-hierarchy'],
    ['看起来很假', 'zh', 'motivated-lighting'],
    ['なんかダサい', 'ja', 'visual-hierarchy'],
  ] as const)('“%s” (%s) leads with %s', async (query, locale, first) => {
    const found = await ask(query, locale);
    expect(found[0]).toBe(first);
    expect(found.length).toBeGreaterThan(3);
  });

  it('a word typed by name stands alone', async () => {
    expect(await ask('hitstop')).toEqual(['hitstop']);
    expect(await ask('bounce')).not.toContain('family-of-angles');
    expect(await ask('badges')).not.toContain('microfacet-roughness');
  });

  it('puts misspelt names right and leaves everything else alone', () => {
    expect(correctNames(ALL_TERMS, 'fresnal')).toBe('fresnel');
    expect(correctNames(ALL_TERMS, 'hitstpo')).toBe('hitstop');
    expect(correctNames(ALL_TERMS, normalizeText('zzzzzzzz'))).toBeUndefined();
  });
});
