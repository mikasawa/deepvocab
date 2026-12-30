/**
 * Lazy locale-pack loader. English ships in the main bundle; every other pack
 * is a separate chunk fetched on first use and cached for the session.
 * Partial packs (still being translated) are completed from English here, so
 * the UI always receives a full `LocalePack`.
 */
import { EN_UI, type UiCopy } from './en';
import type { AnyPack, LocalePack } from './types';
import { PLURAL_KEYS, isRecord } from '../lib/shared';
import type { Locale } from '../types/vocab';

export const EN_PACK: LocalePack = {
  locale: 'en',
  ui: EN_UI,
  domains: {},
  terms: {},
  specimens: {},
  paths: {},
  faults: {},
};

type PackModule = { localePack: AnyPack };

const LOADERS: Readonly<Record<Exclude<Locale, 'en'>, () => Promise<PackModule>>> = {
  de: () => import('./locales/de'),
  es: () => import('./locales/es'),
  fr: () => import('./locales/fr'),
  ja: () => import('./locales/ja'),
  ko: () => import('./locales/ko'),
  ru: () => import('./locales/ru'),
  zh: () => import('./locales/zh'),
};

const cache = new Map<Locale, LocalePack>([['en', EN_PACK]]);
const pending = new Map<Locale, Promise<LocalePack>>();

const PLURAL_KEY_SET: ReadonlySet<string> = new Set(PLURAL_KEYS);

/** Plural forms are replaced as a unit: `one` from English must never leak into `ja`. */
const isPlural = (value: Record<string, unknown>) =>
  typeof value.other === 'string' && Object.keys(value).every((k) => PLURAL_KEY_SET.has(k));

function mergeUi(base: unknown, over: unknown): unknown {
  if (over === undefined) return base;
  if (!isRecord(base) || !isRecord(over) || isPlural(over)) {
    return typeof over === typeof base ? over : base;
  }
  const out: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(over)) {
    if (Object.hasOwn(base, key)) out[key] = mergeUi(base[key], value);
  }
  return out;
}

/** True when `value` has every key of `base` with the same kind of value (plurals: `other`). */
function sameShape(base: unknown, value: unknown): boolean {
  if (typeof base === 'string') return typeof value === 'string';
  if (!isRecord(base) || !isRecord(value)) return false;
  if (isPlural(base)) return isPlural(value);
  return Object.keys(base).every((key) => sameShape(base[key], value[key]));
}

const isUiCopy = (value: unknown): value is UiCopy => sameShape(EN_UI, value);

/** Fills every missing UI key from English. Content maps fall back per field at render time. */
export function completeLocalePack(pack: AnyPack): LocalePack {
  const ui = mergeUi(EN_UI, pack.ui);
  return { ...pack, ui: isUiCopy(ui) ? ui : EN_UI };
}

export function getCachedLocalePack(locale: Locale): LocalePack | undefined {
  return cache.get(locale);
}

export function loadLocalePack(locale: Locale): Promise<LocalePack> {
  const hit = cache.get(locale);
  if (hit) return Promise.resolve(hit);
  const inFlight = pending.get(locale);
  if (inFlight) return inFlight;
  if (locale === 'en') return Promise.resolve(EN_PACK);
  const loader = LOADERS[locale];
  const promise = loader()
    .then((mod) => {
      const pack = completeLocalePack(mod.localePack);
      cache.set(locale, pack);
      return pack;
    })
    .finally(() => pending.delete(locale));
  pending.set(locale, promise);
  return promise;
}

/** Every pack loaded so far (English included), for cross-locale search. */
export function getLoadedLocalePacks(): LocalePack[] {
  return [...cache.values()];
}
