/**
 * Locale-agnostic UI copy helpers. English lives in `i18n/en`; every other
 * locale ships as a lazily loaded pack under `i18n/locales/`.
 */
import { LOCALE_META } from '../i18n/types';
import type { Locale } from '../types/vocab';
import { PLACEHOLDER_RE } from './shared';

export interface Plural {
  zero?: string;
  one?: string;
  two?: string;
  few?: string;
  many?: string;
  other: string;
}

/** Replaces `{name}` placeholders; unknown placeholders are left intact. */
export function interpolate(template: string, vars: Record<string, string | number>): string {
  return template.replace(PLACEHOLDER_RE, (match, key: string) => {
    const value = vars[key];
    return value === undefined ? match : String(value);
  });
}

const pluralRulesCache = new Map<Locale, Intl.PluralRules>();

/** Picks the right plural form for `count` and fills `{count}`. */
export function plural(locale: Locale, forms: Plural, count: number): string {
  let rules = pluralRulesCache.get(locale);
  if (!rules) {
    rules = new Intl.PluralRules(LOCALE_META[locale].bcp47);
    pluralRulesCache.set(locale, rules);
  }
  const category = rules.select(count);
  const template =
    (category === 'zero' && forms.zero) ||
    (category === 'one' && forms.one) ||
    (category === 'two' && forms.two) ||
    (category === 'few' && forms.few) ||
    (category === 'many' && forms.many) ||
    forms.other;
  return interpolate(template, { count });
}
