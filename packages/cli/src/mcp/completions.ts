import { tFault } from '@deepvocab/core/i18n/types';
import { normalizeText, searchTerms } from '@deepvocab/core/lib/search';
import { isLocale, type Locale } from '@deepvocab/core/types';
import { packOf } from '../operations';
import type { LoadedDataset } from '../types';

const MAX_COMPLETIONS = 100;

export function rankCompletions(candidates: readonly string[], rawPrefix: string): string[] {
  const needle = normalizeText(rawPrefix);
  const unique = [...new Set(candidates)];
  const matched =
    needle === ''
      ? unique
      : [
          ...unique.filter((c) => normalizeText(c).startsWith(needle)),
          ...unique.filter((c) => {
            const norm = normalizeText(c);
            return !norm.startsWith(needle) && norm.includes(needle);
          }),
        ];
  return matched.slice(0, MAX_COMPLETIONS);
}

/**
 * Autocomplete term slugs: prefer direct prefix/substring matches on canonical slugs,
 * falling back to 8-language semantic/symptom discovery (e.g. "пластик" -> "fresnel")
 * only when no slug matches directly.
 */
export function completeTermSlug(vocab: LoadedDataset, prefix: string): string[] {
  const ids = vocab.terms.map((t) => t.id);
  const needle = normalizeText(prefix);
  if (needle === '') return rankCompletions(ids, '');

  const direct = rankCompletions(ids, prefix);
  if (direct.length > 0) return direct;

  const semantic = searchTerms(vocab.terms, prefix, 'en', {
    limit: 10,
    packs: vocab.packs,
    faults: vocab.faults,
  }).map((r) => r.term.id);

  return [...new Set(semantic)].slice(0, MAX_COMPLETIONS);
}

export function resolveContextLocale(context?: { arguments?: Record<string, string> }): Locale {
  const raw = context?.arguments?.lang;
  return raw && isLocale(raw) ? raw : 'en';
}

export function completeLocalizedSymptoms(
  vocab: LoadedDataset,
  prefix: string,
  context?: { arguments?: Record<string, string> },
): string[] {
  const pack = packOf(vocab, resolveContextLocale(context));
  const phrases = vocab.faults.map((f) => tFault(f, pack).phrase);
  return rankCompletions(phrases, prefix);
}
