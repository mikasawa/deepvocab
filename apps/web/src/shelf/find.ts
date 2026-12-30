/** Search over every word, by name or by complaint. Loaded when somebody starts to type. */
import { ALL_TERMS } from '@deepvocab/core/data/domains';
import { FAULTS } from '@deepvocab/core/data/faults';
import { PATH_BY_ID } from '@deepvocab/core/data/paths';
import { PLAIN_COMPLAINTS } from '@deepvocab/core/data/plain-complaints';
import type { AnyPack } from '@deepvocab/core/i18n/types';
import {
  answersOnly,
  correctNames,
  matchCuratedFault,
  normalizeText,
  searchTerms,
} from '@deepvocab/core/lib/search';
import type { Locale } from '@deepvocab/core/types';

export function searchWords(query: string, locale: Locale, packs: readonly AnyPack[]) {
  const find = (text: string) =>
    answersOnly(
      searchTerms(ALL_TERMS, text, locale, {
        limit: ALL_TERMS.length,
        packs,
        faults: FAULTS,
        plain: PLAIN_COMPLAINTS,
      }),
    );
  let matches = find(query);
  if (!matches.length) {
    const corrected = correctNames(ALL_TERMS, query);
    if (corrected) matches = find(corrected);
  }
  const match = matchCuratedFault(FAULTS, query, packs);
  const matchedPhrase = new Map<string, string>();
  for (const { term, matchedVaguePhrase } of matches) {
    if (matchedVaguePhrase) matchedPhrase.set(term.id, matchedVaguePhrase);
  }
  return {
    results: matches.map(({ term }) => term),
    matchedPhrase,
    matchedRoute: PATH_BY_ID.get(match?.fault.recommendedPathId ?? ''),
    exactFault:
      match && normalizeText(match.phrase) === normalizeText(query) ? match.fault : undefined,
  };
}
