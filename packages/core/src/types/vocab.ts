/**
 * DeepVocab shared data contract.
 *
 * Every domain pack, specimen, engine and UI component compiles against this file.
 * Base data is canonical English (`string`). Canonical craft terms
 * (`VocabTerm.term`) stay English in every locale; all other human-facing copy
 * is translated by lazily loaded locale packs in `src/i18n/locales/*`.
 */

export type Locale = 'en' | 'zh' | 'ja' | 'es' | 'ko' | 'fr' | 'de' | 'ru';

export const LOCALES = [
  'en',
  'zh',
  'ja',
  'es',
  'ko',
  'fr',
  'de',
  'ru',
] as const satisfies readonly Locale[];

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}

export type TermLevel = 'core' | 'intermediate' | 'deep';

export const TERM_LEVELS = ['core', 'intermediate', 'deep'] as const satisfies readonly TermLevel[];

export type LaunchDomainId = 'graphics' | 'gamefeel' | 'design' | 'motion' | 'audio';

export const LAUNCH_DOMAIN_IDS = [
  'graphics',
  'gamefeel',
  'design',
  'motion',
  'audio',
] as const satisfies readonly LaunchDomainId[];

/** Launch domains get autocomplete; future domains plug in as any string. */
export type DomainId = LaunchDomainId | (string & {});

/** The interactive specimens: real-time WebGL2 3D scenes, then real-math live labs. */
export const STUDIO3D_SPECIMEN_IDS = [
  // Lighting & surface craft · 12
  'studio3d-motivated-lighting',
  'studio3d-rim-light',
  'studio3d-volumetric-fog',
  'studio3d-gobos',
  'studio3d-color-bleeding',
  'studio3d-contact-shadows',
  'studio3d-bevel-edges',
  'studio3d-microfacet-roughness',
  'studio3d-specular-occlusion',
  'studio3d-edge-wear',
  'studio3d-height-stratified-wear',
  'studio3d-macro-waviness',
  // Light, value and framing you drag · 8
  'studio3d-negative-fill',
  'studio3d-family-of-angles',
  'studio3d-shift-lens',
  'studio3d-forms',
  'studio3d-notan',
  'studio3d-lost-and-found-edges',
  'studio3d-tangents',
  'studio3d-counterchange',
  // Optics, camera & world craft · 11
  'fresnel-brdf',
  'tonemapping-hdr',
  'subsurface-scattering',
  'depth-of-field',
  'pcss-contact-shadows',
  'ambient-occlusion',
  'bounce-gi',
  'kelvin-lighting',
  'pom-parallax',
  'gerstner-waves',
  'modular-assets',
] as const;

export type Studio3DSpecimenId = (typeof STUDIO3D_SPECIMEN_IDS)[number];

export const LAB_SPECIMEN_IDS = [
  // Graphics math · 1
  'bloom-hdr',
  // UI & type
  'concentric-radius',
  'tonal-layering',
  'dark-elevation',
  'tabular-numerals',
  'fitts-target',
  'optical-alignment',
  'squint-hierarchy',
  'type-measure-rhythm',
  'apca-contrast',
  'oklch-color',
  'mece-floor',
  'information-scent',
  'small-multiples',
  'poka-yoke-sim',
  'natural-mapping',
  'dark-cockpit',
  'illegal-states',
  'state-architecture',
  // Game feel
  'hitstop-trauma',
  'coyote-buffer',
  'compression-release',
  'weenie-sightline',
  'softlock-map',
  'shuffle-bag',
  // Motion
  'spring-damper',
  'interruptible-motion',
  'hysteresis-schmitt',
  'twinning-timing',
  'moving-hold',
  // Audio DSP
  'sidechain-headroom',
  'audio-occlusion',
  'worldizing-room',
] as const;

export type LabSpecimenId = (typeof LAB_SPECIMEN_IDS)[number];

export type SpecimenId = Studio3DSpecimenId | LabSpecimenId;

export const SPECIMEN_IDS = [
  ...STUDIO3D_SPECIMEN_IDS,
  ...LAB_SPECIMEN_IDS,
] as const satisfies readonly SpecimenId[];

const STUDIO3D_SPECIMEN_SET: ReadonlySet<string> = new Set(STUDIO3D_SPECIMEN_IDS);

export function isStudio3DSpecimen(id: SpecimenId): id is Studio3DSpecimenId {
  return STUDIO3D_SPECIMEN_SET.has(id);
}

/** The curated term slugs, one interactive lever each. */
export const TERM_IDS = [
  'motivated-lighting',
  'rim-light',
  'volumetric-fog',
  'gobos',
  'color-bleeding',
  'contact-shadows',
  'bevel-edges',
  'microfacet-roughness',
  'specular-occlusion',
  'edge-wear',
  'height-stratified-wear',
  'macro-waviness',
  'fresnel',
  'tone-mapping',
  'subsurface-scattering',
  'bokeh-depth-of-field',
  'bloom',
  'pcss',
  'gtao',
  'multi-bounce-gi',
  'kelvin-color-temperature',
  'parallax-occlusion-mapping',
  'gerstner-waves',
  'modular-assets',
  'negative-fill',
  'family-of-angles',
  'shift-lens',
  'primary-secondary-tertiary-forms',
  'notan',
  'lost-and-found-edges',
  'tangents',
  'counterchange',
  'hitstop',
  'coyote-time',
  'compression-and-release',
  'weenie',
  'softlock',
  'shuffle-bag',
  'concentric-border-radius',
  'tonal-layering',
  'dark-mode-halation',
  'tabular-numerals',
  'fitts-law',
  'optical-alignment',
  'visual-hierarchy',
  'typographic-measure',
  'apca-perceptual-contrast',
  'oklch-color-space',
  'mece',
  'information-scent',
  'small-multiples',
  'poka-yoke',
  'natural-mapping',
  'dark-cockpit',
  'make-illegal-states-unrepresentable',
  'state-architecture',
  'spring-damper',
  'interruptible-transitions',
  'hysteresis',
  'twinning',
  'moving-hold',
  'sidechain-ducking',
  'audio-occlusion',
  'worldizing',
] as const;

export type TermId = (typeof TERM_IDS)[number];

/** The six Fix-it Recipes. */
export const PATH_IDS = [
  'fix-plastic-3d',
  'cinematic-lighting-stack',
  'atmosphere-optics-camera',
  'studio-native-ui',
  'fix-dark-mode-craft',
  'tactile-game-motion-audio',
] as const;

export type PathId = (typeof PATH_IDS)[number];

/** Curated complaint phrases (see `src/data/faults.ts`). */
export const FAULT_IDS = [
  'plastic',
  'floaty',
  'flat',
  'fake-light',
  'sterile',
  'dead-buttons',
  'cluttered',
  'dark-mode',
  'muddy',
  'flicker',
] as const;

export type FaultId = (typeof FAULT_IDS)[number];

export interface CategoryDefinition {
  id: string;
  domainId: DomainId;
  name: string;
  description: string;
  order: number;
}

export interface VocabTerm {
  /** Unique kebab-case slug across ALL domains, e.g. `contact-shadows`. */
  id: string;
  /** Canonical English craft term, e.g. `Contact Shadows`. */
  term: string;
  aliases?: string[];
  domainId: DomainId;
  categoryId: string;
  level: TermLevel;
  /** One crisp sentence. */
  summary: string;
  /** Deep craft intuition. */
  explanation: string;
  naiveVsCraft: {
    naive: string;
    craft: string;
  };
  /** Vague complaints / visible faults this term replaces ("looks plastic"). */
  insteadOf: string[];
  /** Ready-to-paste 1-line universal AAA trigger phrase for coding/3D/UI/audio agents. */
  promptFragment: string;
  /** Optional 1-line universal scene-agnostic visual prompt for image/video generators. */
  imagePrompt?: string;
  /** Exact canonical trigger phrase inside promptFragment/imagePrompt to highlight in UI. */
  triggerHighlight?: string;
  /** When NOT to use it / common mistake. */
  pitfall: string;
  relatedIds: string[];
  /** Every term owns exactly one interactive specimen (3D scene or live lab). */
  specimenId: SpecimenId;
  tags?: string[];
}

export interface DomainDefinition {
  id: DomainId;
  name: string;
  shortName: string;
  tagline: string;
  /** Design-token name owned by the design system (e.g. `--accent-graphics`). */
  accentToken: string;
  categories: CategoryDefinition[];
  terms: VocabTerm[];
}

export interface RouteStepNote {
  termId: string;
  /** Plain-language reason why this step comes next in the route. */
  why: string;
  /** Exact visual/behavioral spot to look at. */
  lookFor: string;
  /** Optional extension beyond the focused 3–6 term core prompt. */
  optional?: boolean;
}

export interface GuidedPath {
  id: string;
  title: string;
  subtitle: string;
  domainIds: DomainId[];
  estimatedMinutes: number;
  termIds: string[];
  /** Featured on the Fix-it Recipes front door. */
  featured?: boolean;
  /** Plain-language symptom a visitor immediately recognizes. */
  symptom?: string;
  /** Short "Before" outcome line on the route card. */
  beforeLabel?: string;
  /** Short "After" outcome line on the route card. */
  afterLabel?: string;
  coverSpecimenId?: SpecimenId;
  /** Focused 3–6 term core subset for single-click copyable prompts. */
  coreTermIds?: string[];
  /** Authored step-by-step teaching notes for the inline walkthrough. */
  steps?: readonly RouteStepNote[];
  /** Observable visual prompt for image/video generators (zero shader jargon). */
  imagePrompt?: string;
  /** How to verify the fix actually worked visually/audibly. */
  verification?: string;
}

/** A curated complaint phrase mapped to a surgical term cluster and recipe. */
export interface Fault {
  id: string;
  phrase: string;
  termIds: readonly string[];
  /** Authoritative matching Fix-it Recipe promoted above individual terms. */
  recommendedPathId?: string;
}

export type AtlasView = 'routes' | 'guide' | 'pack';

export type TermPresentation =
  | { kind: '3d'; specimenId: SpecimenId }
  | { kind: 'lab'; specimenId: SpecimenId };

export type PresentationKind = TermPresentation['kind'];

export type PromptPackFormat = 'agent-brief' | 'review-checklist' | 'agents-md' | 'markdown';

export const PROMPT_PACK_FORMATS = [
  'agent-brief',
  'review-checklist',
  'agents-md',
  'markdown',
] as const satisfies readonly PromptPackFormat[];

export type SearchMatchReason =
  | 'exact-term'
  | 'alias'
  | 'vague-symptom'
  | 'summary'
  | 'explanation'
  | 'tag';

export interface SearchResult {
  term: VocabTerm;
  score: number;
  reason: SearchMatchReason;
  /** The (possibly localized) `insteadOf` phrase that matched, for "looks plastic → Fresnel" UI. */
  matchedVaguePhrase?: string;
}

export interface SpecimenMeta {
  id: SpecimenId;
  termId: string;
  domainId: DomainId;
  title: string;
  subtitle: string;
  physicsNote: string;
}
