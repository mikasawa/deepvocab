/**
 * System-first preference resolution for theme and language.
 *
 * Precedence:
 * - Theme:  explicit saved toggle in localStorage → OS `prefers-color-scheme` → 'light'
 * - Locale: explicit URL `#lang=` → explicit saved choice in localStorage → OS `navigator.languages` → 'en'
 *
 * Neither preference is written to `localStorage` until the user explicitly changes it,
 * so OS theme switches and browser language preferences stay live by default.
 */
import type { SpecimenTheme } from '@/components/specimens/types';
import { isLocale, TERM_IDS, type Locale } from '@deepvocab/core/types';

const THEME_KEY = 'theme';
const LOCALE_KEY = 'locale';
const PACK_KEY = 'packIds';
const KNOWN_TERMS = new Set<string>(TERM_IDS);

function readStorage(key: string): string | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

export function savePreference(
  key: typeof THEME_KEY | typeof LOCALE_KEY | typeof PACK_KEY,
  value: string,
): void {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, value);
  } catch {
    /* App remains fully usable when storage is blocked. */
  }
}

export function readPackIds(): string[] {
  const raw = readStorage(PACK_KEY);
  if (!raw) return [];
  try {
    const ids: unknown = JSON.parse(raw);
    if (!Array.isArray(ids)) return [];
    return [
      ...new Set(ids.filter((id): id is string => typeof id === 'string' && KNOWN_TERMS.has(id))),
    ];
  } catch {
    return [];
  }
}

export function writePackIds(ids: readonly string[]): void {
  savePreference(PACK_KEY, JSON.stringify(ids));
}

export function readSavedTheme(): SpecimenTheme | null {
  const saved = readStorage(THEME_KEY);
  return saved === 'light' || saved === 'dark' ? saved : null;
}

export function readSavedLocale(): Locale | null {
  const saved = readStorage(LOCALE_KEY);
  return isLocale(saved) ? saved : null;
}

/** Matches a BCP-47 language tag (e.g. `zh-Hans-CN`, `ru-RU`, `es_MX`) to a supported Locale. */
export function matchSupportedLocale(tag: string | null | undefined): Locale | null {
  if (typeof tag !== 'string') return null;
  const primary = tag.trim().toLowerCase().split(/[-_]/)[0];
  return isLocale(primary) ? primary : null;
}

/** Picks the highest-priority supported locale from the browser/OS language list. */
export function detectSystemLocale(candidates?: readonly string[]): Locale {
  const list =
    candidates ??
    (typeof navigator !== 'undefined'
      ? navigator.languages && navigator.languages.length > 0
        ? navigator.languages
        : navigator.language
          ? [navigator.language]
          : []
      : []);
  for (const tag of list) {
    const matched = matchSupportedLocale(tag);
    if (matched) return matched;
  }
  return 'en';
}

export function resolveInitialLocale(
  urlLang?: Locale,
  saved: string | null = readStorage(LOCALE_KEY),
  candidates?: readonly string[],
): Locale {
  if (urlLang && isLocale(urlLang)) return urlLang;
  if (isLocale(saved)) return saved;
  return detectSystemLocale(candidates);
}

export function detectSystemTheme(): SpecimenTheme {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function resolveInitialTheme(
  saved: string | null = readStorage(THEME_KEY),
  prefersDark?: boolean,
): SpecimenTheme {
  if (saved === 'light' || saved === 'dark') return saved;
  if (typeof prefersDark === 'boolean') return prefersDark ? 'dark' : 'light';
  return detectSystemTheme();
}
