/**
 * Pure URL deep-linking codec. State lives in the hash so the static build
 * works on any host without server rewrites:
 *
 *   #domain=graphics&term=fresnel&pack=fresnel,contact-shadows&lang=ja
 *
 * Decoding never throws: malformed or hostile input degrades to an empty field.
 */
import {
  isLocale,
  SPECIMEN_IDS,
  type AtlasView,
  type DomainId,
  type Locale,
  type SpecimenId,
} from '../types/vocab';
import { SLUG_RE } from './shared';

export interface UrlState {
  view?: AtlasView;
  domain?: DomainId;
  term?: string;
  q?: string;
  category?: string;
  /** Specimen Lab view: a specific specimen or the whole lab. */
  lab?: SpecimenId | 'all';
  path?: string;
  /** Curated Prompt Pack term IDs, in pack order. */
  pack?: string[];
  lang?: Locale;
}

/** Canonical key order: keeps shared URLs stable and diff-friendly. */
const KEY_ORDER = [
  'view',
  'domain',
  'category',
  'term',
  'q',
  'lab',
  'path',
  'pack',
  'lang',
] as const;

export const URL_LIMITS = { slug: 64, query: 200, pack: 64 } as const;

const SPECIMEN_SET: ReadonlySet<string> = new Set(SPECIMEN_IDS);

function isSlug(value: string): boolean {
  return value.length <= URL_LIMITS.slug && SLUG_RE.test(value);
}

function cleanSlug(value: string | null): string | undefined {
  if (value === null) return undefined;
  const v = value.trim().toLowerCase();
  return isSlug(v) ? v : undefined;
}

/**
 * Control characters become spaces, and half of a surrogate pair becomes U+FFFD:
 * `encodeURIComponent` throws on a lone half.
 */
function cleanChars(value: string): string {
  let out = '';
  for (const ch of value) {
    const code = ch.codePointAt(0) ?? 0;
    if (code < 0x20 || code === 0x7f) out += ' ';
    else out += code >= 0xd800 && code <= 0xdfff ? '\ufffd' : ch;
  }
  return out;
}

/** Cuts to a length in UTF-16 units, but never through the middle of an emoji. */
function truncate(value: string, limit: number): string {
  if (value.length <= limit) return value;
  const last = value.charCodeAt(limit - 1);
  return value.slice(0, last >= 0xd800 && last <= 0xdbff ? limit - 1 : limit);
}

function isSpecimenId(value: string): value is SpecimenId {
  return SPECIMEN_SET.has(value);
}

function cleanQuery(value: string | null): string | undefined {
  if (value === null) return undefined;
  const text = cleanChars(value).replace(/\s+/g, ' ').trim();
  const v = truncate(text, URL_LIMITS.query).trimEnd();
  return v === '' ? undefined : v;
}

function cleanPack(value: string | null): string[] | undefined {
  if (value === null) return undefined;
  const ids: string[] = [];
  const seen = new Set<string>();
  for (const part of value.split(',')) {
    const id = cleanSlug(part);
    if (id === undefined || seen.has(id)) continue;
    seen.add(id);
    ids.push(id);
    if (ids.length >= URL_LIMITS.pack) break;
  }
  return ids.length > 0 ? ids : undefined;
}

function cleanLab(value: string | null): UrlState['lab'] {
  if (value === null) return undefined;
  const v = value.trim().toLowerCase();
  if (v === '' || v === 'all' || v === '1' || v === 'true') return 'all';
  return isSpecimenId(v) ? v : undefined;
}

function cleanLang(value: string | null): Locale | undefined {
  const v = value?.trim().toLowerCase();
  return isLocale(v) ? v : undefined;
}

function cleanView(value: string | null): AtlasView | undefined {
  const v = value?.trim().toLowerCase();
  // `reference` is the retired v4 "all 431 terms" view; it now opens the atlas.
  if (v === 'reference') return 'guide';
  return v === 'routes' || v === 'guide' || v === 'pack' ? v : undefined;
}

/** Extracts the parameter part from a full URL, a hash, or a query string. */
function extractParams(input: string): string {
  let s = input.trim();
  const hashIndex = s.indexOf('#');
  if (hashIndex !== -1) {
    s = s.slice(hashIndex + 1);
  } else if (/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) {
    const q = s.indexOf('?');
    s = q === -1 ? '' : s.slice(q + 1);
  }
  return s.replace(/^\/?\??/, '');
}

function sanitizeUrlState(raw: {
  view?: string | null;
  domain?: string | null;
  category?: string | null;
  term?: string | null;
  q?: string | null;
  lab?: string | null;
  path?: string | null;
  pack?: string | readonly string[] | null;
  lang?: string | null;
}): UrlState {
  const state: UrlState = {};
  const view = cleanView(raw.view ?? null);
  if (view !== undefined) state.view = view;
  const domain = cleanSlug(raw.domain ?? null);
  if (domain !== undefined) state.domain = domain;
  const category = cleanSlug(raw.category ?? null);
  if (category !== undefined) state.category = category;
  const term = cleanSlug(raw.term ?? null);
  if (term !== undefined) state.term = term;
  const q = cleanQuery(raw.q ?? null);
  if (q !== undefined) state.q = q;
  const lab = cleanLab(raw.lab ?? null);
  if (lab !== undefined) state.lab = lab;
  const path = cleanSlug(raw.path ?? null);
  if (path !== undefined) state.path = path;
  const packInput = typeof raw.pack === 'string' ? raw.pack : raw.pack ? raw.pack.join(',') : null;
  const pack = cleanPack(packInput);
  if (pack !== undefined) state.pack = pack;
  const lang = cleanLang(raw.lang ?? null);
  if (lang !== undefined) state.lang = lang;
  return state;
}

export function decodeUrlState(input: string | null | undefined): UrlState {
  if (typeof input !== 'string' || input.trim() === '') return {};
  const params = new URLSearchParams(extractParams(input));
  return sanitizeUrlState({
    view: params.get('view'),
    domain: params.get('domain'),
    category: params.get('category'),
    term: params.get('term'),
    q: params.get('q'),
    lab: params.get('lab'),
    path: params.get('path'),
    pack: params.get('pack'),
    lang: params.get('lang'),
  });
}

function encodeValue(value: string): string {
  // Keep commas and spaces readable in shared links.
  return encodeURIComponent(value).replace(/%2C/gi, ',').replace(/%20/g, '+');
}

/**
 * Serializes state to `key=value&…` (no leading `#`/`?`). Empty and invalid
 * fields are dropped; output always round-trips through `decodeUrlState`.
 */
export function encodeUrlState(state: UrlState): string {
  const clean = sanitizeUrlState(state);
  const parts: string[] = [];
  for (const key of KEY_ORDER) {
    const value = clean[key];
    if (value === undefined) continue;
    const str = Array.isArray(value) ? value.join(',') : String(value);
    if (str === '') continue;
    parts.push(`${key}=${encodeValue(str)}`);
  }
  return parts.join('&');
}
