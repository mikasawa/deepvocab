import { tTerm, type PartialLocalePack } from '@deepvocab/core/i18n/types';
import { PROMPT_PACK_RECOMMENDED_MAX } from '@deepvocab/core/lib/prompt-pack';
import { normalizeText, searchTerms, tokenize } from '@deepvocab/core/lib/search';
import { oneLine } from '@deepvocab/core/lib/shared';
import type { VocabTerm } from '@deepvocab/core/types';
import { oneOf, packOf, recommendRoute, resolveLang, termUrl } from './operations';
import {
  PHRASE_MODES,
  UsageError,
  type AuditBudgetStatus,
  type AuditDetectedTerm,
  type AuditIssue,
  type AuditJargonLeak,
  type AuditResult,
  type AuditVaguePhrase,
  type AuditVerdict,
  type LoadedDataset,
  type PhraseMode,
} from './types';

const MAX_AUDIT_CHARS = 20_000;
const CJK_RE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
const AMBIGUOUS_SINGLE_ALIASES = new Set(['measure', 'cookies', 'kicker', 'bloom']);

interface JargonPattern {
  re: RegExp;
  category: AuditJargonLeak['category'];
  reason: string;
  observableHint: string;
}

const IMAGE_JARGON_PATTERNS: readonly JargonPattern[] = [
  {
    re: /\b(?:GGX|BRDF|Schlick|F0|IOR|PBR\s+shader|microfacet\s+distribution|specular\s+lobe)\b/gi,
    category: 'shader-math',
    reason: 'Image/video models ignore PBR shader equations and BSDF symbols.',
    observableHint:
      'Describe grazing-angle reflections and contrasting matte vs satin highlights across materials.',
  },
  {
    re: /\b(?:PCSS|GTAO|SSAO|SSGI|HBAO|raymarch(?:ing)?|path\s+trac(?:ing|ed)|GLSL|HLSL|WGSL|WebGL2?|fragment\s+shader|signed\s+distance|SDF)\b/gi,
    category: 'shader-math',
    reason: 'Renderer pass names do not translate reliably to visible light behavior.',
    observableHint:
      'Describe sharp contact creases, distance-softening shadow penumbras, and darkened crevices.',
  },
  {
    re: /\b(?:ACES(?:\s+Filmic)?|AgX|LUT|tone\s*mapping\s+curve|linear\s+radiance|HDR\s+mip\s+pyramid|roughness\s+map|metalness\s+map|normal\s+map)\b/gi,
    category: 'shader-math',
    reason:
      'Color-pipeline and texture-map jargon leaks technical boilerplate into visual prompts.',
    observableHint:
      'Describe natural filmic highlight roll-off without clipped white patches and varied surface roughness.',
  },
  {
    re: /\b(?:OKLCH|Oklab|APCA|Lc\s*\d+|tabular-nums|font-variant-numeric|r_inner|border-radius|box-shadow|backdrop-filter|cubic-bezier|requestAnimationFrame|1px\s+solid)\b/gi,
    category: 'css-ui',
    reason: 'CSS properties and perceptual color formulas are code instructions, not visible cues.',
    observableHint:
      'Describe soft low-glare dark surfaces, evenly nested rounded corners, and crisp aligned typography.',
  },
  {
    re: /\b(?:BiquadFilter|sidechain\s+compression|dBFS|low-pass\s+filter|spring\s+stiffness|damping\s+ratio|critically\s+damped|ODE)\b/gi,
    category: 'dsp-physics',
    reason: 'Audio DSP and spring-ODE formulas belong in code briefs, not image/video prompts.',
    observableHint:
      'Describe weighted physical follow-through, crisp contact pauses, or remove audio DSP directives.',
  },
];

const GENERIC_VAGUE_PATTERNS: ReadonlyArray<{
  phrase: string;
  query: string;
}> = [
  { phrase: 'more realistic', query: 'looks plastic' },
  { phrase: 'make it realistic', query: 'looks plastic' },
  { phrase: 'less plastic', query: 'looks plastic' },
  { phrase: 'make it pop', query: 'too flat' },
  { phrase: 'better lighting', query: 'lighting feels fake' },
  { phrase: 'more cinematic', query: 'lighting feels fake' },
  { phrase: 'cleaner ui', query: 'looks cluttered' },
  { phrase: 'more polished', query: 'buttons feel dead' },
  { phrase: 'modern and clean', query: 'looks cluttered' },
  { phrase: 'sleek and modern', query: 'looks cluttered' },
  { phrase: 'smoother animations', query: 'feels floaty' },
  { phrase: 'smooth transitions', query: 'UI flickers' },
  { phrase: 'более реалистично', query: 'выглядит как пластик' },
  { phrase: 'сделай реалистичнее', query: 'выглядит как пластик' },
  { phrase: 'лучше освещение', query: 'освещение искусственное' },
  { phrase: 'более кинематографично', query: 'освещение искусственное' },
  { phrase: 'современный и чистый', query: 'перегружено' },
  { phrase: 'сделай красивее', query: 'плоско' },
  { phrase: 'плавные анимации', query: 'дёргается' },
];

function containsNormalizedPhrase(paddedNorm: string, phraseNorm: string): boolean {
  if (phraseNorm === '') return false;
  if (CJK_RE.test(phraseNorm)) {
    return phraseNorm.length >= 2 && paddedNorm.includes(phraseNorm);
  }
  return paddedNorm.includes(` ${phraseNorm} `);
}

function termCopyOf(
  pack: PartialLocalePack,
  termId: string,
): { label?: string; triggerHighlight?: string; insteadOf?: readonly string[] } | undefined {
  const map: Readonly<
    Record<
      string,
      { label?: string; triggerHighlight?: string; insteadOf?: readonly string[] } | undefined
    >
  > = pack.terms;
  return map[termId];
}

function candidateLabelsForTerm(
  term: VocabTerm,
  packs: readonly PartialLocalePack[],
): Array<{ label: string; norm: string; priority: number }> {
  const candidates: Array<{ label: string; norm: string; priority: number }> = [];
  const push = (label: string | undefined, priority: number, allowShortSingle = false) => {
    if (!label) return;
    const norm = normalizeText(label);
    if (!norm) return;
    const tokens = tokenize(norm);
    if (!CJK_RE.test(norm) && tokens.length === 1) {
      if (!allowShortSingle && (norm.length < 5 || AMBIGUOUS_SINGLE_ALIASES.has(norm))) return;
    }
    candidates.push({ label, norm, priority });
  };

  push(term.term, 3, true);
  push(term.triggerHighlight, 3, true);
  push(term.id, 2, term.id.length >= 4);
  if (term.id.includes('-')) push(term.id.replace(/-/g, ' '), 2, false);
  for (const alias of term.aliases ?? []) {
    const norm = normalizeText(alias);
    const single = !CJK_RE.test(norm) && tokenize(norm).length === 1;
    push(alias, 1, single && norm.length >= 4 && !AMBIGUOUS_SINGLE_ALIASES.has(norm));
  }
  for (const pack of packs) {
    const loc = termCopyOf(pack, term.id);
    if (loc?.label) push(loc.label, 2, false);
    if (loc?.triggerHighlight) push(loc.triggerHighlight, 3, true);
  }
  return candidates.toSorted((a, b) => b.priority - a.priority || b.norm.length - a.norm.length);
}

function detectTerms(
  vocab: LoadedDataset,
  paddedNorm: string,
  pack: PartialLocalePack | undefined,
): AuditDetectedTerm[] {
  const found: AuditDetectedTerm[] = [];
  for (const raw of vocab.terms) {
    const candidates = candidateLabelsForTerm(raw, vocab.packs);
    const match = candidates.find((c) => containsNormalizedPhrase(paddedNorm, c.norm));
    if (!match) continue;
    const localized = tTerm(raw, pack);
    found.push({
      id: raw.id,
      term: raw.term,
      domainId: raw.domainId,
      matchedText: match.label,
      avoid: oneLine(localized.pitfall),
      url: termUrl(vocab, raw.id),
    });
  }
  return found;
}

function detectVaguePhrases(
  vocab: LoadedDataset,
  paddedNorm: string,
  mode: PhraseMode,
  lang: AuditResult['lang'],
  pack: PartialLocalePack | undefined,
  detectedIds: ReadonlySet<string>,
): AuditVaguePhrase[] {
  const hits: AuditVaguePhrase[] = [];
  const seenPhrases = new Set<string>();
  const seenTerms = new Set<string>();

  const record = (phrase: string, rawTerm: VocabTerm) => {
    // If the prompt already specifies the replacement lever, don't flag quoting the symptom.
    if (detectedIds.has(rawTerm.id)) return;
    const pNorm = normalizeText(phrase);
    if (!pNorm || seenPhrases.has(pNorm)) return;
    if (seenTerms.has(rawTerm.id) && hits.length >= 6) return;
    seenPhrases.add(pNorm);
    seenTerms.add(rawTerm.id);
    const t = tTerm(rawTerm, pack);
    hits.push({
      phrase: oneLine(phrase),
      termId: t.id,
      term: t.term,
      replacement: oneLine((mode === 'image' ? t.imagePrompt : undefined) ?? t.promptFragment),
      avoid: oneLine(t.pitfall),
      url: termUrl(vocab, t.id),
    });
  };

  // 1. Exact term `insteadOf` complaints across canonical EN + all locale overlays.
  for (const raw of vocab.terms) {
    for (const phrase of raw.insteadOf) {
      if (containsNormalizedPhrase(paddedNorm, normalizeText(phrase))) {
        record(phrase, raw);
      }
    }
    for (const p of vocab.packs) {
      const loc = termCopyOf(p, raw.id);
      for (const phrase of loc?.insteadOf ?? []) {
        if (containsNormalizedPhrase(paddedNorm, normalizeText(phrase))) {
          record(phrase, raw);
        }
      }
    }
  }

  // 2. Universal vague prompt fillers mapped through the real symptom engine.
  for (const entry of GENERIC_VAGUE_PATTERNS) {
    const pNorm = normalizeText(entry.phrase);
    if (seenPhrases.has(pNorm) || !containsNormalizedPhrase(paddedNorm, pNorm)) continue;
    const top = searchTerms(vocab.terms, entry.query, lang, {
      limit: 1,
      packs: vocab.packs,
      faults: vocab.faults,
    })[0];
    if (top) record(entry.phrase, top.term);
  }

  return hits.slice(0, 8);
}

function detectJargonLeaks(text: string): AuditJargonLeak[] {
  const leaks: AuditJargonLeak[] = [];
  const seen = new Set<string>();
  for (const rule of IMAGE_JARGON_PATTERNS) {
    rule.re.lastIndex = 0;
    for (const match of text.matchAll(rule.re)) {
      const token = match[0];
      const key = token.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      leaks.push({
        token,
        category: rule.category,
        reason: rule.reason,
        observableHint: rule.observableHint,
      });
    }
  }
  return leaks;
}

function budgetStatus(
  count: number,
  recommended: readonly [number, number],
  max: number,
): AuditBudgetStatus {
  if (count === 0) return 'under-specified';
  if (count > max) return 'overloaded';
  if (count > recommended[1]) return 'over-budget';
  if (count < recommended[0]) return 'focused';
  return 'optimal';
}

export function opAudit(
  vocab: LoadedDataset,
  args: { text?: string; mode?: string; lang?: string },
): AuditResult {
  const text = (args.text ?? '').trim();
  if (text === '') {
    throw new UsageError('audit needs non-empty draft prompt or brief text');
  }
  if (text.length > MAX_AUDIT_CHARS) {
    throw new UsageError(`text exceeds maximum audit length (${MAX_AUDIT_CHARS} chars)`);
  }
  const mode = oneOf(PHRASE_MODES, args.mode ?? 'code');
  if (!mode) {
    throw new UsageError(`--mode must be one of: ${PHRASE_MODES.join(', ')}`);
  }
  const lang = resolveLang(args.lang, text);
  const pack = packOf(vocab, lang);
  const paddedNorm = ` ${normalizeText(text)} `;

  const detectedTerms = detectTerms(vocab, paddedNorm, pack);
  const detectedIds = new Set(detectedTerms.map((t) => t.id));
  const vaguePhrases = detectVaguePhrases(vocab, paddedNorm, mode, lang, pack, detectedIds);
  const jargonLeaks = mode === 'image' ? detectJargonLeaks(text) : [];
  const recommendedPath = recommendRoute(vocab, text, lang);

  const recommended = vocab.routeBudget;
  const max = PROMPT_PACK_RECOMMENDED_MAX;
  const tokenCount = tokenize(text).length;
  // Observable image prompts intentionally avoid technical code names; only mark
  // them under-specified when they are short or carry unresolved vague phrases.
  const observableImageOk =
    mode === 'image' &&
    detectedTerms.length === 0 &&
    vaguePhrases.length === 0 &&
    jargonLeaks.length === 0 &&
    tokenCount >= 18;
  const status: AuditBudgetStatus = observableImageOk
    ? 'focused'
    : budgetStatus(detectedTerms.length, recommended, max);

  const issues: AuditIssue[] = [];
  let score = 100;

  for (const vague of vaguePhrases) {
    score -= 12;
    issues.push({
      severity: 'warning',
      code: 'vague-phrase',
      message: `Vague phrase "${vague.phrase}" leaves the physical/perceptual mechanism underspecified.`,
      suggestion: `Replace with ${vague.term} (${vague.termId}): ${vague.replacement}`,
    });
  }

  for (const leak of jargonLeaks) {
    score -= 15;
    issues.push({
      severity: 'error',
      code: 'jargon-leak',
      message: `Technical ${leak.category} token "${leak.token}" leaked into an image/video prompt.`,
      suggestion: leak.observableHint,
    });
  }

  if (status === 'under-specified') {
    score -= 20;
    issues.push({
      severity: 'warning',
      code: 'under-specified',
      message: 'No concrete craft levers detected in the draft.',
      suggestion: recommendedPath
        ? `Start from Fix-it Recipe "${recommendedPath.id}" (${recommendedPath.coreTermIds.join(', ')}) or pick ${recommended[0]}–${recommended[1]} surgical levers.`
        : `Call translate_symptom or get_trigger_phrase to add 1–${recommended[1]} exact craft levers.`,
    });
  } else if (status === 'over-budget') {
    score -= 10;
    issues.push({
      severity: 'info',
      code: 'over-budget',
      message: `${detectedTerms.length} craft levers detected (recommended single-pass budget is ${recommended[0]}–${recommended[1]}).`,
      suggestion: `Keep ${recommended[0]}–${recommended[1]} core levers in this pass and verify before layering more.`,
    });
  } else if (status === 'overloaded') {
    score -= 30;
    issues.push({
      severity: 'error',
      code: 'overloaded',
      message: `${detectedTerms.length} craft levers exceed the ${max}-lever ceiling; instructions will blur into generic output.`,
      suggestion: `Split into focused ${recommended[0]}–${recommended[1]} lever passes or pick a single Fix-it Recipe.`,
    });
  }

  if (mode === 'image' && tokenize(text).length < 10 && detectedTerms.length > 0) {
    issues.push({
      severity: 'info',
      code: 'missing-art-direction',
      message:
        'Prompt looks very short — craft levers alone do not specify subject, era, or material.',
      suggestion:
        'Pair these observable craft cues with 1 concrete sentence of subject, setting, and era art direction.',
    });
  }

  score = Math.max(0, Math.min(100, score));
  let verdict: AuditVerdict = 'pass';
  if (status === 'overloaded') verdict = 'overloaded';
  else if (jargonLeaks.length > 0) verdict = 'has-leaks';
  else if (vaguePhrases.length > 0 || status === 'under-specified') verdict = 'needs-craft';

  return {
    lang,
    mode,
    verdict,
    score,
    budget: { count: detectedTerms.length, recommended, max, status },
    detectedTerms,
    vaguePhrases,
    jargonLeaks,
    recommendedPath,
    pitfallGate: detectedTerms.map((t) => ({ termId: t.id, term: t.term, avoid: t.avoid })),
    issues,
  };
}
