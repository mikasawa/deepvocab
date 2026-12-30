import { PLAIN_COMPLAINTS } from '@deepvocab/core/data/plain-complaints';
import { sharePath } from '@deepvocab/core/data/share';
import {
  tDomain,
  tPath,
  tSpecimen,
  tTerm,
  type PartialLocalePack,
} from '@deepvocab/core/i18n/types';
import {
  PROMPT_PACK_RECOMMENDED_MAX,
  PROMPT_PACK_SWEET_SPOT,
  formatPromptPack,
  formatRouteCodingBrief,
  formatVisualPrompt,
} from '@deepvocab/core/lib/prompt-pack';
import {
  SEARCH_DIRECT_SCORE,
  matchCuratedFault,
  normalizeText,
  searchTerms,
  tokenize,
} from '@deepvocab/core/lib/search';
import { oneLine, routeCoreTermIds } from '@deepvocab/core/lib/shared';
import {
  LOCALES,
  PROMPT_PACK_FORMATS,
  TERM_LEVELS,
  isLocale,
  type Locale,
  type SearchResult,
  type VocabTerm,
} from '@deepvocab/core/types';
import {
  PATH_FORMATS,
  PHRASE_MODES,
  UsageError,
  type DomainsResult,
  type HitListResult,
  type HitSummary,
  type LoadedDataset,
  type PackResult,
  type PathFormat,
  type PathsResult,
  type PhraseResult,
  type RecommendedRoute,
  type TermDetailResult,
} from './types';

export function packOf(vocab: LoadedDataset, locale: Locale): PartialLocalePack | undefined {
  return locale === 'en' ? undefined : vocab.packByLocale.get(locale);
}

export function termUrl(vocab: LoadedDataset, id: string): string {
  return vocab.termUrls.get(id) ?? `${vocab.baseUrl}/${sharePath({ kind: 'term', id })}`;
}

export function pathUrl(vocab: LoadedDataset, id: string): string {
  return vocab.pathUrls.get(id) ?? `${vocab.baseUrl}/${sharePath({ kind: 'recipe', id })}`;
}

export function findTerm(vocab: LoadedDataset, slug: string): VocabTerm | null {
  const id = normalizeText(slug).replace(/ /g, '-');
  return vocab.terms.find((t) => t.id === id) ?? null;
}

export function suggest(vocab: LoadedDataset, query: string, lang: Locale): string[] {
  return searchTerms(vocab.terms, query, lang, { limit: 3, packs: vocab.packs }).map(
    (r) => r.term.id,
  );
}

export function detectLang(text: string): Locale {
  if (/\p{Script=Hangul}/u.test(text)) return 'ko';
  if (/[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(text)) return 'ja';
  if (/\p{Script=Han}/u.test(text)) return 'zh';
  if (/\p{Script=Cyrillic}/u.test(text)) return 'ru';
  return 'en';
}

export function oneOf<T extends string>(list: readonly T[], value: string): T | undefined {
  return list.find((item) => item === value);
}

export function resolveLang(lang: string | null | undefined, text: string): Locale {
  if (lang === undefined || lang === null || lang === '') return detectLang(text);
  if (!isLocale(lang)) {
    throw new UsageError(`--lang must be one of: ${LOCALES.join(', ')}`);
  }
  return lang;
}

function toLimit(value: number | string | null | undefined, fallback: number): number {
  if (value === undefined || value === null || value === '') return fallback;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) throw new UsageError('limit must be a positive integer');
  return Math.min(n, 100);
}

function overloadWarning(locale: Locale, count: number): string {
  const [min, max] = PROMPT_PACK_SWEET_SPOT;
  return locale === 'ru'
    ? `Внимание: ${count} терминов. Больше ${PROMPT_PACK_RECOMMENDED_MAX} — бриф размывается; оптимально ${min}–${max}.`
    : `Warning: ${count} terms. Above ${PROMPT_PACK_RECOMMENDED_MAX}, briefs blur into generic output (${min}–${max} is ideal).`;
}

function summarizeHit(vocab: LoadedDataset, hit: SearchResult, lang: Locale): HitSummary {
  const t = tTerm(hit.term, packOf(vocab, lang));
  return {
    id: t.id,
    term: t.term,
    domainId: t.domainId,
    categoryId: t.categoryId,
    level: t.level,
    score: hit.score,
    reason: hit.reason,
    matchedVaguePhrase: hit.matchedVaguePhrase ?? null,
    summary: t.summary,
    insteadOf: t.insteadOf,
    promptFragment: t.promptFragment,
    imagePrompt: t.imagePrompt ?? null,
    triggerHighlight: t.triggerHighlight ?? t.term,
    pitfall: t.pitfall,
    specimenId: t.specimenId,
    url: termUrl(vocab, t.id),
  };
}

export function recommendRoute(
  vocab: LoadedDataset,
  query: string,
  lang: Locale,
): RecommendedRoute | null {
  const match = matchCuratedFault(vocab.faults, query, vocab.packs);
  if (!match?.fault.recommendedPathId) return null;
  const raw = vocab.paths.find((x) => x.id === match.fault.recommendedPathId);
  if (!raw) return null;
  const localized = tPath(raw, packOf(vocab, lang));
  return {
    id: raw.id,
    title: localized.title,
    symptom: localized.symptom ?? null,
    matchedPhrase: match.phrase,
    faultId: match.fault.id,
    coreTermIds: routeCoreTermIds(raw, vocab.routeBudget[1]),
    hasImagePrompt: Boolean(raw.imagePrompt),
    url: pathUrl(vocab, raw.id),
  };
}

function phraseTerms(
  vocab: LoadedDataset,
  query: string,
  lang: Locale,
  limit: number,
): VocabTerm[] {
  const norm = normalizeText(query);
  const exact =
    findTerm(vocab, query) ??
    vocab.terms.find(
      (t) =>
        normalizeText(t.term) === norm ||
        (t.aliases ?? []).some((alias) => normalizeText(alias) === norm) ||
        vocab.packs.some((pack) => {
          const termCopy: Readonly<Record<string, { label?: string } | undefined>> = pack.terms;
          const label = termCopy[t.id]?.label;
          return Boolean(label && normalizeText(label) === norm);
        }),
    );
  if (exact) return [exact];

  let hits = searchTerms(vocab.terms, query, lang, { limit, packs: vocab.packs });
  const topScore = hits[0]?.score ?? 0;
  const needsFaults =
    hits.length === 0 ||
    topScore < SEARCH_DIRECT_SCORE ||
    (tokenize(query).length >= 5 && hits.some((hit) => hit.score < SEARCH_DIRECT_SCORE));
  if (needsFaults) {
    hits = searchTerms(vocab.terms, query, lang, {
      limit,
      packs: vocab.packs,
      faults: vocab.faults,
      plain: PLAIN_COMPLAINTS,
    });
  }
  return hits.map((hit) => hit.term);
}

export function opPhrase(
  vocab: LoadedDataset,
  args: { query?: string; mode?: string; lang?: string; limit?: number | string },
): PhraseResult {
  const q = oneLine(args.query ?? '');
  if (!q) throw new UsageError('phrase needs a term or symptom, e.g. "looks plastic"');
  const mode = oneOf(PHRASE_MODES, args.mode ?? 'code');
  if (!mode) {
    throw new UsageError(`--mode must be one of: ${PHRASE_MODES.join(', ')}`);
  }
  const locale = resolveLang(args.lang, q);
  const pack = packOf(vocab, locale);
  const terms = phraseTerms(vocab, q, locale, toLimit(args.limit, 3));
  return {
    query: q,
    lang: locale,
    results: terms.map((raw) => {
      const t = tTerm(raw, pack);
      return {
        id: t.id,
        term: t.term,
        triggerHighlight: t.triggerHighlight ?? t.term,
        mode,
        phrase: (mode === 'image' ? t.imagePrompt : undefined) ?? t.promptFragment,
        avoid: t.pitfall,
        url: termUrl(vocab, t.id),
      };
    }),
  };
}

export function opTranslate(
  vocab: LoadedDataset,
  args: { symptom?: string; lang?: string; limit?: number | string },
): HitListResult {
  const query = oneLine(args.symptom ?? '');
  if (query === '') throw new UsageError('translate needs a symptom, e.g. "looks plastic"');
  const locale = resolveLang(args.lang, query);
  const hits = searchTerms(vocab.terms, query, locale, {
    limit: toLimit(args.limit, 5),
    packs: vocab.packs,
    faults: vocab.faults,
    plain: PLAIN_COMPLAINTS,
  });
  return {
    query,
    lang: locale,
    recommendedPath: recommendRoute(vocab, query, locale),
    results: hits.map((h) => summarizeHit(vocab, h, locale)),
  };
}

export function opSearch(
  vocab: LoadedDataset,
  args: {
    query?: string;
    domain?: string;
    level?: string;
    lang?: string;
    limit?: number | string;
  },
): HitListResult {
  const q = oneLine(args.query ?? '');
  if (q === '') throw new UsageError('search needs a query');
  const matchedDomain = args.domain ? vocab.domains.find((d) => d.id === args.domain) : undefined;
  if (args.domain && !matchedDomain) {
    throw new UsageError(
      `unknown domain "${args.domain}". Known: ${vocab.domains.map((d) => d.id).join(', ')}`,
    );
  }
  const matchedLevel = args.level ? oneOf(TERM_LEVELS, args.level) : undefined;
  if (args.level && !matchedLevel) {
    throw new UsageError(`level must be one of: ${TERM_LEVELS.join(', ')}`);
  }
  const locale = resolveLang(args.lang, q);
  const hits = searchTerms(vocab.terms, q, locale, {
    domainId: matchedDomain?.id,
    level: matchedLevel,
    limit: toLimit(args.limit, 10),
    packs: vocab.packs,
    faults: vocab.faults,
    plain: PLAIN_COMPLAINTS,
  });
  return { query: q, lang: locale, results: hits.map((h) => summarizeHit(vocab, h, locale)) };
}

export function opGet(
  vocab: LoadedDataset,
  args: { slug?: string; lang?: string },
): TermDetailResult {
  if (!args.slug) throw new UsageError('get needs a term slug, e.g. fresnel');
  const locale = resolveLang(args.lang, '');
  const raw = findTerm(vocab, args.slug);
  if (!raw) {
    const hints = suggest(vocab, args.slug, locale);
    throw new UsageError(
      `unknown term "${args.slug}"${hints.length ? `. Did you mean: ${hints.join(', ')}?` : ''}`,
    );
  }
  const pack = packOf(vocab, locale);
  const t = tTerm(raw, pack);
  const names = new Map(vocab.terms.map((x) => [x.id, x.term]));
  const rawSpecimen = vocab.specimens.find((s) => s.id === t.specimenId) ?? null;
  const specimen = rawSpecimen ? tSpecimen(rawSpecimen, pack) : null;
  return {
    lang: locale,
    id: t.id,
    term: t.term,
    aliases: t.aliases ?? [],
    domainId: t.domainId,
    categoryId: t.categoryId,
    level: t.level,
    summary: t.summary,
    explanation: t.explanation,
    naive: t.naiveVsCraft.naive,
    craft: t.naiveVsCraft.craft,
    insteadOf: t.insteadOf,
    promptFragment: t.promptFragment,
    imagePrompt: t.imagePrompt ?? null,
    triggerHighlight: t.triggerHighlight ?? t.term,
    pitfall: t.pitfall,
    related: t.relatedIds.map((id) => ({ id, term: names.get(id) ?? id })),
    specimen: specimen ? { id: specimen.id, title: specimen.title } : null,
    tags: t.tags ?? [],
    url: termUrl(vocab, t.id),
  };
}

function parseIds(input: string | readonly string[] | undefined): string[] {
  const list = Array.isArray(input) ? input : String(input ?? '').split(',');
  return list.map((s) => String(s).trim()).filter((s) => s !== '');
}

export function opPack(
  vocab: LoadedDataset,
  args: { termIds?: string | readonly string[]; format?: string; lang?: string; title?: string },
): PackResult {
  const ids = parseIds(args.termIds);
  if (ids.length === 0) throw new UsageError('pack needs term ids, e.g. fresnel,contact-shadows');
  const fmt = oneOf(PROMPT_PACK_FORMATS, args.format || 'agent-brief');
  if (!fmt) {
    throw new UsageError(`format must be one of: ${PROMPT_PACK_FORMATS.join(', ')}`);
  }
  const locale = resolveLang(args.lang, '');
  const terms: VocabTerm[] = [];
  const seen = new Set<string>();
  const unknown: string[] = [];
  for (const id of ids) {
    const t = findTerm(vocab, id);
    if (!t) {
      unknown.push(id);
    } else if (!seen.has(t.id)) {
      seen.add(t.id);
      terms.push(t);
    }
  }
  if (unknown.length > 0) {
    const hints = unknown.map((id) => {
      const s = suggest(vocab, id.replace(/-/g, ' '), locale);
      return s.length ? `${id} (did you mean ${s.join(', ')}?)` : id;
    });
    throw new UsageError(`unknown term ids: ${hints.join('; ')}`);
  }
  const text = formatPromptPack(terms, vocab.domains, fmt, locale, {
    title: args.title,
    pack: packOf(vocab, locale),
  });
  const count = terms.length;
  const warning = count > PROMPT_PACK_RECOMMENDED_MAX ? overloadWarning(locale, count) : null;
  return { lang: locale, format: fmt, count, termIds: terms.map((t) => t.id), warning, text };
}

export function opPaths(
  vocab: LoadedDataset,
  args: { pathId?: string; lang?: string; format?: string; subject?: string },
): PathsResult {
  const locale = resolveLang(args.lang, '');
  const pack = packOf(vocab, locale);
  let format: PathFormat | undefined;
  if (args.format !== undefined && args.format !== '') {
    const matched = oneOf(PATH_FORMATS, args.format);
    if (!matched) {
      throw new UsageError(`format must be one of: ${PATH_FORMATS.join(', ')}`);
    }
    if (!args.pathId) throw new UsageError('--format needs a route id, e.g. path fix-plastic-3d');
    format = matched;
  }
  const describe = (raw: (typeof vocab.paths)[number]) => {
    const p = tPath(raw, pack);
    return {
      id: p.id,
      featured: p.featured === true,
      title: p.title,
      subtitle: p.subtitle,
      symptom: p.symptom ?? null,
      domainIds: p.domainIds,
      estimatedMinutes: p.estimatedMinutes,
      termIds: p.termIds,
      coreTermIds: routeCoreTermIds(raw, vocab.routeBudget[1]),
      url: pathUrl(vocab, raw.id),
    };
  };
  if (!args.pathId) {
    const ordered = [
      ...vocab.paths.filter((p) => p.featured),
      ...vocab.paths.filter((p) => !p.featured),
    ];
    return { lang: locale, budget: vocab.routeBudget, paths: ordered.map(describe) };
  }
  const raw = vocab.paths.find((x) => x.id === args.pathId);
  if (!raw) {
    throw new UsageError(
      `unknown path "${args.pathId}". Known: ${vocab.paths.map((x) => x.id).join(', ')}`,
    );
  }
  const localized = tPath(raw, pack);
  const base = describe(raw);
  const coreIds = new Set(base.coreTermIds);
  const terms = raw.termIds
    .map((id) => findTerm(vocab, id))
    .filter((t): t is VocabTerm => t !== null);
  const termById = new Map(terms.map((t) => [t.id, t]));
  const core = base.coreTermIds
    .map((id) => termById.get(id))
    .filter((t): t is VocabTerm => t !== undefined);
  const steps = new Map((localized.steps ?? []).map((s) => [s.termId, s]));
  const visualPrompt = formatVisualPrompt(core, locale, {
    route: raw,
    subject: args.subject,
    pack,
  });
  const codingBrief = formatRouteCodingBrief(raw, core, locale, {
    subject: args.subject,
    shareUrl: base.url,
    pack,
  });
  const brief = formatPromptPack(core, vocab.domains, 'agent-brief', locale, {
    title: localized.title,
    pack,
  });
  const result: PathsResult = {
    lang: locale,
    path: {
      ...base,
      beforeLabel: localized.beforeLabel ?? null,
      afterLabel: localized.afterLabel ?? null,
      coverSpecimenId: raw.coverSpecimenId ?? null,
      budget: vocab.routeBudget,
      terms: terms.map((rawTerm) => {
        const t = tTerm(rawTerm, pack);
        const step = steps.get(t.id);
        return {
          id: t.id,
          term: t.term,
          summary: t.summary,
          core: coreIds.has(t.id),
          why: step ? step.why : null,
          lookFor: step ? step.lookFor : null,
          optional: step ? step.optional === true : !coreIds.has(t.id),
          url: termUrl(vocab, t.id),
        };
      }),
      imagePrompt: localized.imagePrompt ?? null,
      verification: localized.verification ?? null,
      visualPrompt,
      codingBrief,
      brief,
    },
  };
  if (format && format !== 'route') {
    result.format = format;
    result.text =
      format === 'image'
        ? `${visualPrompt}\n`
        : format === 'coding-brief'
          ? codingBrief
          : format === 'agent-brief'
            ? brief
            : formatPromptPack(core, vocab.domains, format, locale, {
                title: localized.title,
                pack,
              });
  }
  return result;
}

export function opDomains(vocab: LoadedDataset, args: { lang?: string } = {}): DomainsResult {
  const locale = resolveLang(args.lang, '');
  const pack = packOf(vocab, locale);
  return {
    lang: locale,
    counts: vocab.counts,
    domains: vocab.domains.map((raw) => {
      const d = tDomain(raw, pack);
      return {
        id: d.id,
        name: d.name,
        tagline: d.tagline,
        termCount: raw.terms.length,
        categories: d.categories.map((c) => ({
          id: c.id,
          name: c.name,
          termCount: raw.terms.filter((t) => t.categoryId === c.id).length,
        })),
      };
    }),
  };
}
