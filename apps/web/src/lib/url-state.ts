/**
 * Browser `window.location` / `window.history` adapters around the pure
 * `@deepvocab/core/lib/url-state` codec. Keeping DOM bindings here ensures
 * `@deepvocab/core` stays strictly zero-DOM.
 *
 * A term or an open recipe lives in the path (`/t/contact-shadows/`,
 * `/fix/fix-plastic-3d/`), because link previews and search engines never see a
 * hash. The atlas without either is `/atlas/`; the site root is the front page.
 * Everything else (language, search, domain, pack) stays in the hash. Original
 * `#term=…` / `#path=…` links still decode and win over the path, and the front
 * page passes them on to `/atlas/`.
 */
import { parseSharePath, sharePath, type SharePage } from '@deepvocab/core/data/share';
import { decodeUrlState, encodeUrlState, type UrlState } from '@deepvocab/core/lib/url-state';
import { PATH_IDS, TERM_IDS } from '@deepvocab/core/types';
import { assetUrl } from './assets';

/** Where the atlas lives when no term and no recipe is open. */
const ATLAS_PATH = 'atlas/';

function hasWindow(): boolean {
  return typeof window !== 'undefined' && typeof window.location !== 'undefined';
}

/** The page a site-relative path points at, if it is a term or recipe we know. */
function knownPage(relativePath: string): SharePage | undefined {
  const page = parseSharePath(relativePath);
  const ids: readonly string[] = page?.kind === 'recipe' ? PATH_IDS : TERM_IDS;
  return page && ids.includes(page.id) ? page : undefined;
}

/** Merges path, hash and legacy query string; a hash that names a page wins. */
export function resolveAddress(relativePath: string, hash: string, search = ''): UrlState {
  const fromHash = decodeUrlState(hash);
  const params = Object.keys(fromHash).length > 0 ? fromHash : decodeUrlState(search);
  if (params.term || params.lab || params.path || params.view) return params;
  const page = knownPage(relativePath);
  if (!page) return params;
  return { ...params, [page.kind === 'recipe' ? 'path' : 'term']: page.id };
}

export function pageOf({ path, term }: UrlState): SharePage | undefined {
  if (path) return { kind: 'recipe', id: path };
  return term ? { kind: 'term', id: term } : undefined;
}

/** Site-relative address for a state, e.g. `t/fresnel/#lang=ja`. */
export function shareAddress(state: UrlState): string {
  const page = pageOf(state);
  const encoded = encodeUrlState({ ...state, term: undefined, path: undefined });
  return `${page ? sharePath(page) : ATLAS_PATH}${encoded === '' ? '' : `#${encoded}`}`;
}

function relativePathname(): string {
  const root = assetUrl('');
  const { pathname } = window.location;
  return pathname.startsWith(root) ? pathname.slice(root.length) : '';
}

export function readUrlState(): UrlState {
  if (!hasWindow()) return {};
  return resolveAddress(relativePathname(), window.location.hash, window.location.search);
}

/** Keeps the address bar shareable. Defaults to `replaceState` to avoid history spam. */
export function writeUrlState(state: UrlState, options: { push?: boolean } = {}): void {
  if (!hasWindow()) return;
  const { pathname, search, hash } = window.location;
  const keepSearch = Object.keys(decodeUrlState(search)).length > 0 ? '' : search;
  const [path = '', fragment] = shareAddress(state).split('#');
  const next = `${assetUrl(path)}${keepSearch}${fragment ? `#${fragment}` : ''}`;
  if (next === `${pathname}${search}${hash}`) return;
  if (options.push) window.history.pushState(null, '', next);
  else window.history.replaceState(window.history.state, '', next);
}

/** Absolute share link for the given state (a term, a recipe, a Prompt Pack). */
export function buildShareUrl(state: UrlState, base?: string): string {
  const root = base ?? (hasWindow() ? `${window.location.origin}${assetUrl('')}` : '');
  return `${root}${shareAddress(state)}`;
}

/** Public site root as published in the page's own canonical link. */
let canonicalRoot: string | undefined;

/**
 * Follows in-app navigation with `<link rel="canonical">`: the share sheets of
 * iOS and Android copy that link rather than the address bar.
 */
export function syncCanonical(state: UrlState): void {
  const link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) return;
  canonicalRoot ??= link.href.replace(/(?:atlas|(?:t|fix)\/[a-z0-9-]+)\/$/, '');
  const page = pageOf(state);
  link.href = `${canonicalRoot}${page ? sharePath(page) : ATLAS_PATH}`;
}
