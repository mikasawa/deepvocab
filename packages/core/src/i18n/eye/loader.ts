/** Loads only the eye test's copy, so `/eye/` never downloads a full locale pack. */
import type { Locale } from '../../types/vocab';
import { EN_EYE, type EyeCopy } from './en';

const LOADERS: Readonly<Record<Locale, () => Promise<EyeCopy>>> = {
  en: () => Promise.resolve(EN_EYE),
  de: () => import('./de').then((m) => m.DE_EYE),
  es: () => import('./es').then((m) => m.ES_EYE),
  fr: () => import('./fr').then((m) => m.FR_EYE),
  ja: () => import('./ja').then((m) => m.JA_EYE),
  ko: () => import('./ko').then((m) => m.KO_EYE),
  ru: () => import('./ru').then((m) => m.RU_EYE),
  zh: () => import('./zh').then((m) => m.ZH_EYE),
};

export function loadEyeCopy(locale: Locale): Promise<EyeCopy> {
  return LOADERS[locale]();
}
