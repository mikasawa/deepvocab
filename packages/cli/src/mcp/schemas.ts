import {
  PROMPT_PACK_RECOMMENDED_MAX,
  PROMPT_PACK_SWEET_SPOT,
} from '@deepvocab/core/lib/prompt-pack';
import { LOCALES, PROMPT_PACK_FORMATS, TERM_IDS, TERM_LEVELS } from '@deepvocab/core/types';
import * as z from 'zod/v4';
import { PATH_FORMATS, PHRASE_MODES } from '../types';

const [SWEET_MIN, SWEET_MAX] = PROMPT_PACK_SWEET_SPOT;
const LOCALE_LIST = LOCALES.join(', ');
export const DOMAIN_IDS = ['graphics', 'gamefeel', 'design', 'motion', 'audio'] as const;

export const LocaleSchema = z.enum(LOCALES);
export const PhraseModeSchema = z.enum(PHRASE_MODES);
export const PathFormatSchema = z.enum(PATH_FORMATS);
export const PackFormatSchema = z.enum(PROMPT_PACK_FORMATS);
export const TermLevelSchema = z.enum(TERM_LEVELS);
export const DomainIdSchema = z.enum(DOMAIN_IDS);

const LangInputField = LocaleSchema.optional().describe(
  `Output language (${LOCALE_LIST}). Auto-detected from query script when omitted; defaults to en.`,
);

const LimitInputField = (defaultVal: number, description: string) =>
  z.number().int().min(1).max(100).optional().describe(`${description} (default ${defaultVal}).`);

// ─── Shared output sub-schemas ──────────────────────────────────────────────

const RecommendedRouteSchema = z.object({
  id: z.string(),
  title: z.string(),
  symptom: z.string().nullable(),
  matchedPhrase: z.string(),
  faultId: z.string(),
  coreTermIds: z.array(z.string()),
  hasImagePrompt: z.boolean(),
  url: z.string(),
});

const HitSummarySchema = z.object({
  id: z.string(),
  term: z.string(),
  domainId: z.string(),
  categoryId: z.string(),
  level: TermLevelSchema,
  score: z.number(),
  reason: z.string(),
  matchedVaguePhrase: z.string().nullable(),
  summary: z.string(),
  insteadOf: z.array(z.string()),
  promptFragment: z.string(),
  imagePrompt: z.string().nullable(),
  triggerHighlight: z.string(),
  pitfall: z.string(),
  specimenId: z.string(),
  url: z.string(),
});

const BudgetTupleSchema = z.tuple([z.number().int(), z.number().int()]);

const PathSummarySchema = z.object({
  id: z.string(),
  featured: z.boolean(),
  title: z.string(),
  subtitle: z.string(),
  symptom: z.string().nullable(),
  domainIds: z.array(z.string()),
  estimatedMinutes: z.number(),
  termIds: z.array(z.string()),
  coreTermIds: z.array(z.string()),
  url: z.string(),
});

const PathDetailSchema = PathSummarySchema.extend({
  beforeLabel: z.string().nullable(),
  afterLabel: z.string().nullable(),
  coverSpecimenId: z.string().nullable(),
  budget: BudgetTupleSchema,
  terms: z.array(
    z.object({
      id: z.string(),
      term: z.string(),
      summary: z.string(),
      core: z.boolean(),
      why: z.string().nullable(),
      lookFor: z.string().nullable(),
      optional: z.boolean(),
      url: z.string(),
    }),
  ),
  imagePrompt: z.string().nullable(),
  verification: z.string().nullable(),
  visualPrompt: z.string(),
  codingBrief: z.string(),
  brief: z.string(),
});

// ─── Tool input & output schemas ────────────────────────────────────────────

export const GetTriggerPhraseInput = z
  .object({
    query: z
      .string()
      .min(1)
      .describe(
        `Term slug, canonical name, or vague symptom in any supported language (${LOCALE_LIST}).`,
      ),
    mode: PhraseModeSchema.optional().describe(
      'Use "code" for shaders, CSS, motion, and audio; "image" for observable image/video prompts (zero shader jargon; falls back to code if unavailable).',
    ),
    lang: LangInputField,
    limit: LimitInputField(
      3,
      'Max symptom matches (use 1 for lowest tokens; exact terms return 1)',
    ),
  })
  .strict();

export const GetTriggerPhraseOutput = z.object({
  query: z.string(),
  lang: LocaleSchema,
  results: z.array(
    z.object({
      id: z.string(),
      term: z.string(),
      triggerHighlight: z.string(),
      mode: PhraseModeSchema,
      phrase: z.string(),
      avoid: z.string(),
      url: z.string(),
    }),
  ),
});

export const TranslateSymptomInput = z
  .object({
    symptom: z
      .string()
      .min(1)
      .describe(
        `The vague complaint or visual/UX/audio flaw in any supported language (${LOCALE_LIST}).`,
      ),
    lang: LangInputField,
    limit: LimitInputField(5, 'Max ranked craft terms to return'),
  })
  .strict();

export const TranslateSymptomOutput = z.object({
  query: z.string(),
  lang: LocaleSchema,
  recommendedPath: RecommendedRouteSchema.nullable(),
  results: z.array(HitSummarySchema),
});

export const SearchTermsInput = z
  .object({
    query: z.string().min(1).describe('Search query (term name, alias, tag, or symptom).'),
    domain: DomainIdSchema.optional().describe('Restrict results to one craft domain.'),
    level: TermLevelSchema.optional().describe('Restrict results by depth level.'),
    lang: LangInputField,
    limit: LimitInputField(10, 'Max results to return'),
  })
  .strict();

export const SearchTermsOutput = z.object({
  query: z.string(),
  lang: LocaleSchema,
  results: z.array(HitSummarySchema),
});

export const GetTermInput = z
  .object({
    slug: z
      .string()
      .min(1)
      .describe('Canonical kebab-case term slug, e.g. "fresnel", "concentric-border-radius".'),
    lang: LangInputField,
  })
  .strict();

export const GetTermOutput = z.object({
  lang: LocaleSchema,
  id: z.string(),
  term: z.string(),
  aliases: z.array(z.string()),
  domainId: z.string(),
  categoryId: z.string(),
  level: TermLevelSchema,
  summary: z.string(),
  explanation: z.string(),
  naive: z.string(),
  craft: z.string(),
  insteadOf: z.array(z.string()),
  promptFragment: z.string(),
  imagePrompt: z.string().nullable(),
  triggerHighlight: z.string(),
  pitfall: z.string(),
  related: z.array(z.object({ id: z.string(), term: z.string() })),
  specimen: z.object({ id: z.string(), title: z.string() }).nullable(),
  tags: z.array(z.string()),
  url: z.string(),
});

export const ComposePromptPackInput = z
  .object({
    termIds: z
      .array(z.string().min(1))
      .min(1)
      .max(TERM_IDS.length)
      .describe(
        `Ordered list of term slugs (${SWEET_MIN}-${SWEET_MAX} is ideal; >${PROMPT_PACK_RECOMMENDED_MAX} triggers an overload warning).`,
      ),
    format: PackFormatSchema.optional().describe('Output pack template (default "agent-brief").'),
    title: z.string().optional().describe('Optional heading override.'),
    lang: LangInputField,
  })
  .strict();

export const ComposePromptPackOutput = z.object({
  lang: LocaleSchema,
  format: PackFormatSchema,
  count: z.number().int(),
  termIds: z.array(z.string()),
  warning: z.string().nullable(),
  text: z.string(),
});

export const ListPathsInput = z
  .object({
    pathId: z
      .string()
      .min(1)
      .optional()
      .describe('Recipe slug (e.g. "fix-plastic-3d"). Omit to list all Fix-it Recipes.'),
    format: PathFormatSchema.optional().describe(
      'Requires pathId. Use "image" for zero-jargon image/video prompts, "coding-brief" for ordered implementation steps, or omit for the full walkthrough.',
    ),
    subject: z
      .string()
      .optional()
      .describe(
        'Optional concrete scene, era, or code target to anchor the image prompt or coding brief.',
      ),
    lang: LangInputField,
  })
  .strict();

export const ListPathsOutput = z.object({
  lang: LocaleSchema,
  budget: BudgetTupleSchema.optional(),
  paths: z.array(PathSummarySchema).optional(),
  format: PathFormatSchema.optional(),
  text: z.string().optional(),
  path: PathDetailSchema.optional(),
});

export const AuditPromptInput = z
  .object({
    text: z
      .string()
      .min(1)
      .max(20_000)
      .describe('The draft prompt, agent brief, or design/shader specification to audit.'),
    mode: PhraseModeSchema.optional().describe(
      'Use "image" to also detect shader/CSS/DSP jargon leaks and check art-direction pairing; use "code" for shader, UI, motion, or audio briefs.',
    ),
    lang: LangInputField,
  })
  .strict();

export const AuditPromptOutput = z.object({
  lang: LocaleSchema,
  mode: PhraseModeSchema,
  verdict: z.enum(['pass', 'needs-craft', 'has-leaks', 'overloaded']),
  score: z.number().int().min(0).max(100),
  budget: z.object({
    count: z.number().int(),
    recommended: BudgetTupleSchema,
    max: z.number().int(),
    status: z.enum(['under-specified', 'focused', 'optimal', 'over-budget', 'overloaded']),
  }),
  detectedTerms: z.array(
    z.object({
      id: z.string(),
      term: z.string(),
      domainId: z.string(),
      matchedText: z.string(),
      avoid: z.string(),
      url: z.string(),
    }),
  ),
  vaguePhrases: z.array(
    z.object({
      phrase: z.string(),
      termId: z.string(),
      term: z.string(),
      replacement: z.string(),
      avoid: z.string(),
      url: z.string(),
    }),
  ),
  jargonLeaks: z.array(
    z.object({
      token: z.string(),
      category: z.enum(['shader-math', 'css-ui', 'dsp-physics']),
      reason: z.string(),
      observableHint: z.string(),
    }),
  ),
  recommendedPath: RecommendedRouteSchema.nullable(),
  pitfallGate: z.array(
    z.object({
      termId: z.string(),
      term: z.string(),
      avoid: z.string(),
    }),
  ),
  issues: z.array(
    z.object({
      severity: z.enum(['error', 'warning', 'info']),
      code: z.enum([
        'vague-phrase',
        'jargon-leak',
        'under-specified',
        'over-budget',
        'overloaded',
        'missing-art-direction',
      ]),
      message: z.string(),
      suggestion: z.string(),
    }),
  ),
});

export const ListDomainsInput = z
  .object({
    lang: LangInputField,
  })
  .strict();

export const ListDomainsOutput = z.object({
  lang: LocaleSchema,
  counts: z.record(z.string(), z.number()),
  domains: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      tagline: z.string(),
      termCount: z.number().int(),
      categories: z.array(
        z.object({
          id: z.string(),
          name: z.string(),
          termCount: z.number().int(),
        }),
      ),
    }),
  ),
});
