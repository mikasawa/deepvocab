import { defineConfig } from 'vite-plus';

// 1. `dist/deepvocab.mjs`: npm CLI + MCP binary (bundles @deepvocab/core; keeps official MCP SDK v2 & Zod as npm deps).
// 2. `dist/deepvocab-standalone.mjs`: self-contained Node 20+ single-file bundle synced to `apps/web/public/agents/deepvocab.mjs`
//    for zero-install `curl` + `node` execution without `node_modules`.
export default defineConfig({
  pack: [
    {
      entry: { deepvocab: 'src/index.ts' },
      format: ['esm'],
      platform: 'node',
      target: 'node20',
      outDir: 'dist',
      clean: true,
      dts: false,
      fixedExtension: true,
      deps: {
        alwaysBundle: [/^@deepvocab\/core/],
      },
      banner: {
        js: '#!/usr/bin/env node',
      },
    },
    {
      entry: { 'deepvocab-standalone': 'src/index.ts' },
      format: ['esm'],
      platform: 'node',
      target: 'node20',
      outDir: 'dist',
      clean: false,
      dts: false,
      minify: true,
      fixedExtension: true,
      deps: {
        alwaysBundle: [/.*/],
        onlyBundle: false,
      },
      banner: {
        js: '#!/usr/bin/env node',
      },
    },
  ],
});
