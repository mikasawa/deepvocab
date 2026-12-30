declare module 'virtual:deepvocab/names' {
  import type { Locale } from '@deepvocab/core/types';
  import type { Names } from '../shelf/names';

  export function loadNames(locale: Locale): Promise<Names>;
}
