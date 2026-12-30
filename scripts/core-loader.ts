/**
 * Lets plain Node run `packages/core/src` directly, and the parts of the web app
 * that write pages at build time: resolves their extensionless relative imports
 * to `.ts` files. Import this module first, then
 * load core modules with a dynamic `import()`.
 */
import { existsSync, statSync } from 'node:fs';
import { registerHooks } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCES = [
  path.join(ROOT, 'packages', 'core', 'src'),
  path.join(ROOT, 'apps', 'web', 'src'),
].map((folder) => pathToFileURL(folder).href);

function resolveSourceFile(base: string): string | undefined {
  const candidates = [base, `${base}.ts`, `${base}.tsx`, path.join(base, 'index.ts')];
  return candidates.find((file) => existsSync(file) && statSync(file).isFile());
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (
      (specifier.startsWith('./') || specifier.startsWith('../')) &&
      context.parentURL !== undefined &&
      SOURCES.some((folder) => context.parentURL?.startsWith(folder)) &&
      !specifier.endsWith('.ts') &&
      !specifier.endsWith('.js')
    ) {
      const parentDir = path.dirname(fileURLToPath(context.parentURL));
      const file = resolveSourceFile(path.resolve(parentDir, specifier));
      if (file) return nextResolve(pathToFileURL(file).href, context);
    }
    return nextResolve(specifier, context);
  },
});
