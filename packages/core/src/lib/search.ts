/**
 * Instant, zero-dependency, multilingual search and
 * "Say This Instead" vague-to-precise matching engine.
 *
 * Ranking tiers (higher always wins over lower):
 *   exact term > term prefix > alias / native label > vague `insteadOf` phrase >
 *   tag / summary > explanation
 *
 * The canonical English base is always indexed. When locale packs are passed,
 * the active locale's copy (native labels, `insteadOf`, summaries) is searched
 * first at full weight; English and any other loaded locale are searched with a
 * small penalty, so a Japanese user typing "looks plastic" (or an English user
 * pasting a Russian complaint) still lands.
 */
import type { PlainComplaint } from '../data/plain-complaints';
import { tFault, tTerm, type AnyPack } from '../i18n/types';
import type {
  DomainId,
  Fault,
  Locale,
  SearchMatchReason,
  SearchResult,
  TermLevel,
  VocabTerm,
} from '../types/vocab';

// ─── Score tiers ────────────────────────────────────────────────────────────

const SCORE = {
  exactTerm: 1000,
  termPrefix: 900,
  termWords: 850,
  exactAlias: 800,
  aliasWords: 750,
  exactVague: 700,
  /** A curated complaint typed as it is written. */
  exactFault: 698,
  /** An everyday complaint that covers the whole query. */
  plain: 690,
  vagueWords: 650,
  vagueContained: 640,
  vaguePartial: 560,
  vagueFault: 480,
  /** One that covers half of it or more, and one that covers less. */
  plainPart: 440,
  tag: 420,
  summary: 380,
  plainTrace: 300,
  explanation: 200,
} as const;

/** Minimum score of a direct term/alias/vague/tag/summary match (above multi-clause fallback). */
export const SEARCH_DIRECT_SCORE: number = SCORE.summary;

/** Multiplier for matches found in the non-active locale. */
const OTHER_LOCALE_PENALTY = 0.92;

/** Minimum share of meaningful query tokens a vague phrase must cover. */
const PARTIAL_COVERAGE_MIN = 0.6;

// ─── Normalization ──────────────────────────────────────────────────────────

const STOPWORDS = new Set([
  // en
  'a',
  'an',
  'the',
  'is',
  'it',
  'its',
  'my',
  'our',
  'and',
  'or',
  'of',
  'to',
  'too',
  'very',
  'so',
  'this',
  'that',
  'are',
  'be',
  'kinda',
  'just',
  'bit',
  'really',
  'in',
  'on',
  'at',
  'for',
  'with',
  'from',
  'into',
  'by',
  'as',
  'but',
  'way',
  'super',
  'kind',
  'sort',
  'still',
  'whole',
  'entire',
  'all',
  'things',
  'stuff',
  'everything',
  'anything',
  // ru
  'и',
  'а',
  'но',
  'это',
  'как',
  'слишком',
  'очень',
  'мой',
  'моя',
  'мое',
  'мои',
  'у',
  'в',
  'во',
  'на',
  'же',
  'так',
  'все',
  'вся',
  'весь',
  'всех',
  'то',
  'какой',
  'какая',
  'какое',
  'какие',
  'немного',
  'прям',
  'прямо',
  'просто',
  'вообще',
  'по',
  'из',
  'от',
  'для',
  'при',
  'под',
  'над',
  'что',
  'когда',
  'если',
  'чем',
  'или',
  'уже',
  'еще',
  'даже',
  'там',
  'тут',
  'здесь',
  'типа',
  'будто',
  'словно',
  'не',
  'ни',
  'без',
  'нет',
  // es / fr / de
  'el',
  'la',
  'los',
  'las',
  'un',
  'una',
  'de',
  'del',
  'en',
  'con',
  'por',
  'para',
  'muy',
  'demasiado',
  'como',
  'que',
  'es',
  'son',
  'todo',
  'toda',
  'se',
  'lo',
  'al',
  'y',
  'o',
  'no',
  'sin',
  'ni',
  'mas',
  'esta',
  'estan',
  'este',
  'esto',
  'mi',
  'mis',
  'su',
  'sus',
  'le',
  'les',
  'des',
  'du',
  'une',
  'et',
  'ou',
  'trop',
  'tres',
  'comme',
  'est',
  'sont',
  'tout',
  'tous',
  'dans',
  'sur',
  'avec',
  'pour',
  'plus',
  'qui',
  'l',
  'd',
  'c',
  's',
  'n',
  'j',
  'm',
  't',
  'qu',
  'ce',
  'ca',
  'ne',
  'pas',
  'au',
  'aux',
  'ma',
  'mon',
  'mes',
  'der',
  'die',
  'das',
  'ein',
  'eine',
  'und',
  'oder',
  'zu',
  'sehr',
  'wie',
  'ist',
  'sind',
  'alles',
  'alle',
  'mit',
  'auf',
  'im',
  'am',
  'von',
  'fur',
  'auch',
  'nicht',
  'kein',
  'keine',
  'sie',
  'er',
  'mein',
  'meine',
  'bei',
  'nach',
  'aus',
]);

/** Complaint filler verbs/adverbs stripped only when matching long multi-clause complaints. */
const COMPLAINT_FILLERS = new Set([
  'look',
  'looks',
  'looking',
  'feel',
  'feels',
  'feeling',
  'sound',
  'sounds',
  'sounding',
  'seem',
  'seems',
  'seeming',
  'get',
  'gets',
  'make',
  'makes',
  'like',
  'completely',
  'totally',
  'always',
  'every',
  'выглядит',
  'выглядят',
  'кажется',
  'кажутся',
  'ощущается',
  'ощущаются',
  'смотрится',
  'смотрятся',
  'звучит',
  'звучат',
  'становится',
  'становятся',
  'совсем',
  'полностью',
  'parece',
  'parecen',
  'siente',
  'sienten',
  've',
  'ven',
  'suena',
  'suenan',
  'queda',
  'quedan',
  'resulta',
  'resultan',
  'hace',
  'hacen',
  'semble',
  'semblent',
  'parait',
  'paraissent',
  'air',
  'sent',
  'sentent',
  'sonne',
  'sonnent',
  'fait',
  'font',
  'rend',
  'rendent',
  'wirkt',
  'wirken',
  'sieht',
  'sehen',
  'fuhlt',
  'fuhlen',
  'klingt',
  'klingen',
  'macht',
  'machen',
]);

/**
 * Lowercases, folds `ё` → `е`, harmonizes common US/UK spellings (`grey` → `gray`,
 * `colour` → `color`), strips diacritics, turns punctuation into spaces and
 * collapses whitespace. Query and corpus go through the same function, so the
 * folding is symmetric.
 */
export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/ё/g, 'е')
    .normalize('NFKD')
    .replace(/\p{M}+/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\bgrey\b/g, 'gray')
    .replace(/\bcolour\b/g, 'color')
    .trim();
}

export function tokenize(input: string): string[] {
  const normalized = normalizeText(input);
  return normalized === '' ? [] : normalized.split(' ');
}

function meaningfulTokens(tokens: readonly string[]): string[] {
  const filtered = tokens.filter((t) => !STOPWORDS.has(t));
  return filtered.length > 0 ? filtered : [...tokens];
}

function coreTokens(tokens: readonly string[]): string[] {
  const filtered = tokens.filter((t) => !STOPWORDS.has(t) && !COMPLAINT_FILLERS.has(t));
  return filtered.length > 0 ? filtered : meaningfulTokens(tokens);
}

function commonPrefixLength(a: string, b: string): number {
  const max = Math.min(a.length, b.length);
  let i = 0;
  while (i < max && a.charCodeAt(i) === b.charCodeAt(i)) i++;
  return i;
}

/**
 * Word-level match: prefix ("shad" → "shadows"), light stemming for inflected
 * forms ("пластиково" ↔ "пластиковый", "plastic" ↔ "plasticky"), and in-word
 * substring for longer fragments ("mapping" in "tonemapping").
 */
const CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;

function tokenMatchesWord(token: string, word: string): boolean {
  if (word === token) return true;
  if (token.length >= 3 && word.startsWith(token)) return true;
  if (word.length >= 6 && token.startsWith(word)) return true;
  // An ending, not another word: "flat" ↔ "flatter", but not "hits" ↔ "hitstop".
  if (word.length >= 4 && token.startsWith(word) && token.length - word.length <= 2) return true;
  // Scripts written without spaces: any 2+ character fragment is a real word.
  if (token.length >= 2 && CJK.test(token)) {
    if (word.includes(token)) return true;
    if (word.length >= 2 && token.includes(word)) return true;
  }
  const minLen = Math.min(token.length, word.length);
  const maxLen = Math.max(token.length, word.length);
  if (minLen >= 5 && maxLen - minLen <= 3) {
    const required = minLen >= 9 ? minLen - 3 : minLen >= 6 ? Math.max(5, minLen - 2) : 4;
    if (commonPrefixLength(token, word) >= required) return true;
  }
  return token.length >= 4 && word.includes(token);
}

function tokenMatchesAny(token: string, words: readonly string[]): boolean {
  return words.some((word) => tokenMatchesWord(token, word));
}

function coverage(queryTokens: readonly string[], words: readonly string[]): number {
  if (queryTokens.length === 0) return 0;
  let hits = 0;
  for (const token of queryTokens) if (tokenMatchesAny(token, words)) hits++;
  return hits / queryTokens.length;
}

// ─── Index ──────────────────────────────────────────────────────────────────

interface IndexedText {
  raw: string;
  norm: string;
  words: string[];
}

interface FieldSet {
  /** Extra name-like strings: native label, localized trigger phrase. */
  names: IndexedText[];
  vague: IndexedText[];
  summary: IndexedText;
  explanation: IndexedText;
}

interface IndexedTerm {
  term: VocabTerm;
  name: IndexedText;
  aliases: IndexedText[];
  tags: string[];
  /** Canonical English copy. */
  en: FieldSet;
}

function indexText(raw: string): IndexedText {
  const norm = normalizeText(raw);
  return { raw, norm, words: norm === '' ? [] : norm.split(' ') };
}

function indexFields(term: VocabTerm, pack?: AnyPack): FieldSet {
  const resolved = pack ? tTerm(term, pack) : undefined;
  const t = resolved ?? term;
  return {
    names: [resolved?.label, resolved?.triggerHighlight]
      .filter((v): v is string => Boolean(v?.trim()))
      .map(indexText),
    vague: t.insteadOf.map(indexText),
    summary: indexText(t.summary),
    explanation: indexText(t.explanation),
  };
}

const indexCache = new WeakMap<readonly VocabTerm[], IndexedTerm[]>();
const localCache = new WeakMap<readonly VocabTerm[], WeakMap<AnyPack, FieldSet[]>>();

function getIndex(terms: readonly VocabTerm[]): IndexedTerm[] {
  const cached = indexCache.get(terms);
  if (cached) return cached;
  const built = terms.map((term): IndexedTerm => ({
    term,
    name: indexText(term.term),
    aliases: [
      ...(term.aliases ?? []),
      ...(term.triggerHighlight ? [term.triggerHighlight] : []),
    ].map(indexText),
    tags: (term.tags ?? []).flatMap(tokenize),
    en: indexFields(term),
  }));
  indexCache.set(terms, built);
  return built;
}

function getLocalIndex(terms: readonly VocabTerm[], pack: AnyPack): FieldSet[] {
  let byPack = localCache.get(terms);
  if (!byPack) {
    byPack = new WeakMap();
    localCache.set(terms, byPack);
  }
  const cached = byPack.get(pack);
  if (cached) return cached;
  const built = terms.map((term) => indexFields(term, pack));
  byPack.set(pack, built);
  return built;
}

// ─── Scoring ────────────────────────────────────────────────────────────────

interface Candidate {
  score: number;
  reason: SearchMatchReason;
  matchedVaguePhrase?: string;
}

interface ParsedQuery {
  norm: string;
  tokens: string[];
  meaningful: string[];
  core: string[];
}

function better(a: Candidate | null, b: Candidate | null): Candidate | null {
  if (!a) return b;
  if (!b) return a;
  return b.score > a.score ? b : a;
}

function isStrongSingleCore(phrase: IndexedText, phraseCore: readonly string[]): boolean {
  return phraseCore.length === 1 && phrase.words.length >= 2 && (phraseCore[0]?.length ?? 0) >= 5;
}

function scoreNameField(
  field: IndexedText,
  q: ParsedQuery,
  exact: number,
  prefix: number,
  words: number,
  reason: SearchMatchReason,
): Candidate | null {
  if (field.norm === q.norm) return { score: exact, reason };
  if (field.norm.startsWith(q.norm)) {
    // Shorter remaining tail ranks higher ("bloom" → "Bloom" before "Bloom Threshold").
    return { score: prefix - Math.min(40, field.norm.length - q.norm.length), reason };
  }
  if (coverage(q.tokens, field.words) === 1) return { score: words, reason };
  return null;
}

function countHits(tokens: readonly string[], words: readonly string[]): number {
  let hits = 0;
  for (const token of tokens) if (tokenMatchesAny(token, words)) hits++;
  return hits;
}

function scoreVague(phrases: readonly IndexedText[], q: ParsedQuery): Candidate | null {
  let best: Candidate | null = null;
  for (const phrase of phrases) {
    if (phrase.norm === '') continue;
    let candidate: Candidate | null = null;
    const phraseMeaningful = meaningfulTokens(phrase.words);
    const phraseCore = coreTokens(phrase.words);
    if (phrase.norm === q.norm) {
      candidate = { score: SCORE.exactVague, reason: 'vague-symptom' };
    } else if (coverage(q.meaningful, phrase.words) === 1) {
      candidate = { score: SCORE.vagueWords, reason: 'vague-symptom' };
    } else if (coverage(phraseMeaningful, q.tokens) === 1) {
      candidate = { score: SCORE.vagueContained, reason: 'vague-symptom' };
    } else if (phraseCore.length >= 1 && coverage(phraseCore, q.tokens) === 1) {
      if (phraseCore.length >= 2) {
        candidate = { score: SCORE.vagueContained - 20, reason: 'vague-symptom' };
      } else if (isStrongSingleCore(phrase, phraseCore)) {
        candidate = { score: SCORE.vaguePartial, reason: 'vague-symptom' };
      }
    } else {
      const c = coverage(q.meaningful, phrase.words);
      if (q.meaningful.length >= 2 && c >= PARTIAL_COVERAGE_MIN) {
        candidate = { score: Math.round(SCORE.vaguePartial * c), reason: 'vague-symptom' };
      } else if (phraseCore.length >= 2 && q.core.length >= 2) {
        const hits = countHits(phraseCore, q.core);
        const pc = hits / phraseCore.length;
        if (hits >= 2 && pc >= 0.66) {
          candidate = {
            score: Math.round(SCORE.vaguePartial * 0.85 * pc),
            reason: 'vague-symptom',
          };
        }
      }
    }
    if (candidate) best = better(best, { ...candidate, matchedVaguePhrase: phrase.raw });
  }
  return best;
}

function scoreLocaleFields(entry: IndexedTerm, fields: FieldSet, q: ParsedQuery): Candidate | null {
  let best: Candidate | null = null;
  for (const name of fields.names) {
    best = better(
      best,
      scoreNameField(name, q, SCORE.exactAlias, SCORE.aliasWords, SCORE.aliasWords, 'alias'),
    );
  }
  if (best && best.score >= SCORE.aliasWords) return best;
  best = better(best, scoreVague(fields.vague, q));
  if (coverage(q.meaningful, fields.summary.words) === 1) {
    best = better(best, { score: SCORE.summary, reason: 'summary' });
  }
  if (coverage(q.meaningful, fields.explanation.words) === 1) {
    best = better(best, { score: SCORE.explanation, reason: 'explanation' });
  }
  if ((!best || best.score < SCORE.summary - 10) && q.core.length >= 2) {
    // Multi-clause natural-language complaint fallback across vague + summary + name + tags.
    const vagueWords = fields.vague.flatMap((p) => p.words);
    const bag = [...entry.name.words, ...entry.tags, ...vagueWords, ...fields.summary.words];
    const distinctHits = countHits(q.core, bag);
    const vagueHits = countHits(q.core, vagueWords);
    const strongVagueTokens = q.core.filter(
      (tok) =>
        (tok.length >= 7 || (tok.length >= 2 && CJK.test(tok))) && tokenMatchesAny(tok, vagueWords),
    );
    if (distinctHits >= 2 && (vagueHits >= 1 || distinctHits >= 3)) {
      const score = Math.min(SCORE.summary - 10, 170 + distinctHits * 40 + vagueHits * 35);
      const firstVague =
        vagueHits >= 1 ? fields.vague.find((p) => countHits(q.core, p.words) > 0)?.raw : undefined;
      best = better(best, {
        score,
        reason: vagueHits >= 1 ? 'vague-symptom' : 'summary',
        ...(firstVague ? { matchedVaguePhrase: firstVague } : {}),
      });
    } else if (q.core.length >= 3 && strongVagueTokens.length >= 1) {
      const firstVague = fields.vague.find((p) => countHits(strongVagueTokens, p.words) > 0)?.raw;
      best = better(best, {
        score: SCORE.explanation + 15,
        reason: 'vague-symptom',
        ...(firstVague ? { matchedVaguePhrase: firstVague } : {}),
      });
    }
  }
  return best;
}

function penalize(candidate: Candidate | null): Candidate | null {
  return candidate
    ? { ...candidate, score: Math.round(candidate.score * OTHER_LOCALE_PENALTY) }
    : null;
}

interface Layer {
  fields: FieldSet;
  penalized: boolean;
}

function scoreTerm(entry: IndexedTerm, q: ParsedQuery, layers: readonly Layer[]): Candidate | null {
  let best = scoreNameField(
    entry.name,
    q,
    SCORE.exactTerm,
    SCORE.termPrefix,
    SCORE.termWords,
    'exact-term',
  );
  for (const alias of entry.aliases) {
    best = better(
      best,
      scoreNameField(alias, q, SCORE.exactAlias, SCORE.aliasWords, SCORE.aliasWords, 'alias'),
    );
  }
  if (best && best.score >= SCORE.aliasWords) return best;

  if (entry.tags.length > 0 && q.meaningful.every((t) => tokenMatchesAny(t, entry.tags))) {
    best = better(best, { score: SCORE.tag, reason: 'tag' });
  }
  for (const layer of layers) {
    const candidate = scoreLocaleFields(entry, layer.fields, q);
    best = better(best, layer.penalized ? penalize(candidate) : candidate);
  }
  return best;
}

// ─── Everyday complaints ────────────────────────────────────────────────────

/** Words around a complaint that say nothing about it. */
const AROUND = new Set(
  [
    'why does do i me we you he she they them something somehow website webpage site page app',
    'ui interface design layout picture image photo render scene game screen model',
    'почему я мне мы он она они оно что-то как-то сайт страница приложение интерфейс дизайн',
    'картинка картинке изображение рендер сцена игра экран модель моего моей',
    'warum ich wir webseite website seite bild szene spiel bildschirm modell oberflache',
    'pourquoi je nous on page image jeu ecran modele interface site scene',
    'porque yo nosotros sitio web pagina imagen juego pantalla modelo interfaz escena diseno',
  ].flatMap(tokenize),
);

/** Same word up to its ending. Stricter than `tokenMatchesWord`: "bad" is not "badges". */
function sameStem(a: string, b: string): boolean {
  if (a === b) return true;
  const [short, long] = a.length < b.length ? [a, b] : [b, a];
  if (short.length < 4 || long.length - short.length > 3) return false;
  return commonPrefixLength(short, long) >= (short.length < 6 ? short.length : short.length - 2);
}

/** Languages no other one is mistaken for; "fade" and "hell" depend on who is asking. */
const UNMISTAKABLE: ReadonlySet<string> = new Set(['en', 'ru', 'zh', 'ja', 'ko']);

interface IndexedPhrase {
  locale: string;
  norm: string;
  tokens: string[];
}
const plainCache = new WeakMap<readonly PlainComplaint[], IndexedPhrase[][]>();

function getPlainIndex(plain: readonly PlainComplaint[]): IndexedPhrase[][] {
  let index = plainCache.get(plain);
  if (!index) {
    index = plain.map(({ phrases }) =>
      Object.entries(phrases).flatMap(([locale, list]) =>
        list.map((raw) => {
          const { norm, words } = indexText(raw);
          return { locale, norm, tokens: meaningfulTokens(words) };
        }),
      ),
    );
    plainCache.set(plain, index);
  }
  return index;
}

/** How much of the query (0–1) an everyday complaint accounts for, by term id. */
function matchPlain(
  plain: readonly PlainComplaint[],
  q: ParsedQuery,
  asking: Locale,
): Map<string, number> {
  const asked = q.core.filter((token) => !AROUND.has(token));
  const core = asked.length ? asked : q.core;
  const found = new Map<string, number>();
  getPlainIndex(plain).forEach((phrases, i) => {
    let share = 0;
    let precise = false;
    for (const { locale, norm, tokens } of phrases) {
      if (locale !== asking && !UNMISTAKABLE.has(locale)) continue;
      if (norm === q.norm) share = 1;
      else if (CJK.test(norm)) {
        // One character is too common to trust inside a longer sentence.
        if ((norm.length > 1 || q.norm.length < 7) && q.norm.includes(norm))
          share = Math.max(share, Math.min(1, 0.4 + norm.length / q.norm.length));
      } else if (tokens.every((token) => q.tokens.some((word) => sameStem(token, word)))) {
        const covered = core.filter((word) => tokens.some((token) => sameStem(token, word)));
        share = Math.max(share, covered.length / core.length);
        if (tokens.length > 1) precise = true;
      }
    }
    if (!share) return;
    plain[i]?.termIds.forEach((id, place) => {
      const score = share > 0.99 ? SCORE.plain : share >= 0.5 ? SCORE.plainPart : SCORE.plainTrace;
      // "Sounds fake" is about sound before it is about anything fake.
      found.set(id, Math.max(found.get(id) ?? 0, score - place + (precise ? 7 : 0)));
    });
  });
  return found;
}

// ─── Public API ─────────────────────────────────────────────────────────────

export interface SearchOptions {
  domainId?: DomainId | readonly DomainId[];
  level?: TermLevel;
  limit?: number;
  /**
   * Loaded locale packs to search. The pack for `locale` is searched at full
   * weight; English and every other pack with a small penalty.
   */
  packs?: readonly AnyPack[];
  /**
   * Optional curated faults: when a complaint matches a curated fault phrase,
   * its `termIds` contribute `vague-symptom` candidates so long complaints
   * never return empty results while a Fix-it Recipe matched.
   */
  faults?: readonly Fault[];
  /** Optional everyday complaints ("ugly", "slow"), which match in every language at once. */
  plain?: readonly PlainComplaint[];
}

export function searchTerms(
  terms: readonly VocabTerm[],
  query: string,
  locale: Locale,
  options: SearchOptions = {},
): SearchResult[] {
  const tokens = tokenize(query);
  if (tokens.length === 0) return [];
  const q: ParsedQuery = {
    norm: tokens.join(' '),
    tokens,
    meaningful: meaningfulTokens(tokens),
    core: coreTokens(tokens),
  };

  const domainFilter =
    options.domainId === undefined
      ? null
      : new Set<DomainId>(
          typeof options.domainId === 'string' ? [options.domainId] : options.domainId,
        );
  const limit = options.limit ?? 50;

  const packs = (options.packs ?? []).filter((p) => p.locale !== 'en');
  const primary = packs.find((p) => p.locale === locale);
  const orderedPacks = primary ? [primary, ...packs.filter((p) => p !== primary)] : packs;
  const local = packs.map((pack) => ({ pack, index: getLocalIndex(terms, pack) }));

  const faultCandidates = new Map<string, Candidate>();
  if (options.faults && options.faults.length > 0) {
    const matchedFaults = matchCuratedFaults(options.faults, query, orderedPacks);
    matchedFaults.forEach((match, faultIndex) => {
      const said = [...coreTokens(tokenize(match.phrase))].sort().join(' ');
      const exact = said === [...q.core].sort().join(' ');
      const localizedPhrase = primary ? tFault(match.fault, primary).phrase : match.phrase;
      match.fault.termIds.forEach((termId, termIndex) => {
        if (!faultCandidates.has(termId)) {
          faultCandidates.set(termId, {
            score: exact
              ? SCORE.exactFault - termIndex
              : Math.max(1, SCORE.vagueFault - faultIndex * 10 - termIndex),
            reason: 'vague-symptom',
            matchedVaguePhrase: localizedPhrase,
          });
        }
      });
    });
  }

  const plain = options.plain ? matchPlain(options.plain, q, locale) : undefined;

  const results: SearchResult[] = [];
  getIndex(terms).forEach((entry, i) => {
    if (domainFilter && !domainFilter.has(entry.term.domainId)) return;
    if (options.level !== undefined && entry.term.level !== options.level) return;
    const layers: Layer[] = [{ fields: entry.en, penalized: Boolean(primary) }];
    for (const { pack, index } of local) {
      const fields = index[i];
      if (fields) layers.push({ fields, penalized: pack !== primary });
    }
    const everyday = plain?.get(entry.term.id);
    const candidate = better(
      better(scoreTerm(entry, q, layers), faultCandidates.get(entry.term.id) ?? null),
      everyday ? { score: everyday, reason: 'vague-symptom' } : null,
    );
    if (!candidate) return;
    const result: SearchResult = {
      term: entry.term,
      score: candidate.score,
      reason: candidate.reason,
    };
    if (candidate.matchedVaguePhrase !== undefined) {
      result.matchedVaguePhrase = candidate.matchedVaguePhrase;
    }
    results.push(result);
  });

  results.sort((a, b) => b.score - a.score || a.term.term.localeCompare(b.term.term, 'en'));
  return results.slice(0, limit);
}

/**
 * Leaves out what only shares a word with the query once something answers it
 * properly: a name typed in full stands alone, and a real complaint is not
 * followed by words whose explanation happens to mention it.
 */
export function answersOnly(results: readonly SearchResult[]): SearchResult[] {
  const best = results[0]?.score ?? 0;
  const named = best === SCORE.exactTerm || best === SCORE.exactAlias;
  const floor = named
    ? SCORE.exactVague
    : best >= SCORE.vaguePartial * OTHER_LOCALE_PENALTY
      ? SCORE.plainPart + 8
      : best >= SCORE.summary * OTHER_LOCALE_PENALTY
        ? SCORE.plainTrace + 8
        : 0;
  return results.filter(({ score }) => score >= floor);
}

/** Letters to insert, drop, change or swap to turn `a` into `b`; stops counting past `max`. */
function typos(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let before: number[] = [];
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1];
      let cost = Math.min(
        (row[j] ?? 0) + 1,
        (next[j - 1] ?? 0) + 1,
        (row[j - 1] ?? 0) + (same ? 0 : 1),
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        cost = Math.min(cost, (before[j - 2] ?? 0) + 1);
      next.push(cost);
    }
    before = row;
    row = next;
  }
  return row[b.length] ?? max + 1;
}

const namesCache = new WeakMap<readonly VocabTerm[], Set<string>>();

/** The query with misspelt names put right ("fresnal" → "fresnel"), or nothing if none were. */
export function correctNames(terms: readonly VocabTerm[], query: string): string | undefined {
  let names = namesCache.get(terms);
  if (!names) {
    names = new Set(
      getIndex(terms)
        .flatMap(({ name, aliases }) => [name, ...aliases].flatMap(({ words }) => words))
        .filter((word) => word.length >= 5),
    );
    namesCache.set(terms, names);
  }
  let changed = false;
  const words = tokenize(query).map((token) => {
    if (token.length < 5 || names.has(token)) return token;
    const max = token.length < 8 ? 1 : 2;
    const [near] = [...names]
      .map((name) => ({ name, off: typos(token, name, max) }))
      .filter(({ off }) => off <= max)
      .sort((a, b) => a.off - b.off);
    if (near) changed = true;
    return near?.name ?? token;
  });
  return changed ? words.join(' ') : undefined;
}

export interface VagueSuggestion {
  /** Localized vague phrase, as authored. */
  phrase: string;
  /** Terms that diagnose this complaint. */
  termIds: string[];
}

/**
 * Unique vague complaints in the given locale (deduped by normalized form),
 * most-connected first. Feeds "Say This Instead" chips and placeholders.
 */
export function getVagueSuggestions(
  terms: readonly VocabTerm[],
  locale: Locale,
  options: { limit?: number; domainId?: DomainId; pack?: AnyPack } = {},
): VagueSuggestion[] {
  const pack = options.pack?.locale === locale ? options.pack : undefined;
  const byNorm = new Map<string, VagueSuggestion>();
  for (const term of terms) {
    if (options.domainId !== undefined && term.domainId !== options.domainId) continue;
    for (const text of (pack ? tTerm(term, pack) : term).insteadOf) {
      const phrase = text.trim();
      const norm = normalizeText(phrase);
      if (norm === '') continue;
      const existing = byNorm.get(norm);
      if (existing) {
        if (!existing.termIds.includes(term.id)) existing.termIds.push(term.id);
      } else {
        byNorm.set(norm, { phrase, termIds: [term.id] });
      }
    }
  }
  const list = [...byNorm.values()].sort(
    (a, b) => b.termIds.length - a.termIds.length || a.phrase.localeCompare(b.phrase, locale),
  );
  return options.limit === undefined ? list : list.slice(0, options.limit);
}

/**
 * True when the query reads like a complaint ("feels floaty") rather than a
 * term lookup ("Fresnel"): the UI then switches to the "Say This Instead" view.
 */
export function isVagueComplaintQuery(query: string, results: readonly SearchResult[]): boolean {
  if (tokenize(query).length === 0 || results.length === 0) return false;
  const top = results.slice(0, 3);
  if (top.some((r) => r.reason === 'exact-term' || r.reason === 'alias')) return false;
  return results.some((r) => r.reason === 'vague-symptom');
}

export interface FaultMatch {
  fault: Fault;
  phrase: string;
}

interface IndexedFaultPhrase {
  phrase: IndexedText;
  meaningful: string[];
  core: string[];
}

const faultPhraseCache = new Map<string, IndexedFaultPhrase>();

function getIndexedFaultPhrase(raw: string): IndexedFaultPhrase {
  let cached = faultPhraseCache.get(raw);
  if (!cached) {
    const phrase = indexText(raw);
    cached = {
      phrase,
      meaningful: meaningfulTokens(phrase.words),
      core: coreTokens(phrase.words),
    };
    faultPhraseCache.set(raw, cached);
  }
  return cached;
}

/**
 * Matches a free-text complaint against all curated Fix-it Recipe faults across
 * English and any supplied locale packs, ranked from most specific to broadest.
 */
export function matchCuratedFaults(
  faults: readonly Fault[],
  query: string,
  packs: readonly AnyPack[] = [],
): FaultMatch[] {
  const tokens = tokenize(query);
  if (tokens.length === 0) return [];
  const norm = tokens.join(' ');
  const scored: Array<FaultMatch & { rank: number }> = [];
  for (const fault of faults) {
    const phrases = [fault.phrase, ...packs.map((pack) => tFault(fault, pack).phrase)];
    const seen = new Set<string>();
    let best: (FaultMatch & { rank: number }) | null = null;
    for (const raw of phrases) {
      const { phrase, meaningful, core } = getIndexedFaultPhrase(raw);
      if (phrase.norm === '' || seen.has(phrase.norm)) continue;
      seen.add(phrase.norm);
      let rank = 0;
      if (phrase.norm === norm) {
        rank = 3000 + phrase.norm.length;
      } else if (CJK.test(phrase.norm) && phrase.norm.length >= 2 && norm.includes(phrase.norm)) {
        rank = 2500 + phrase.norm.length;
      } else if (
        (phrase.words.length >= 2 && coverage(phrase.words, tokens) === 1) ||
        (meaningful.length >= 2 && coverage(meaningful, tokens) === 1)
      ) {
        rank = 2000 + core.length * 100 + phrase.norm.length;
      } else if (isStrongSingleCore(phrase, core) && coverage(core, tokens) === 1) {
        rank = 1000 + (core[0]?.length ?? 0);
      }
      if (rank > (best?.rank ?? 0)) {
        best = { fault, phrase: phrase.raw, rank };
      }
    }
    if (best) scored.push(best);
  }
  scored.sort((a, b) => b.rank - a.rank);
  return scored.map(({ fault, phrase }) => ({ fault, phrase }));
}

export function matchCuratedFault(
  faults: readonly Fault[],
  query: string,
  packs: readonly AnyPack[] = [],
): FaultMatch | null {
  return matchCuratedFaults(faults, query, packs)[0] ?? null;
}
