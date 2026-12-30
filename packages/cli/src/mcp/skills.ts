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
 * Our skill's files for a script in `here`, or `null`: `SKILL.md` and what is in `references/`. The single-file bundle gets dropped into all
 * kinds of folders, so a `SKILL.md` nearby proves nothing: it has to sit in our own package or
 * right beside the bundle, where the README puts it, and it has to name itself `deepvocab`. A copy
 * that lacks a file it links to is skipped: an agent would follow the link and find nothing.
 */
export function findSkillFiles(here: string): Record<string, string> | null {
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
    if (markdown === null || !isDeepVocabSkill(markdown)) continue;
    const files: Record<string, string> = { 'SKILL.md': markdown };
    const linked = [...markdown.matchAll(/\]\((references\/[\w-]+\.md)\)/g)].map((m) => m[1] ?? '');
    for (const file of linked) {
      const text = readIfExists(path.join(path.dirname(candidate), file));
      if (text !== null) files[file] = text;
    }
    if (linked.every((file) => file in files)) return files;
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
  const files = findSkillFiles(path.dirname(fileURLToPath(import.meta.url))) ?? {
    'SKILL.md': `${FALLBACK_FRONTMATTER}${renderCraftProtocol(await getVocab())}`,
  };
  const served = Object.fromEntries(
    Object.entries(files).map(([file, text]) => [`deepvocab/${file}`, text]),
  );
  return SkillsExtension.load(memorySkillFiles(served), {
    strict: true,
    cacheHint: PUBLIC_CACHE_HINT,
  });
}
