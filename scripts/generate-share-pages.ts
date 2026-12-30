/**
 * Turns the web build into one static page per term and per recipe:
 *
 *   dist/t/<term>/index.html     dist/fix/<recipe>/index.html
 *   dist/sitemap.xml             dist/robots.txt
 *
 * Runs after `vp build` (see `build:web`). Each page is the built atlas
 * (`atlas/index.html`) with its own head and with the term's text inside `#root`,
 * so it reads, ranks and unfurls without JavaScript; React then replaces that
 * text with the app opened on the same term. The atlas itself keeps its head and
 * gains an index of every page. The front page (`index.html`) already carries its
 * own text and only learns the public URL.
 *
 *   node scripts/generate-share-pages.ts [--dist apps/web/dist]
 *
 * `DEEPVOCAB_BASE_PATH` is the path the site is served under, `DEEPVOCAB_BASE_URL`
 * the public URL of that same folder (canonical links and images need it).
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { ROOT } from './core-loader.ts';
import type { SharePage } from '../packages/core/src/data/share.ts';
import type { GuidedPath, VocabTerm } from '../packages/core/src/types/vocab.ts';

const { ALL_TERMS, DOMAINS, TERM_BY_ID, getRelatedTerms } =
  await import('../packages/core/src/data/domains/index.ts');
const { GUIDED_PATHS } = await import('../packages/core/src/data/paths.ts');
const share = await import('../packages/core/src/data/share.ts');
const { DEFAULT_PUBLIC_URL, oneLine, routeCoreTermIds } =
  await import('../packages/core/src/lib/shared.ts');

const { SITE_NAME, SHARE_IMAGE_SIZE, sharePath, shareImagePath } = share;

function parseDist(argv: readonly string[]): string {
  if (argv.length === 0) return path.join(ROOT, 'apps', 'web', 'dist');
  const [flag, value] = argv;
  if (flag !== '--dist' || value === undefined || argv.length > 2) {
    throw new Error('Usage: node scripts/generate-share-pages.ts [--dist <dir>]');
  }
  return path.resolve(value);
}

const DIST = parseDist(process.argv.slice(2));
const BASE_PATH = `/${(process.env.DEEPVOCAB_BASE_PATH ?? '').replace(/^\/+|\/+$/g, '')}/`.replace(
  /^\/\/$/,
  '/',
);
const BASE_URL = (process.env.DEEPVOCAB_BASE_URL || DEFAULT_PUBLIC_URL).replace(/\/+$/, '');

// ─── HTML helpers ───────────────────────────────────────────────────────────

const ENTITIES: Readonly<Record<string, string>> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
};
const esc = (text: string) => text.replace(/[&<>"]/g, (ch) => ENTITIES[ch] ?? ch);
const local = (page: SharePage) => esc(BASE_PATH + sharePath(page));
const absolute = (page: SharePage) => `${BASE_URL}/${sharePath(page)}`;
const jsonLd = (data: object) =>
  `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c')}</script>`;

/** Styles for the text version. It only appears without JavaScript, or when the app is slow. */
const PAGE_CSS = `
.sp { font-size: 17px; line-height: 1.55; }
@media (scripting: enabled) { .sp { animation: sp-show 0s 1.5s both; } }
@media (scripting: none) and (prefers-color-scheme: dark) {
  :root { --frame: #0c0d0e; --mat: #131417; --ink: #f2f2ee; --slate: #9a9da5; --hair: #26282e; --hair-2: #3f424b; --signal: #ff6a33; color-scheme: dark; }
}
@keyframes sp-show { from { visibility: hidden; } to { visibility: visible; } }
.sp > div { max-width: 720px; padding: 24px var(--side) 64px; }
.sp h1 { font-size: clamp(34px, 8vw, 56px); line-height: 1.02; letter-spacing: -0.04em; margin: 0 0 12px; }
.sp h2 { font-size: 20px; line-height: 1.25; letter-spacing: -0.015em; margin: 36px 0 8px; }
.sp p, .sp ul, .sp ol { margin: 0 0 12px; }
.sp ul, .sp ol { padding-left: 22px; }
.sp li { margin-bottom: 6px; }
.sp img { display: block; width: 100%; height: auto; margin: 24px 0; }
.sp blockquote { margin: 0 0 12px; padding-left: 16px; border-left: 2px solid var(--ink); }
.sp .lead { font-size: 21px; line-height: 1.4; }
`;

/** Tags this script owns; the template's versions are dropped, whoever wrote them. */
const HEAD_TAGS = [
  /<title>[\s\S]*?<\/title>\s*/gi,
  /<meta\s[^>]*?(?:name|property)="(?:description|og:[^"]*|twitter:[^"]*)"[^>]*>\s*/gi,
  /<link\s[^>]*?rel="canonical"[^>]*>\s*/gi,
];

const ROOT_DIV = /<div id="root">\s*<\/div>/;

interface PageCopy {
  title: string;
  description: string;
  imageAlt: string;
  data: object[];
  body: string;
}

function renderPage(template: string, page: SharePage, copy: PageCopy): string {
  const url = absolute(page);
  const image = `${BASE_URL}/${shareImagePath(page)}`;
  const meta = (key: 'name' | 'property', name: string, content: string) =>
    `<meta ${key}="${name}" content="${esc(content)}" />`;
  const head = [
    `<title>${esc(copy.title)}</title>`,
    meta('name', 'description', copy.description),
    `<link rel="canonical" href="${esc(url)}" />`,
    meta('property', 'og:type', 'article'),
    meta('property', 'og:site_name', SITE_NAME),
    meta('property', 'og:url', url),
    meta('property', 'og:title', copy.title),
    meta('property', 'og:description', copy.description),
    meta('property', 'og:image', image),
    meta('property', 'og:image:type', 'image/jpeg'),
    meta('property', 'og:image:width', String(SHARE_IMAGE_SIZE.width)),
    meta('property', 'og:image:height', String(SHARE_IMAGE_SIZE.height)),
    meta('property', 'og:image:alt', copy.imageAlt),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', copy.title),
    meta('name', 'twitter:description', copy.description),
    meta('name', 'twitter:image', image),
    meta('name', 'twitter:image:alt', copy.imageAlt),
    ...copy.data.map(jsonLd),
    `<style>${PAGE_CSS}</style>`,
  ].join('\n    ');
  const bare = HEAD_TAGS.reduce((html, tag) => html.replace(tag, ''), template);
  const picture = `<noscript><img src="${esc(BASE_PATH + shareImagePath(page))}" width="${SHARE_IMAGE_SIZE.width}" height="${SHARE_IMAGE_SIZE.height}" alt="${esc(copy.imageAlt)}" /></noscript>`;
  const body = copy.body.replace('<!--picture-->', () => picture);
  // a phone shows either the list or the page, and here somebody asked for the page
  const open = bare.replace('data-view="index"', 'data-view="word"');
  return withRoot(open, body).replace('</head>', () => `  ${head}\n  </head>`);
}

function withRoot(html: string, body: string): string {
  return html.replace(
    ROOT_DIV,
    () =>
      `<div id="root"><main class="sp" id="content" lang="en"><div>\n${body}\n</div></main></div>`,
  );
}

// ─── Text versions ──────────────────────────────────────────────────────────

const termLink = (term: VocabTerm) =>
  `<a href="${local({ kind: 'term', id: term.id })}">${esc(term.term)}</a>`;
const recipeLink = (recipe: GuidedPath) =>
  `<a href="${local({ kind: 'recipe', id: recipe.id })}">${esc(recipe.title)}</a>`;
const list = (items: readonly string[], tag: 'ul' | 'ol' = 'ul') =>
  `<${tag}>\n${items.map((item) => `<li>${item}</li>`).join('\n')}\n</${tag}>`;

const ATLAS_URL = `${BASE_URL}/atlas/`;
const termSet = {
  '@type': 'DefinedTermSet',
  '@id': `${ATLAS_URL}#terms`,
  name: `${SITE_NAME} craft terms`,
  url: ATLAS_URL,
};

function breadcrumbs(page: SharePage, name: string): object {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: SITE_NAME, item: ATLAS_URL },
      { '@type': 'ListItem', position: 2, name, item: absolute(page) },
    ],
  };
}

function termCopy(term: VocabTerm): PageCopy {
  const page: SharePage = { kind: 'term', id: term.id };
  const complaint = share.termComplaint(term);
  const recipes = GUIDED_PATHS.filter((recipe) => recipe.termIds.includes(term.id));
  const related = getRelatedTerms(term);
  const sections = [
    `<h1>${esc(term.term)}</h1>`,
    `<p class="lead">${esc(term.summary)}</p>`,
    '<!--picture-->',
    `<p>${esc(term.explanation)}</p>`,
    '<h2>Use this term instead of saying</h2>',
    list(term.insteadOf.map((phrase) => `“${esc(phrase)}”`)),
    '<h2>Without it and with it</h2>',
    `<p>Without: ${esc(term.naiveVsCraft.naive)}</p>`,
    `<p>With: ${esc(term.naiveVsCraft.craft)}</p>`,
    ...(term.imagePrompt
      ? ['<h2>Prompt for an image model</h2>', `<blockquote>${esc(term.imagePrompt)}</blockquote>`]
      : []),
    '<h2>Prompt for a coding agent</h2>',
    `<blockquote>${esc(term.promptFragment)}</blockquote>`,
    '<h2>Common mistake</h2>',
    `<p>${esc(term.pitfall)}</p>`,
    ...(term.aliases?.length ? [`<p>Also called ${esc(term.aliases.join(', '))}.</p>`] : []),
    ...(related.length
      ? [
          '<h2>Related terms</h2>',
          list(related.map((other) => `${termLink(other)}: ${esc(other.summary)}`)),
        ]
      : []),
    ...(recipes.length ? ['<h2>Recipes that use it</h2>', list(recipes.map(recipeLink))] : []),
  ];
  return {
    title: share.termPageTitle(term),
    description: share.termPageDescription(term),
    imageAlt: `Two renders side by side. Before: “${complaint}”. After: ${term.term}.`,
    data: [
      {
        '@type': 'DefinedTerm',
        '@id': absolute(page),
        name: term.term,
        ...(term.aliases?.length ? { alternateName: term.aliases } : {}),
        description: oneLine(term.summary),
        url: absolute(page),
        image: `${BASE_URL}/${shareImagePath(page)}`,
        inDefinedTermSet: termSet,
      },
      breadcrumbs(page, term.term),
    ],
    body: sections.join('\n'),
  };
}

function recipeCopy(recipe: GuidedPath): PageCopy {
  const page: SharePage = { kind: 'recipe', id: recipe.id };
  const core = routeCoreTermIds(recipe);
  const steps = (recipe.steps ?? []).flatMap((step) => {
    const term = TERM_BY_ID.get(step.termId);
    return term ? [{ ...step, term }] : [];
  });
  const sections = [
    `<h1>${esc(recipe.title)}</h1>`,
    `<p class="lead">${esc(recipe.subtitle)}</p>`,
    '<!--picture-->',
    ...(recipe.symptom ? ['<h2>When to use it</h2>', `<p>${esc(recipe.symptom)}.</p>`] : []),
    '<h2>Apply in this order</h2>',
    list(
      steps.map(
        ({ term, why, lookFor, optional }) =>
          `${termLink(term)}${optional ? ' (optional)' : ''}. ${esc(why)} ${esc(lookFor)}`,
      ),
      'ol',
    ),
    ...(recipe.imagePrompt
      ? [
          '<h2>Prompt for an image model</h2>',
          `<blockquote>${esc(recipe.imagePrompt)}</blockquote>`,
        ]
      : []),
    ...(recipe.verification
      ? ['<h2>Check that it worked</h2>', `<p>${esc(recipe.verification)}</p>`]
      : []),
    '<h2>Other recipes</h2>',
    list(GUIDED_PATHS.filter((other) => other.id !== recipe.id).map(recipeLink)),
  ];
  const names = core.map((id) => TERM_BY_ID.get(id)?.term ?? id).join(', ');
  return {
    title: share.recipePageTitle(recipe),
    description: share.recipePageDescription(recipe),
    imageAlt: `Four of this recipe’s terms, before and after. Terms: ${names}.`,
    data: [
      {
        '@type': 'HowTo',
        '@id': absolute(page),
        name: recipe.title,
        description: oneLine(recipe.subtitle),
        url: absolute(page),
        image: `${BASE_URL}/${shareImagePath(page)}`,
        step: steps.map(({ term, why }, index) => ({
          '@type': 'HowToStep',
          position: index + 1,
          name: term.term,
          text: oneLine(why),
          url: absolute({ kind: 'term', id: term.id }),
        })),
      },
      breadcrumbs(page, recipe.title),
    ],
    body: sections.join('\n'),
  };
}

/** The atlas keeps its own head; an empty `#root` gains an index of every page. */
function renderAtlas(template: string): string {
  const body = [
    `<h1>${SITE_NAME}</h1>`,
    '<p class="lead">Precise craft words that make an AI model produce better pictures and interfaces. Each one opens a live before and after.</p>',
    '<h2>Recipes</h2>',
    list(GUIDED_PATHS.map((recipe) => `${recipeLink(recipe)}: ${esc(recipe.subtitle)}`)),
    ...DOMAINS.flatMap((domain) => [
      `<h2>${esc(domain.name)}</h2>`,
      list(domain.terms.map((term) => `${termLink(term)}: ${esc(term.summary)}`)),
    ]),
  ].join('\n');
  const data = [
    jsonLd({
      ...termSet,
      hasDefinedTerm: ALL_TERMS.map((term) => ({
        '@type': 'DefinedTerm',
        name: term.term,
        url: absolute({ kind: 'term', id: term.id }),
      })),
    }),
    `<style>${PAGE_CSS}</style>`,
  ].join('\n    ');
  return withPublicUrl(withRoot(template, body)).replace('</head>', () => `  ${data}\n  </head>`);
}

/** The front page is complete as built. It only names the site for search engines. */
function renderHome(html: string): string {
  const site = jsonLd({ '@type': 'WebSite', name: SITE_NAME, url: `${BASE_URL}/` });
  return withPublicUrl(html).replace('</head>', () => `  ${site}\n  </head>`);
}

const withPublicUrl = (html: string) => html.replaceAll(DEFAULT_PUBLIC_URL, () => BASE_URL);

// ─── Main ───────────────────────────────────────────────────────────────────

function write(relative: string, content: string): void {
  const file = path.join(DIST, relative);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, content);
}

function readBuilt(relative: string): string {
  const file = path.join(DIST, relative);
  if (!existsSync(file)) throw new Error(`Missing ${file}. Run "vp -C apps/web build" first.`);
  const html = readFileSync(file, 'utf8');
  if (html.includes('application/ld+json')) {
    throw new Error(`${file} already has share pages. Rebuild the web app first.`);
  }
  if (!html.includes(`src="${BASE_PATH}assets/`)) {
    throw new Error(`${relative} was not built for DEEPVOCAB_BASE_PATH=${BASE_PATH}`);
  }
  return html;
}
const front = readBuilt('index.html');
const template = readBuilt('atlas/index.html');
if (!ROOT_DIV.test(template)) {
  throw new Error('atlas/index.html must contain an empty <div id="root">.');
}

const pages: { page: SharePage; copy: PageCopy }[] = [
  ...ALL_TERMS.map((term) => ({
    page: { kind: 'term', id: term.id } as const,
    copy: termCopy(term),
  })),
  ...GUIDED_PATHS.map((recipe) => ({
    page: { kind: 'recipe', id: recipe.id } as const,
    copy: recipeCopy(recipe),
  })),
];
for (const { page, copy } of pages) {
  if (!existsSync(path.join(DIST, shareImagePath(page)))) {
    throw new Error(
      `Missing ${shareImagePath(page)}. Run "node scripts/render-share-cards.mjs --only ${page.id}" and commit it.`,
    );
  }
  write(`${sharePath(page)}index.html`, renderPage(template, page, copy));
}

// The other pages the web build emits, /atlas/ and /eye/, belong in the sitemap too.
const extra = readdirSync(DIST, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && existsSync(path.join(DIST, entry.name, 'index.html')))
  .map((entry) => `${entry.name}/`);
const urls = ['', ...extra, ...pages.map(({ page }) => sharePath(page))];
write('index.html', renderHome(front));
write('atlas/index.html', renderAtlas(template));
write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${esc(`${BASE_URL}/${url}`)}</loc></url>`).join('\n')}
</urlset>
`,
);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${BASE_URL}/sitemap.xml\n`);

// The files for agents are made for the CLI package. The site does not offer them.
for (const file of ['agents', 'SKILL.md', 'llms.txt'])
  rmSync(path.join(DIST, file), { recursive: true, force: true });

process.stderr.write(
  `deepvocab: wrote ${pages.length} share pages, sitemap.xml, robots.txt → ${DIST} (${BASE_PATH})\n`,
);
