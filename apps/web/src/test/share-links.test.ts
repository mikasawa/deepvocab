import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vite-plus/test';
import { ALL_TERMS } from '@deepvocab/core/data/domains';
import { FAULTS } from '@deepvocab/core/data/faults';
import { GUIDED_PATHS } from '@deepvocab/core/data/paths';
import {
  RECIPE_FAULTS,
  SHARE_IMAGE_SIZE,
  parseSharePath,
  shareImagePath,
  sharePath,
  termComplaint,
  type SharePage,
} from '@deepvocab/core/data/share';
import { fillAtlas, fillHome } from '@/home/fill';
import { buildShareUrl, resolveAddress, shareAddress } from '@/lib/url-state';

const REPO = path.resolve(import.meta.dirname, '../../../..');
const PUBLIC = path.join(REPO, 'apps/web/public');
const PAGES: SharePage[] = [
  ...ALL_TERMS.map(({ id }) => ({ kind: 'term', id }) as const),
  ...GUIDED_PATHS.map(({ id }) => ({ kind: 'recipe', id }) as const),
];

/** Width and height from a JPEG's start-of-frame marker. */
function jpegSize(file: string): { width: number; height: number } {
  const bytes = readFileSync(file);
  let at = 2;
  while (at < bytes.length) {
    const marker = bytes.readUInt8(at + 1);
    if (marker >= 0xc0 && marker <= 0xc2) {
      return { height: bytes.readUInt16BE(at + 5), width: bytes.readUInt16BE(at + 7) };
    }
    at += 2 + bytes.readUInt16BE(at + 2);
  }
  throw new Error(`${file} is not a JPEG`);
}

describe('share addresses', () => {
  it('round-trips every page', () => {
    for (const page of PAGES) expect(parseSharePath(sharePath(page))).toEqual(page);
    expect(parseSharePath('t/fresnel')).toEqual({ kind: 'term', id: 'fresnel' });
    expect(parseSharePath('t/fresnel/index.html')).toEqual({ kind: 'term', id: 'fresnel' });
    expect(parseSharePath('eye/')).toBeUndefined();
    expect(parseSharePath('t/../etc/')).toBeUndefined();
  });

  it('puts the term or recipe in the path and the rest in the hash', () => {
    expect(shareAddress({ term: 'fresnel' })).toBe('t/fresnel/');
    expect(shareAddress({ term: 'fresnel', lang: 'ja', q: 'looks plastic' })).toBe(
      't/fresnel/#q=looks+plastic&lang=ja',
    );
    expect(shareAddress({ term: 'fresnel', path: 'fix-plastic-3d' })).toBe('fix/fix-plastic-3d/');
    expect(shareAddress({ pack: ['fresnel', 'gtao'] })).toBe('atlas/#pack=fresnel,gtao');
    expect(shareAddress({})).toBe('atlas/');
    expect(shareAddress({ lang: 'ja' })).toBe('atlas/#lang=ja');
    expect(buildShareUrl({ term: 'fresnel' }, 'https://mikasawa.github.io/deepvocab/')).toBe(
      'https://mikasawa.github.io/deepvocab/t/fresnel/',
    );
  });

  it('opens path links, and lets original hash links win', () => {
    expect(resolveAddress('t/fresnel/', '')).toEqual({ term: 'fresnel' });
    expect(resolveAddress('t/fresnel/', '#lang=ja')).toEqual({ term: 'fresnel', lang: 'ja' });
    expect(resolveAddress('fix/fix-plastic-3d/', '')).toEqual({ path: 'fix-plastic-3d' });
    expect(resolveAddress('atlas/', '#term=fresnel')).toEqual({ term: 'fresnel' });
    expect(resolveAddress('atlas/', '', '?term=fresnel')).toEqual({ term: 'fresnel' });
    expect(resolveAddress('atlas/', '')).toEqual({});
    expect(resolveAddress('fix/fix-plastic-3d/', '#term=gobos')).toEqual({ term: 'gobos' });
    expect(resolveAddress('t/gobos/', '#lab=bloom-hdr')).toEqual({ lab: 'bloom-hdr' });
    expect(resolveAddress('t/not-a-term/', '')).toEqual({});
  });
});

describe('preview cards', () => {
  it('quotes complaints the dataset really lists for that term', () => {
    for (const term of ALL_TERMS) {
      const listed = [
        ...term.insteadOf,
        ...FAULTS.filter((fault) => fault.termIds.includes(term.id)).map((fault) => fault.phrase),
      ];
      expect(listed, term.id).toContain(termComplaint(term));
    }
  });

  it('gives each recipe a complaint that recommends it', () => {
    for (const { id } of GUIDED_PATHS) {
      const fault = FAULTS.find(
        (item) => item.id === Object.entries(RECIPE_FAULTS).find(([recipe]) => recipe === id)?.[1],
      );
      expect(fault?.recommendedPathId, id).toBe(id);
    }
  });

  it('has a committed 1200×630 image for every page', () => {
    for (const page of PAGES) {
      expect(jpegSize(path.join(PUBLIC, shareImagePath(page))), page.id).toEqual(SHARE_IMAGE_SIZE);
    }
  });
});

describe.each([
  { basePath: '/', baseUrl: 'https://deepvocab.example' },
  { basePath: '/deepvocab/', baseUrl: 'https://mikasawa.github.io/deepvocab' },
])('static pages under $basePath', ({ basePath, baseUrl }) => {
  let dist = '';
  const read = (file: string) => readFileSync(path.join(dist, file), 'utf8');

  beforeAll(() => {
    dist = mkdtempSync(path.join(tmpdir(), 'deepvocab-pages-'));
    mkdirSync(path.join(dist, 'share'));
    for (const page of PAGES)
      copyFileSync(path.join(PUBLIC, shareImagePath(page)), path.join(dist, shareImagePath(page)));
    mkdirSync(path.join(dist, 'atlas'));
    mkdirSync(path.join(dist, 'eye'));
    for (const page of ['index.html', 'atlas/index.html', 'eye/index.html']) {
      const source = readFileSync(path.join(REPO, 'apps/web', page), 'utf8');
      writeFileSync(
        path.join(dist, page),
        (page === 'index.html' ? fillHome : fillAtlas)(source, basePath).replace(
          /src="\/src\/[^"]*"(?=><\/script>)/,
          `src="${basePath}assets/index.js"`,
        ),
      );
    }
    const run = spawnSync(
      process.execPath,
      [path.join(REPO, 'scripts/generate-share-pages.ts'), '--dist', dist],
      {
        encoding: 'utf8',
        env: { ...process.env, DEEPVOCAB_BASE_PATH: basePath, DEEPVOCAB_BASE_URL: baseUrl },
      },
    );
    expect(run.status, run.stderr).toBe(0);
  });
  afterAll(() => rmSync(dist, { recursive: true, force: true }));

  it('gives every page its own head and text', () => {
    const titles = new Set<string>();
    for (const page of PAGES) {
      const html = read(`${sharePath(page)}index.html`);
      const url = `${baseUrl}/${sharePath(page)}`;
      expect(html.match(/<title>/g)).toHaveLength(1);
      expect(html.match(/rel="canonical"/g)).toHaveLength(1);
      expect(html.match(/property="og:image"/g)).toHaveLength(1);
      expect(html).toContain(`<link rel="canonical" href="${url}" />`);
      expect(html).toContain(`content="${baseUrl}/${shareImagePath(page)}"`);
      expect(html).toContain(`src="${basePath}assets/index.js"`);
      expect(html).not.toContain('og-card.jpg');
      expect(html).not.toContain('og-card.png');
      titles.add(/<title>(.*?)<\/title>/.exec(html)?.[1] ?? '');
      for (const [, json = ''] of html.matchAll(
        /<script type="application\/ld\+json">(.*?)<\/script>/g,
      ))
        expect(() => JSON.parse(json) as unknown).not.toThrow();
    }
    expect(titles.size).toBe(PAGES.length);
    const word = read('t/contact-shadows/index.html');
    expect(word).toContain('Tiny sharp shadows exactly where');
    expect(word).toContain('data-view="word"');
  });

  it('links only to pages that exist, under the base path', () => {
    const known = new Set([
      basePath,
      `${basePath}atlas/`,
      `${basePath}atlas/#view=routes`,
      `${basePath}eye/`,
      ...PAGES.map((page) => basePath + sharePath(page)),
    ]);
    for (const file of ['atlas/index.html', ...PAGES.map((page) => `${sharePath(page)}index.html`)])
      for (const [, href = ''] of read(file).matchAll(/<a href="([^"]*)"/g))
        expect(known.has(href), `${file} → ${href}`).toBe(true);
  });

  it('keeps the front page and the atlas apart', () => {
    const front = read('index.html');
    const atlas = read('atlas/index.html');
    expect(front).toContain(`<link rel="canonical" href="${baseUrl}/" />`);
    expect(front).toContain('"@type":"WebSite"');
    expect(front).not.toContain('id="root"');
    expect(atlas).toContain(`<link rel="canonical" href="${baseUrl}/atlas/" />`);
    for (const page of PAGES) expect(atlas).toContain(`href="${basePath}${sharePath(page)}"`);
    for (const html of [front, atlas])
      expect(html).toContain(`<meta property="og:image" content="${baseUrl}/og-card.jpg" />`);
  });

  it('lists every page in the sitemap', () => {
    const urls = [...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(([, loc]) => loc);
    expect(urls).toEqual([
      `${baseUrl}/`,
      `${baseUrl}/atlas/`,
      `${baseUrl}/eye/`,
      ...PAGES.map((page) => `${baseUrl}/${sharePath(page)}`),
    ]);
    expect(read('robots.txt')).toContain(`Sitemap: ${baseUrl}/sitemap.xml`);
  });
});
