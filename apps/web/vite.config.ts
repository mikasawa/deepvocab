import path from 'node:path';
import { pathToFileURL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, lazyPlugins } from 'vite-plus';
import '../../scripts/core-loader.ts';
import type * as Fill from './src/home/fill.ts';
import type * as Names from './src/shelf/names.ts';

const page = (file: string) => path.resolve(import.meta.dirname, file);

// The pages are filled from the core package, which Node can only read once the loader above is
// there. By address, or the config would be bundled with both and load them in the wrong order.
const source = (file: string) => pathToFileURL(page(file)).href;
const { fillAtlas, fillHome }: typeof Fill = await import(source('src/home/fill.ts'));
const { namesPlugin }: typeof Names = await import(source('src/shelf/names.ts'));

/** Always with a slash at its end, as the pages append paths to it. */
const base = (process.env.DEEPVOCAB_BASE_PATH || '/').replace(/\/*$/, '/');

const SHADER_RE =
  /(?:\/src\/home\/scene\/shaders\/|\/src\/components\/specimens\/graphics\/scenes-3d-)[^/]+\.ts$/;

/** Strips comments and leading indentation inside GLSL template literals at build time. */
function minifyGlslTemplates(code: string): string {
  return code.replace(/`([^`]*\n[^`]*)`/g, (whole, body: string) => {
    if (!/\b(?:void main|vec[234]|float |uniform |#version)\b/.test(body)) return whole;
    const stripped = body
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .split('\n')
      .map((line) => line.replace(/(^|[^:])\/\/.*$/, '$1').trim())
      .filter((line) => line.length > 0)
      .join('\n');
    // templates are joined to one another, and a `#define` has to start a line there as well
    // and `#version` has to stay the very first thing
    const start = /^\s*\n/.test(body) ? '\n' : '';
    const end = /\n\s*$/.test(body) ? '\n' : '';
    return `\`${start}${stripped}${end}\``;
  });
}

export default defineConfig({
  base,
  plugins: lazyPlugins(() => [
    react(),
    {
      name: 'deepvocab:home-copy',
      transformIndexHtml: {
        order: 'pre',
        handler: (html, { filename }) => {
          if (filename === page('index.html')) return fillHome(html, base);
          return filename === page('atlas/index.html') ? fillAtlas(html, base) : undefined;
        },
      },
    },
    namesPlugin(),
    {
      name: 'deepvocab:minify-glsl',
      apply: 'build',
      transform(code, id) {
        if (!SHADER_RE.test(id)) return null;
        return { code: minifyGlslTemplates(code), map: null };
      },
    },
  ]),
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
    },
  },
  build: {
    // Keep fonts external so unicode-range subsetting works and CSS stays small.
    assetsInlineLimit: (filePath) => (filePath.endsWith('.woff2') ? false : undefined),
    // The oldest browsers the site is meant to work in. Without this the minifier writes media
    // queries as `(width<=860px)`, which Safari before 16.4 and Chrome before 104 throw away.
    target: ['chrome100', 'edge100', 'firefox100', 'safari15.4', 'ios15.4'],
    rolldownOptions: {
      input: {
        home: page('index.html'),
        atlas: page('atlas/index.html'),
        eye: page('eye/index.html'),
      },
    },
  },
  server: {
    allowedHosts: true,
  },
  preview: {
    allowedHosts: true,
  },
});
