import path from 'node:path';
import { defineConfig } from 'vite-plus';

// Monorepo root Vite+ configuration: unified formatting (Oxfmt), linting &
// type-aware checking (Oxlint + tsgolint), Vitest test suite across all
// packages and apps, and Git staged hooks.
// https://viteplus.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'apps/web/src'),
    },
  },
  fmt: {
    ignorePatterns: [
      '**/dist/**',
      'coverage/**',
      'pnpm-lock.yaml',
      'README.md',
      'packages/cli/README.md',
      'packages/cli/vocab.json',
      'packages/cli/SKILL.md',
      'packages/cli/references/**',
      'packages/cli/LICENSE',
      'apps/web/public/vocab.json',
      'apps/web/public/SKILL.md',
      'apps/web/public/references/**',
      'skills/**',
      'apps/web/public/llms.txt',
      'apps/web/public/agents/**',
      'apps/web/public/ab-proofs/**',
    ],
    singleQuote: true,
    semi: true,
    sortPackageJson: true,
    printWidth: 100,
  },
  lint: {
    plugins: ['react', 'typescript', 'oxc', 'unicorn', 'import'],
    categories: {
      correctness: 'error',
      suspicious: 'warn',
    },
    ignorePatterns: [
      '**/dist/**',
      'apps/web/public/**',
      'packages/cli/vocab.json',
      'packages/cli/SKILL.md',
      'packages/cli/LICENSE',
    ],
    rules: {
      'react/rules-of-hooks': 'error',
      'react/exhaustive-deps': 'warn',
      'react/only-export-components': ['warn', { allowConstantExport: true }],
      'react/jsx-key': 'error',
      'react/no-array-index-key': 'warn',
      'react/react-in-jsx-scope': 'off',
      'typescript/consistent-type-imports': 'error',
      'typescript/no-explicit-any': 'error',
      'typescript/no-non-null-assertion': 'warn',
      'typescript/no-floating-promises': 'error',
      'typescript/no-unnecessary-type-assertion': 'error',
      'typescript/switch-exhaustiveness-check': 'error',
      'import/no-cycle': 'error',
      'import/no-duplicates': 'error',
      'unicorn/filename-case': ['error', { case: 'kebabCase' }],
      'unicorn/prefer-node-protocol': 'error',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      // These two recommend toSorted() and toReversed(), which Safari 15 and Chrome 109 lack.
      'unicorn/no-array-sort': 'off',
      'unicorn/no-array-reverse': 'off',
      eqeqeq: ['error', 'smart'],
      'prefer-const': 'error',
      'vite-plus/prefer-vite-plus-imports': 'error',
    },
    overrides: [
      {
        // Tests forge deliberately invalid data to exercise validators.
        files: ['**/src/test/**'],
        rules: {
          'typescript/no-non-null-assertion': 'off',
          'typescript/no-unsafe-type-assertion': 'off',
        },
      },
    ],
    options: {
      typeAware: true,
      typeCheck: true,
    },
    jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
  },
  staged: {
    '*.{ts,tsx,js,jsx,json,css,md}': 'vp check --fix',
  },
  test: {
    include: ['packages/*/src/test/**/*.test.ts', 'apps/*/src/test/**/*.test.ts'],
    environment: 'node',
    // CLI and MCP suites spawn real Node processes; 5 s is too tight on a loaded machine.
    testTimeout: 30_000,
  },
});
