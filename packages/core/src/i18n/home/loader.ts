/** Loads only the front page's copy, so `/` never downloads a full locale pack. */
import type { Locale } from '../../types/vocab';
import { EN_HOME, type HomeCopy } from './en';

const LOADERS: Readonly<Record<Locale, () => Promise<HomeCopy>>> = {
  en: () => Promise.resolve(EN_HOME),
  de: () => import('./de').then((m) => m.DE_HOME),
  es: () => import('./es').then((m) => m.ES_HOME),
  fr: () => import('./fr').then((m) => m.FR_HOME),
  ja: () => import('./ja').then((m) => m.JA_HOME),
  ko: () => import('./ko').then((m) => m.KO_HOME),
  ru: () => import('./ru').then((m) => m.RU_HOME),
  zh: () => import('./zh').then((m) => m.ZH_HOME),
};

export function loadHomeCopy(locale: Locale): Promise<HomeCopy> {
  return LOADERS[locale]();
}
