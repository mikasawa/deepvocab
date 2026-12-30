import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  SkillsExtension,
  memorySkillFiles,
  type SkillCatalog,
} from '@modelcontextprotocol/server/ext/skills';
import { isOwnPackage } from '../loader';
import type { LoadedDataset } from '../types';
import { PUBLIC_CACHE_HINT } from './metadata';
import { renderCraftProtocol } from './resources';

const FALLBACK_FRONTMATTER = [
  '---',
  'name: deepvocab',
  'description: >-',
  '  Replace vague visual, 3D, UI, typography, motion, game-feel, and audio feedback with exact',
  '  physical, optical, perceptual, and acoustic craft mechanisms across 5 domains and 8 languages.',
  '---',
  '',
].join('\n');

function readIfExists(file: string): string | null {
  return existsSync(file) ? readFileSync(file, 'utf8') : null;
}

function isDeepVocabSkill(markdown: string): boolean {
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(markdown)?.[1] ?? '';
  return /^name:\s*(['"]?)deepvocab\1\s*$/m.test(frontmatter);
}

/**
 * Our `SKILL.md` for a script in `here`, or `null`. The single-file bundle gets dropped into all
 * kinds of folders, so a `SKILL.md` nearby proves nothing: it has to sit in our own package or
 * right beside the bundle, where the README puts it, and it has to name itself `deepvocab`.
 */
export function findSkillMarkdown(here: string): string | null {
  // `dist/` in the npm package, `src/mcp/` when run from source.
  const packages = [path.resolve(here, '..'), path.resolve(here, '../..')].filter(isOwnPackage);
  const candidates = [
    ...packages.flatMap((root) => [
      path.join(root, 'SKILL.md'),
      path.resolve(root, '../../apps/web/public/SKILL.md'),
    ]),
    path.join(here, 'SKILL.md'),
  ];
  for (const candidate of candidates) {
    const markdown = readIfExists(candidate);
    if (markdown !== null && isDeepVocabSkill(markdown)) return markdown;
  }
  return null;
}

/**
 * Loads the official MCP Skills extension (SEP-2640) serving `skill://deepvocab/SKILL.md`
 * with verified digests and SEP-2549 public cache hints.
 */
export async function loadDeepVocabSkills(
  getVocab: () => Promise<LoadedDataset>,
): Promise<SkillCatalog> {
  const diskSkill = findSkillMarkdown(path.dirname(fileURLToPath(import.meta.url)));
  const skillMarkdown =
    diskSkill ?? `${FALLBACK_FRONTMATTER}${renderCraftProtocol(await getVocab())}`;
  return SkillsExtension.load(memorySkillFiles({ 'deepvocab/SKILL.md': skillMarkdown }), {
    strict: true,
    cacheHint: PUBLIC_CACHE_HINT,
  });
}
