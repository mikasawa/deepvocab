/**
 * Symmetric 8-locale i18n contract.
 *
 * Base data is canonical English. A `LocalePack` overlays translated copy on
 * top of it, keyed by the stable ids in `types/vocab` so the type checker
 * rejects any unknown term, specimen, recipe, fault or UI key. Every content
 * field is optional and falls back to English — a half-translated pack still
 * renders a complete atlas. Canonical craft terms (`VocabTerm.term`) are never
 * translated: they are the words that work in AI prompts.
 */
import type { UiCopy } from './en';
import {
  LOCALES,
  type CategoryDefinition,
  type DomainDefinition,
  type Fault,
  type FaultId,
  type GuidedPath,
  type LaunchDomainId,
  type Locale,
  type PathId,
  type SpecimenId,
  type SpecimenMeta,
  type TermId,
  type VocabTerm,
} from '../types/vocab';

export type { UiCopy } from './en';

// ─── Locale metadata ───────────────────────────────────────────────────────

export interface LocaleMeta {
  code: Locale;
  /** Uppercase 2-letter code shown on the language button. */
  short: string;
  /** Native language name, e.g. `日本語`. */
  nativeName: string;
  /** English language name, for `title` / screen-reader hints. */
  englishName: string;
  /** BCP 47 tag for `<html lang>` and `Intl`. */
  bcp47: string;
}

export const LOCALE_META: Readonly<Record<Locale, LocaleMeta>> = {
  en: { code: 'en', short: 'EN', nativeName: 'English', englishName: 'English', bcp47: 'en' },
  zh: {
    code: 'zh',
    short: 'ZH',
    nativeName: '简体中文',
    englishName: 'Chinese (Simplified)',
    bcp47: 'zh-Hans',
  },
  ja: { code: 'ja', short: 'JA', nativeName: '日本語', englishName: 'Japanese', bcp47: 'ja' },
  es: { code: 'es', short: 'ES', nativeName: 'Español', englishName: 'Spanish', bcp47: 'es' },
  ko: { code: 'ko', short: 'KO', nativeName: '한국어', englishName: 'Korean', bcp47: 'ko' },
  fr: { code: 'fr', short: 'FR', nativeName: 'Français', englishName: 'French', bcp47: 'fr' },
  de: { code: 'de', short: 'DE', nativeName: 'Deutsch', englishName: 'German', bcp47: 'de' },
  ru: { code: 'ru', short: 'RU', nativeName: 'Русский', englishName: 'Russian', bcp47: 'ru' },
};

/** Neutral global order (`LOCALES`). No flags: languages are not countries. */
export const LOCALES_META: readonly LocaleMeta[] = LOCALES.map((code) => LOCALE_META[code]);

// ─── Pack shape ────────────────────────────────────────────────────────────

export interface TermCopy {
  /** Short native display name shown under the canonical English term. */
  label?: string;
  summary?: string;
  explanation?: string;
  naiveVsCraft?: { naive?: string; craft?: string };
  insteadOf?: string[];
  promptFragment?: string;
  imagePrompt?: string;
  triggerHighlight?: string;
  pitfall?: string;
}

export interface CategoryCopy {
  name?: string;
  description?: string;
}

export interface DomainCopy {
  name?: string;
  shortName?: string;
  tagline?: string;
  categories?: Record<string, CategoryCopy>;
}

export type SliderId = 'a' | 'b';

export interface SpecimenCopy {
  title?: string;
  subtitle?: string;
  physicsNote?: string;
  /** Studio3D split captions. */
  beforeLabel?: string;
  afterLabel?: string;
  /** Studio3D slider titles. */
  sliderLabels?: Partial<Record<SliderId, string>>;
}

export interface RouteStepCopy {
  why?: string;
  lookFor?: string;
}

export interface PathCopy {
  title?: string;
  subtitle?: string;
  symptom?: string;
  beforeLabel?: string;
  afterLabel?: string;
  imagePrompt?: string;
  verification?: string;
  steps?: Partial<Record<TermId, RouteStepCopy>>;
}

export interface FaultCopy {
  phrase?: string;
}

export type DeepPartial<T> = T extends string
  ? T
  : T extends readonly (infer U)[]
    ? readonly DeepPartial<U>[]
    : T extends object
      ? { [K in keyof T]?: DeepPartial<T[K]> }
      : T;

export interface LocaleContent {
  domains: Partial<Record<LaunchDomainId, DomainCopy>>;
  terms: Partial<Record<TermId, TermCopy>>;
  specimens: Partial<Record<SpecimenId, SpecimenCopy>>;
  paths: Partial<Record<PathId, PathCopy>>;
  faults: Partial<Record<FaultId, FaultCopy>>;
}

/** A loaded, render-ready pack: complete UI chrome, content overlays optional. */
export interface LocalePack extends LocaleContent {
  locale: Locale;
  ui: UiCopy;
}

/**
 * A pack still being translated: any UI key may be missing (filled from
 * English at load time) and content maps may be empty — but every key that IS
 * present is still checked against the English shape.
 */
export interface PartialLocalePack extends LocaleContent {
  locale: Locale;
  ui: DeepPartial<UiCopy>;
}

// ─── Resolvers (English fallback per field) ────────────────────────────────

export type AnyPack = LocalePack | PartialLocalePack;

/**
 * Looks up translated copy by a plain string id. Pack maps are keyed by the
 * strict id unions, but runtime ids are strings: an unknown id simply has no copy.
 */
function copyOf<V>(
  map: Readonly<Partial<Record<string, V>>> | undefined,
  id: string,
): V | undefined {
  return map && Object.hasOwn(map, id) ? map[id] : undefined;
}

const nonEmpty = (value: string | undefined): value is string =>
  typeof value === 'string' && value.trim().length > 0;
const or = (value: string | undefined, fallback: string): string =>
  nonEmpty(value) ? value : fallback;
const orOpt = (value: string | undefined, fallback: string | undefined): string | undefined =>
  nonEmpty(value) ? value : fallback;

/** A term with its human copy resolved for one locale. `term` stays English. */
export interface ResolvedTerm extends VocabTerm {
  /** Native display name under the canonical term (undefined in English). */
  label?: string;
  /** Whether any field came from the locale pack. */
  localized: boolean;
}

const termCache = new WeakMap<object, WeakMap<VocabTerm, ResolvedTerm>>();
const EN_KEY = {};

export function tTerm(term: VocabTerm, pack?: AnyPack): ResolvedTerm {
  const key = pack ?? EN_KEY;
  let cache = termCache.get(key);
  if (!cache) {
    cache = new WeakMap();
    termCache.set(key, cache);
  }
  const hit = cache.get(term);
  if (hit) return hit;
  const copy = copyOf(pack?.terms, term.id);
  const insteadOf = copy?.insteadOf?.filter(nonEmpty);
  const resolved: ResolvedTerm = {
    ...term,
    label: pack && pack.locale !== 'en' ? orOpt(copy?.label, undefined) : undefined,
    summary: or(copy?.summary, term.summary),
    explanation: or(copy?.explanation, term.explanation),
    naiveVsCraft: {
      naive: or(copy?.naiveVsCraft?.naive, term.naiveVsCraft.naive),
      craft: or(copy?.naiveVsCraft?.craft, term.naiveVsCraft.craft),
    },
    insteadOf: insteadOf?.length ? insteadOf : term.insteadOf,
    promptFragment: or(copy?.promptFragment, term.promptFragment),
    imagePrompt: orOpt(copy?.imagePrompt, term.imagePrompt),
    triggerHighlight: orOpt(copy?.triggerHighlight, term.triggerHighlight),
    pitfall: or(copy?.pitfall, term.pitfall),
    localized: Boolean(copy && Object.keys(copy).length),
  };
  cache.set(term, resolved);
  return resolved;
}

export interface ResolvedSpecimen extends SpecimenMeta {
  beforeLabel?: string;
  afterLabel?: string;
  sliderLabels?: Partial<Record<SliderId, string>>;
}

export function tSpecimen(spec: SpecimenMeta, pack?: AnyPack): ResolvedSpecimen {
  const copy = copyOf(pack?.specimens, spec.id);
  return {
    ...spec,
    title: or(copy?.title, spec.title),
    subtitle: or(copy?.subtitle, spec.subtitle),
    physicsNote: or(copy?.physicsNote, spec.physicsNote),
    beforeLabel: orOpt(copy?.beforeLabel, undefined),
    afterLabel: orOpt(copy?.afterLabel, undefined),
    sliderLabels: copy?.sliderLabels,
  };
}

export function tPath(path: GuidedPath, pack?: AnyPack): GuidedPath {
  const copy = copyOf(pack?.paths, path.id);
  if (!copy) return path;
  return {
    ...path,
    title: or(copy.title, path.title),
    subtitle: or(copy.subtitle, path.subtitle),
    symptom: orOpt(copy.symptom, path.symptom),
    beforeLabel: orOpt(copy.beforeLabel, path.beforeLabel),
    afterLabel: orOpt(copy.afterLabel, path.afterLabel),
    imagePrompt: orOpt(copy.imagePrompt, path.imagePrompt),
    verification: orOpt(copy.verification, path.verification),
    steps: path.steps?.map((step) => {
      const note = copyOf(copy.steps, step.termId);
      return {
        ...step,
        why: or(note?.why, step.why),
        lookFor: or(note?.lookFor, step.lookFor),
      };
    }),
  };
}

export function tCategory(category: CategoryDefinition, pack?: AnyPack): CategoryDefinition {
  const copy = copyOf(copyOf(pack?.domains, category.domainId)?.categories, category.id);
  return {
    ...category,
    name: or(copy?.name, category.name),
    description: or(copy?.description, category.description),
  };
}

export function tDomain(domain: DomainDefinition, pack?: AnyPack): DomainDefinition {
  const copy = copyOf(pack?.domains, domain.id);
  if (!copy) return domain;
  return {
    ...domain,
    name: or(copy.name, domain.name),
    shortName: or(copy.shortName, domain.shortName),
    tagline: or(copy.tagline, domain.tagline),
    categories: domain.categories.map((c) => tCategory(c, pack)),
  };
}

export function tFault(fault: Fault, pack?: AnyPack): Fault {
  return { ...fault, phrase: or(copyOf(pack?.faults, fault.id)?.phrase, fault.phrase) };
}
