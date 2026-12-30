import type { HomeCopy } from '@deepvocab/core/i18n/home/en';
import { TERM_IDS } from '@deepvocab/core/types';

/** Follows a dotted key such as `next.eye.text` through the copy. */
export function phrase(copy: HomeCopy, key: string): string {
  let at: unknown = copy;
  for (const part of key.split('.'))
    at = typeof at === 'object' && at !== null ? Reflect.get(at, part) : undefined;
  if (typeof at !== 'string') throw new Error(`Front page: no copy called "${key}"`);
  return at.replaceAll('{n}', String(TERM_IDS.length));
}
