/**
 * Resolves a public asset path relative to Vite's `BASE_URL` so both root (`/`)
 * and subpath deployments (e.g. `/deepvocab/`) resolve assets consistently.
 */
export function assetUrl(relativePath: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${relativePath.replace(/^\/+/, '')}`;
}

/** Who makes it: said once, next to the name. */
export const MAKER = { name: 'Mikasawa', url: 'https://mikasawa.dev' };
export const REPO_URL = 'https://github.com/mikasawa/deepvocab';
