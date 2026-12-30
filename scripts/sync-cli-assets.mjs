#!/usr/bin/env node
/**
 * Distributes the built zero-dependency CLI/MCP executable (`packages/cli/dist/deepvocab.mjs`)
 * to `apps/web/public/agents/deepvocab.mjs` and bundles the generated offline dataset
 * (`vocab.json`, `SKILL.md` with `references/`, `LICENSE`) inside `packages/cli/` for npm publishing.
 */
import { chmodSync, copyFileSync, cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI_DIR = path.join(ROOT, 'packages', 'cli');
const CLI_BIN = path.join(CLI_DIR, 'dist', 'deepvocab.mjs');
const STANDALONE_BIN = path.join(CLI_DIR, 'dist', 'deepvocab-standalone.mjs');
const WEB_PUBLIC = path.join(ROOT, 'apps', 'web', 'public');
const WEB_AGENTS = path.join(WEB_PUBLIC, 'agents');

if (!existsSync(CLI_BIN)) {
  throw new Error(`Missing built CLI at ${CLI_BIN}. Run "vp pack" in packages/cli first.`);
}
if (!existsSync(STANDALONE_BIN)) {
  throw new Error(
    `Missing standalone CLI bundle at ${STANDALONE_BIN}. Run "vp pack" in packages/cli first.`,
  );
}
chmodSync(CLI_BIN, 0o755);
chmodSync(STANDALONE_BIN, 0o755);

mkdirSync(WEB_AGENTS, { recursive: true });
copyFileSync(STANDALONE_BIN, path.join(WEB_AGENTS, 'deepvocab.mjs'));
chmodSync(path.join(WEB_AGENTS, 'deepvocab.mjs'), 0o755);

for (const [src, dest] of [
  [path.join(WEB_PUBLIC, 'vocab.json'), path.join(CLI_DIR, 'vocab.json')],
  [path.join(WEB_PUBLIC, 'SKILL.md'), path.join(CLI_DIR, 'SKILL.md')],
  [path.join(ROOT, 'LICENSE'), path.join(CLI_DIR, 'LICENSE')],
]) {
  if (!existsSync(src)) {
    throw new Error(`Missing required asset ${src}. Run "pnpm run gen:agent" first.`);
  }
  copyFileSync(src, dest);
  chmodSync(dest, 0o644);
}

rmSync(path.join(CLI_DIR, 'references'), { recursive: true, force: true });
cpSync(path.join(WEB_PUBLIC, 'references'), path.join(CLI_DIR, 'references'), { recursive: true });

process.stdout.write(
  `deepvocab: synced CLI binary → apps/web/public/agents/deepvocab.mjs & packages/cli\n`,
);
