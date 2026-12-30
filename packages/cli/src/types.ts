import type {
  DomainDefinition,
  Fault,
  GuidedPath,
  Locale,
  PromptPackFormat,
  SpecimenMeta,
  TermLevel,
  VocabTerm,
} from '@deepvocab/core/types';
import { PROMPT_PACK_FORMATS } from '@deepvocab/core/types';
import type { LocaleContent, PartialLocalePack } from '@deepvocab/core/i18n/types';
import { DEFAULT_PUBLIC_URL } from '@deepvocab/core/lib/shared';
import pkg from '../package.json' with { type: 'json' };

export const CLI_VERSION: string = pkg.version;
export const DEFAULT_URL = DEFAULT_PUBLIC_URL;
export const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
export const MCP_MODERN_PROTOCOL_VERSION = '2026-07-28';
export const MCP_LEGACY_PROTOCOL_VERSION = '2025-11-25';
export const PHRASE_MODES = ['code', 'image'] as const;
export const PATH_FORMATS = ['route', 'image', 'coding-brief', ...PROMPT_PACK_FORMATS] as const;

export type PhraseMode = (typeof PHRASE_MODES)[number];
export type PathFormat = (typeof PATH_FORMATS)[number];

export class UsageError extends Error {}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export interface LoadOptions {
  data?: string;
  url?: string;
  refresh?: boolean;
}

export interface CliOptions extends LoadOptions {
  lang?: string;
  mode?: string;
  domain?: string;
  level?: string;
  limit?: string;
  format?: string;
  title?: string;
  subject?: string;
  host?: string;
  'allow-host'?: string;
  port?: string;
  http?: boolean;
  json?: boolean;
  help?: boolean;
  version?: boolean;
}

type RawLocaleOverlay = Partial<LocaleContent>;

export interface RawVocabV2 {
  version: 2;
  baseUrl?: string;
  counts?: Record<string, number>;
  presentation?: {
    routePromptBudget?: [number, number];
  };
  domains: Array<{
    id: DomainDefinition['id'];
    name: string;
    shortName: string;
    tagline: string;
    termCount?: number;
    url?: string;
    categories: Array<{
      id: string;
      name: string;
      description: string;
      order: number;
      termCount?: number;
    }>;
  }>;
  specimens: Array<{
    id: SpecimenMeta['id'];
    termId: string;
    domainId: DomainDefinition['id'];
    title: string;
    subtitle: string;
    physicsNote: string;
    url?: string;
  }>;
  paths: Array<{
    id: string;
    featured?: boolean;
    title: string;
    subtitle: string;
    symptom?: string | null;
    beforeLabel?: string | null;
    afterLabel?: string | null;
    domainIds: DomainDefinition['id'][];
    estimatedMinutes: number;
    termIds: string[];
    coreTermIds?: string[] | null;
    coverSpecimenId?: SpecimenMeta['id'] | null;
    steps?: Array<{
      termId: string;
      why: string;
      lookFor: string;
      optional?: boolean;
    }>;
    imagePrompt?: string | null;
    verification?: string | null;
    url?: string;
  }>;
  faults?: Array<{
    id: string;
    phrase: string;
    termIds: string[];
    recommendedPathId?: string | null;
  }>;
  terms: Array<{
    id: string;
    term: string;
    aliases?: string[];
    domainId: DomainDefinition['id'];
    categoryId: string;
    level: TermLevel;
    summary: string;
    explanation: string;
    naiveVsCraft: { naive: string; craft: string };
    insteadOf: string[];
    promptFragment: string;
    imagePrompt?: string | null;
    triggerHighlight?: string | null;
    pitfall: string;
    relatedIds: string[];
    specimenId: SpecimenMeta['id'];
    tags?: string[];
    url?: string;
  }>;
  locales?: Record<string, RawLocaleOverlay>;
}

export interface LoadedDataset {
  baseUrl: string;
  counts: Record<string, number>;
  routeBudget: readonly [number, number];
  domains: DomainDefinition[];
  specimens: SpecimenMeta[];
  paths: GuidedPath[];
  faults: Fault[];
  terms: VocabTerm[];
  packs: PartialLocalePack[];
  packByLocale: Map<Locale, PartialLocalePack>;
  termUrls: Map<string, string>;
  pathUrls: Map<string, string>;
}

interface PhraseHit {
  id: string;
  term: string;
  triggerHighlight: string;
  mode: PhraseMode;
  phrase: string;
  avoid: string;
  url: string;
}

export interface PhraseResult {
  query: string;
  lang: Locale;
  results: PhraseHit[];
}

export interface HitSummary {
  id: string;
  term: string;
  domainId: string;
  categoryId: string;
  level: TermLevel;
  score: number;
  reason: string;
  matchedVaguePhrase: string | null;
  summary: string;
  insteadOf: string[];
  promptFragment: string;
  imagePrompt: string | null;
  triggerHighlight: string;
  pitfall: string;
  specimenId: string;
  url: string;
}

export interface RecommendedRoute {
  id: string;
  title: string;
  symptom: string | null;
  matchedPhrase: string;
  faultId: string;
  coreTermIds: string[];
  hasImagePrompt: boolean;
  url: string;
}

export interface HitListResult {
  query: string;
  lang: Locale;
  recommendedPath?: RecommendedRoute | null;
  results: HitSummary[];
}

export interface TermDetailResult {
  lang: Locale;
  id: string;
  term: string;
  aliases: string[];
  domainId: string;
  categoryId: string;
  level: TermLevel;
  summary: string;
  explanation: string;
  naive: string;
  craft: string;
  insteadOf: string[];
  promptFragment: string;
  imagePrompt: string | null;
  triggerHighlight: string;
  pitfall: string;
  related: Array<{ id: string; term: string }>;
  specimen: { id: string; title: string } | null;
  tags: string[];
  url: string;
}

export interface PackResult {
  lang: Locale;
  format: PromptPackFormat;
  count: number;
  termIds: string[];
  warning: string | null;
  text: string;
}

interface PathSummary {
  id: string;
  featured: boolean;
  title: string;
  subtitle: string;
  symptom: string | null;
  domainIds: string[];
  estimatedMinutes: number;
  termIds: string[];
  coreTermIds: string[];
  url: string;
}

interface PathListResult {
  lang: Locale;
  budget: readonly [number, number];
  paths: PathSummary[];
}

export interface PathDetailResult {
  lang: Locale;
  format?: PathFormat;
  text?: string;
  path: PathSummary & {
    beforeLabel: string | null;
    afterLabel: string | null;
    coverSpecimenId: string | null;
    budget: readonly [number, number];
    terms: Array<{
      id: string;
      term: string;
      summary: string;
      core: boolean;
      why: string | null;
      lookFor: string | null;
      optional: boolean;
      url: string;
    }>;
    imagePrompt: string | null;
    verification: string | null;
    visualPrompt: string;
    codingBrief: string;
    brief: string;
  };
}

export type PathsResult = PathListResult | PathDetailResult;

export interface DomainsResult {
  lang: Locale;
  counts: Record<string, number>;
  domains: Array<{
    id: string;
    name: string;
    tagline: string;
    termCount: number;
    categories: Array<{
      id: string;
      name: string;
      termCount: number;
    }>;
  }>;
}

export type AuditBudgetStatus =
  | 'under-specified'
  | 'focused'
  | 'optimal'
  | 'over-budget'
  | 'overloaded';

export type AuditVerdict = 'pass' | 'needs-craft' | 'has-leaks' | 'overloaded';

export interface AuditDetectedTerm {
  id: string;
  term: string;
  domainId: string;
  matchedText: string;
  avoid: string;
  url: string;
}

export interface AuditVaguePhrase {
  phrase: string;
  termId: string;
  term: string;
  replacement: string;
  avoid: string;
  url: string;
}

export interface AuditJargonLeak {
  token: string;
  category: 'shader-math' | 'css-ui' | 'dsp-physics';
  reason: string;
  observableHint: string;
}

export interface AuditIssue {
  severity: 'error' | 'warning' | 'info';
  code:
    | 'vague-phrase'
    | 'jargon-leak'
    | 'under-specified'
    | 'over-budget'
    | 'overloaded'
    | 'missing-art-direction';
  message: string;
  suggestion: string;
}

export interface AuditResult {
  lang: Locale;
  mode: PhraseMode;
  verdict: AuditVerdict;
  score: number;
  budget: {
    count: number;
    recommended: readonly [number, number];
    max: number;
    status: AuditBudgetStatus;
  };
  detectedTerms: AuditDetectedTerm[];
  vaguePhrases: AuditVaguePhrase[];
  jargonLeaks: AuditJargonLeak[];
  recommendedPath: RecommendedRoute | null;
  pitfallGate: Array<{ termId: string; term: string; avoid: string }>;
  issues: AuditIssue[];
}
