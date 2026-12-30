import type { GuidedPath } from '../types/vocab';

export const DEFAULT_PUBLIC_URL = 'https://mikasawa.github.io/deepvocab';

export const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;
export const PLACEHOLDER_RE = /\{(\w+)\}/g;
export const PLURAL_KEYS = ['zero', 'one', 'two', 'few', 'many', 'other'] as const;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function oneLine(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

export function routeCoreTermIds(
  path: Pick<GuidedPath, 'termIds' | 'coreTermIds'>,
  max?: number,
): string[] {
  const ids = path.coreTermIds && path.coreTermIds.length > 0 ? path.coreTermIds : path.termIds;
  return max === undefined ? [...ids] : ids.slice(0, max);
}

/** Splits `text` around the first case-insensitive match of `highlight`. */
export function splitHighlight(
  text: string,
  highlight: string | undefined,
): [string, string, string] {
  const needle = highlight?.trim();
  if (!needle) return [text, '', ''];
  const at = text.toLowerCase().indexOf(needle.toLowerCase());
  if (at < 0) return [text, '', ''];
  const end = at + needle.length;
  return [text.slice(0, at), text.slice(at, end), text.slice(end)];
}
