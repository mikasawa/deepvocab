#!/usr/bin/env node
/**
 * Renders the 1200×630 link-preview cards in `apps/web/public/share/`, or with
 * `--wall` the pictures of the atlas wall in `apps/web/public/wall/`.
 *
 *   pnpm run build && node scripts/render-share-cards.mjs [--wall] [--only id,id] [--reuse] [--sheet file.jpg]
 *
 * The images are committed, so CI and `pnpm run build` never need a browser. Run
 * this again when a term name, a complaint, a scene or a lab changes. Playwright
 * is not a dependency of this repo: install it anywhere and point
 * `PLAYWRIGHT_MODULE` at it, e.g. `/tmp/tools/node_modules/playwright/index.mjs`.
 *
 * Every picture is real output of the app. 3D pairs are the shader renders in
 * `public/3d-fallbacks/`; labs are captured from the built site in their naive
 * and craft states. `--reuse` keeps earlier lab captures, `--sheet` also writes a
 * contact sheet of the cards.
 */
import {
  createReadStream,
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT } from './core-loader.ts';

const WEB = path.join(ROOT, 'apps', 'web');
const DIST = path.join(WEB, 'dist');
const OUT = path.join(WEB, 'public', 'share');
const WALL = path.join(WEB, 'public', 'wall');
const CACHE = path.join(ROOT, 'node_modules', '.cache', 'share-cards');

const { ALL_TERMS, TERM_BY_ID } = await import('../packages/core/src/data/domains/index.ts');
const { GUIDED_PATHS } = await import('../packages/core/src/data/paths.ts');
const { getTermPresentation } = await import('../packages/core/src/data/presentation.ts');
const { FAULTS } = await import('../packages/core/src/data/faults.ts');
const { isStudio3DSpecimen } = await import('../packages/core/src/types/vocab.ts');
const {
  RECIPE_FAULTS,
  SHARE_IMAGE_SIZE,
  SITE_NAME,
  recipeTermCount,
  shareImagePath,
  termComplaint,
} = await import('../packages/core/src/data/share.ts');

// ─── What each half shows ───────────────────────────────────────────────────

/** 3D pairs: focus point (0–1) and zoom into the 16:9 render. */
const SCENE_CROPS = {
  'motivated-lighting': [0.6, 0.5, 1],
  'rim-light': [0.5, 0.45, 1.25],
  'volumetric-fog': [0.62, 0.55, 1],
  gobos: [0.45, 0.45, 1],
  'color-bleeding': [0.48, 0.42, 1.25],
  'contact-shadows': [0.52, 0.66, 1.3],
  'bevel-edges': [0.53, 0.45, 1.5],
  'microfacet-roughness': [0.42, 0.56, 1.75],
  'specular-occlusion': [0.52, 0.5, 1.4],
  'edge-wear': [0.5, 0.52, 1.35],
  'height-stratified-wear': [0.42, 0.5, 1],
  'macro-waviness': [0.6, 0.45, 1],
  fresnel: [0.5, 0.55, 1.1],
  'tone-mapping': [0.47, 0.5, 1.1],
  'subsurface-scattering': [0.5, 0.45, 1.25],
  'bokeh-depth-of-field': [0.45, 0.45, 1],
  pcss: [0.55, 0.55, 1.25],
  gtao: [0.52, 0.5, 1.15],
  'multi-bounce-gi': [0.5, 0.5, 1],
  'kelvin-color-temperature': [0.55, 0.5, 1],
  'parallax-occlusion-mapping': [0.45, 0.5, 1.35],
  'gerstner-waves': [0.5, 0.55, 1.05],
  'modular-assets': [0.5, 0.45, 1.2],
  'negative-fill': [0.52, 0.42, 1.1],
  'family-of-angles': [0.305, 0.5, 1.3],
  'shift-lens': [0.308, 0.47, 1.28],
  'primary-secondary-tertiary-forms': [0.45, 0.5, 1.15],
  notan: [0.5, 0.5, 1],
  'lost-and-found-edges': [0.5, 0.45, 1],
  tangents: [0.5, 0.4, 1.15],
  counterchange: [0.363, 0.465, 1.08],
};

const press = (name) => (lab) => lab.press(name);
/** Labs with a line to drag: the whole stage shows one side. */
const side = (name) => (lab) => lab.side(name);
/** Typographic Measure: the edge of the page, so many steps in from the right. */
const edge = (count) => async (lab) => {
  await lab.key('End');
  for (let i = 0; i < count; i++) await lab.key('ArrowLeft');
};

/**
 * Labs: the stage is laid out at `stage` CSS pixels, driven through its own
 * controls into both states, and cropped to `[x, y, w, h]`. Several crops stack.
 * With no `after` actions both halves come from the same frame. An id with `@dark`
 * is the same lab in the dark theme.
 */
const LABS = {
  // At its default exposure the two curves nearly agree, so the card opens up the lens.
  bloom: {
    stage: [600, 432],
    settle: 3000,
    before: [[side('before')], [0, 0, 600, 432]],
    after: [[side('after')], [0, 0, 600, 432]],
  },
  'concentric-border-radius': {
    stage: [1068, 485],
    before: [[side('before')], [0, 0, 640, 461]],
    after: [[side('after')], [0, 0, 640, 461]],
  },
  'tonal-layering': {
    stage: [900, 648],
    before: [[side('before')], [0, 0, 900, 648]],
    after: [[side('after')], [0, 0, 900, 648]],
  },
  'dark-mode-halation': {
    stage: [900, 648],
    before: [[side('before')], [170, 0, 720, 518]],
    after: [[side('after')], [170, 0, 720, 518]],
  },
  'tabular-numerals': {
    stage: [1206, 432],
    reduced: true,
    before: [[], [0, 0, 600, 432]],
    after: [[], [606, 0, 600, 432]],
  },
  'fitts-law': {
    stage: [1206, 432],
    reduced: true,
    before: [[], [0, 0, 600, 432]],
    after: [[], [606, 0, 600, 432]],
  },
  'optical-alignment': {
    stage: [1200, 432],
    before: [[side('before')], [0, 0, 600, 432]],
    after: [[side('after')], [0, 0, 600, 432]],
  },
  'visual-hierarchy': {
    stage: [1204, 432],
    reduced: true,
    before: [[], [0, 0, 600, 432]],
    after: [[], [604, 0, 600, 432]],
  },
  'typographic-measure': {
    stage: [1400, 1007],
    scale: 1,
    reduced: true,
    before: [[edge(0)], [0, 0, 1400, 1007]],
    after: [[edge(12)], [0, 0, 1400, 1007]],
  },
  'apca-perceptual-contrast': {
    stage: [700, 504],
    before: [[side('before')], [0, 0, 700, 504]],
    after: [[side('after')], [0, 0, 700, 504]],
  },
  'oklch-color-space': {
    stage: [900, 648],
    before: [[side('before')], [0, 0, 900, 648]],
    after: [[side('after')], [0, 0, 900, 648]],
  },
  mece: {
    stage: [900, 647],
    settle: 2500,
    before: [[press('Before')], [0, 0, 900, 647]],
    after: [[press('After')], [0, 0, 900, 647]],
  },
  'information-scent': {
    stage: [1180, 424],
    settle: 4000,
    before: [[], [0, 60, 589, 364]],
    after: [[], [591, 60, 589, 364]],
  },
  'small-multiples': {
    stage: [760, 546],
    settle: 2500,
    before: [[press('Before')], [0, 0, 760, 546]],
    after: [[press('After')], [0, 0, 760, 546]],
  },
  'poka-yoke': {
    stage: [900, 647],
    settle: 4000,
    before: [[press('Before')], [0, 0, 900, 647]],
    after: [[press('After')], [0, 0, 900, 647]],
  },
  'natural-mapping': {
    stage: [900, 647],
    reduced: true,
    before: [[], [0, 0, 900, 647]],
    after: [[press('After')], [0, 0, 900, 647]],
  },
  'dark-cockpit': {
    stage: [900, 647],
    before: [[side('before')], [0, 0, 900, 647]],
    after: [[side('after')], [0, 0, 900, 647]],
  },
  'make-illegal-states-unrepresentable': {
    stage: [1180, 424],
    before: [[], [0, 0, 589, 424]],
    after: [[], [591, 0, 589, 424]],
  },
  'state-architecture': {
    stage: [1602, 576],
    reduced: true,
    before: [[], [0, 0, 800, 576]],
    after: [[], [802, 0, 800, 576]],
  },
  hitstop: {
    stage: [700, 420],
    reduced: true,
    before: [[press('Before')], [90, 0, 584, 420]],
    after: [[press('After')], [90, 0, 584, 420]],
  },
  'coyote-time': {
    stage: [340, 490],
    reduced: true,
    before: [[], [0, 0, 340, 244]],
    after: [[], [0, 245, 340, 244]],
  },
  'compression-and-release': {
    stage: [600, 432],
    reduced: true,
    settle: 6000,
    before: [[side('before')], [0, 0, 600, 432]],
    after: [[side('after')], [0, 0, 600, 432]],
  },
  weenie: {
    stage: [600, 432],
    reduced: true,
    before: [[press('Before')], [0, 0, 600, 432]],
    after: [[press('After')], [0, 0, 600, 432]],
  },
  softlock: {
    stage: [600, 432],
    reduced: true,
    before: [[press('Before')], [0, 0, 600, 432]],
    after: [[press('After')], [0, 0, 600, 432]],
  },
  'shuffle-bag': {
    stage: [1000, 360],
    reduced: true,
    before: [[], [0, 0, 500, 360]],
    after: [[], [500, 0, 500, 360]],
  },
  'spring-damper': {
    stage: [840, 302],
    reduced: true,
    before: [[], [0, 0, 420, 302]],
    after: [[], [420, 0, 420, 302]],
  },
  'interruptible-transitions': {
    stage: [840, 302],
    reduced: true,
    before: [[], [0, 0, 417, 300]],
    after: [[], [423, 0, 417, 300]],
  },
  hysteresis: {
    stage: [900, 648],
    reduced: true,
    before: [[side('before')], [0, 0, 900, 648]],
    after: [[side('after')], [0, 0, 900, 648]],
  },
  twinning: {
    stage: [840, 302],
    reduced: true,
    before: [[], [0, 0, 420, 302]],
    after: [[], [420, 0, 420, 302]],
  },
  'moving-hold': {
    stage: [840, 302],
    reduced: true,
    before: [[], [0, 0, 420, 302]],
    after: [[], [420, 0, 420, 302]],
  },
  'sidechain-ducking': {
    stage: [600, 432],
    reduced: true,
    before: [[press('Before')], [0, 0, 600, 432]],
    after: [[press('After')], [0, 0, 600, 432]],
  },
  'audio-occlusion': {
    stage: [600, 432],
    reduced: true,
    before: [[press('Before')], [0, 0, 600, 432]],
    after: [[press('After')], [0, 0, 600, 432]],
  },
  worldizing: {
    stage: [600, 432],
    reduced: true,
    before: [[press('Before')], [0, 0, 600, 432]],
    after: [[press('After')], [0, 0, 600, 432]],
  },
};

/** Recipes show four of their own terms, each with its before and after. */
const RECIPE_TILES = {
  'fix-plastic-3d': ['microfacet-roughness', 'edge-wear', 'bevel-edges', 'specular-occlusion'],
  'cinematic-lighting-stack': [
    'motivated-lighting',
    'multi-bounce-gi',
    'rim-light',
    'kelvin-color-temperature',
  ],
  'atmosphere-optics-camera': ['volumetric-fog', 'gobos', 'bokeh-depth-of-field', 'bloom'],
  'studio-native-ui': [
    'visual-hierarchy',
    'concentric-border-radius',
    'optical-alignment',
    'tabular-numerals',
  ],
  'fix-dark-mode-craft': [
    'dark-mode-halation',
    'visual-hierarchy@dark',
    'apca-perceptual-contrast@dark',
    'tonal-layering@dark',
  ],
  'tactile-game-motion-audio': ['hitstop', 'coyote-time', 'spring-damper', 'sidechain-ducking'],
};

// ─── Lab capture ────────────────────────────────────────────────────────────

const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
};

/** The base path the web app was last built for. */
function builtBase() {
  const html = readFileSync(path.join(DIST, 'index.html'), 'utf8');
  return /src="([^"]*\/)assets\//.exec(html)?.[1] ?? '/';
}

function serveDist(base) {
  const server = createServer((request, response) => {
    const pathname = new URL(request.url ?? '/', 'http://localhost').pathname;
    let file = path.join(DIST, path.normalize(`/${pathname.slice(base.length)}`));
    if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!file.startsWith(DIST) || !existsSync(file)) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, {
      'content-type': MIME[path.extname(file)] ?? 'application/octet-stream',
    });
    createReadStream(file).pipe(response);
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

function labDriver(page) {
  const controls = page.locator('.dv-specimen-controls');
  const key = (name) =>
    page
      .locator('.dv-line')
      .evaluate(
        (line, pressed) =>
          line.dispatchEvent(new KeyboardEvent('keydown', { key: pressed, bubbles: true })),
        name,
      );
  return {
    key,
    side: (name) => key(name === 'before' ? 'End' : 'Home'),
    press: (name) =>
      controls
        .locator('button', { hasText: name })
        .first()
        .evaluate((button) => button.click()),
  };
}

const labOf = (id) => LABS[id.replace('@dark', '')];
const capturePath = (id, side, part) => path.join(CACHE, `${id}-${side}-${part}.png`);

async function captureLab(browser, origin, id) {
  const lab = labOf(id);
  const [termId] = id.split('@');
  const [width, height] = lab.stage;
  const page = await browser.newPage({
    viewport: { width: Math.max(900, width), height: Math.max(600, height) },
    deviceScaleFactor: lab.scale ?? 3,
    colorScheme: id.endsWith('@dark') ? 'dark' : 'light',
    locale: 'en-US',
    reducedMotion: lab.reduced ? 'reduce' : 'no-preference',
  });
  page.setDefaultTimeout(180_000);
  // Labs that use chance replay the same run every time.
  await page.addInitScript(() => {
    let seed = 7;
    Math.random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  });
  await page.goto(`${origin}t/${termId}/`);
  await page.waitForSelector('.dv-specimen-stage', { state: 'attached' });
  // Lay the stage out at an exact size, whatever the exhibition frame wants.
  await page.addStyleTag({
    content: `body { visibility: hidden; }
      .plate.is-lab .dv-specimen > .dv-specimen-stage.dv-specimen-stage {
        visibility: visible; flex: none !important; aspect-ratio: auto !important;
        width: ${width}px !important; height: ${height}px !important;
        min-height: 0 !important; max-height: none !important;
        position: fixed !important; inset: 0 auto auto 0 !important; }
      .dv-specimen-stage :is(.pl-tag, [role='slider']:not(.dv-think *), ${lab.hide ?? '.none'}) { display: none !important; }
      .word, .stage, .plate, .dv-specimen {
        container-type: normal !important; overflow: visible !important; }`,
  });
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await page.waitForTimeout(lab.wait ?? 600);
  const driver = labDriver(page);
  for (const side of ['before', 'after']) {
    const [actions, ...clips] = lab[side];
    for (const act of actions) await act(driver);
    await page.waitForTimeout(lab.settle ?? 700);
    const stage = await page.locator('.dv-specimen-stage').boundingBox();
    if (stage?.x || stage?.y || stage?.width !== width || stage.height !== height)
      throw new Error(`${id}: stage is not laid out at ${width}×${height}`);
    for (const [part, [x, y, w, h]] of clips.entries())
      await page.screenshot({
        path: capturePath(id, side, part),
        clip: { x, y, width: w, height: h },
      });
  }
  await page.close();
}

// ─── Card layout ────────────────────────────────────────────────────────────

const dataUri = (file, mime) => `data:${mime};base64,${readFileSync(file).toString('base64')}`;
const escapeHtml = (text) =>
  text.replace(/[&<>"]/g, (ch) => `&${{ '&': 'amp', '<': 'lt', '>': 'gt', '"': 'quot' }[ch]};`);

function panel(id, side) {
  const term = TERM_BY_ID.get(id);
  if (term && !labOf(id) && isStudio3DSpecimen(term.specimenId)) {
    const [x, y, zoom] = SCENE_CROPS[id];
    const file = path.join(WEB, 'public', '3d-fallbacks', `${id}-${side}.webp`);
    return `<div class="view" data-focus="${x},${y},${zoom}"><img src="${dataUri(file, 'image/webp')}"></div>`;
  }
  const [, ...clips] = labOf(id)[side];
  const parts = clips.map((_, part) => capturePath(id, side, part));
  return `<div class="view lab">${parts.map((file) => `<img src="${dataUri(file, 'image/png')}">`).join('')}</div>`;
}

const FONT = dataUri(
  path.join(WEB, 'src', 'styles', 'fonts', 'manrope-latin-wght.woff2'),
  'font/woff2',
);

const CSS = `
@font-face { font-family: Manrope; src: url(${FONT}); font-weight: 200 800; }
* { box-sizing: border-box; margin: 0; }
body { width: 1200px; height: 630px; background: #f3f3f0; color: #0d0e10;
  font-family: Manrope; overflow: hidden; display: grid; grid-template: 200px 430px / 598px 598px; gap: 0 4px;
  -webkit-font-smoothing: antialiased; }
.say, .word { display: flex; align-items: center; padding: 0 28px 4px 36px; }
.say { color: #60636b; font-weight: 600; font-size: 50px; line-height: 1.12; letter-spacing: -0.025em; }
.word { font-weight: 800; font-size: 80px; line-height: 0.98; letter-spacing: -0.045em; }
.say span, .word span { text-wrap: balance; }
b { font-weight: inherit; white-space: nowrap; }
.view { position: relative; overflow: hidden; background: #f8f8f5; }
.view img { position: absolute; max-width: none; }
body > .view.lab:last-child { box-shadow: -3px 0 0 #cdcdc6; }
.view.lab { display: flex; flex-direction: column; justify-content: center; align-items: center; }
.view.lab img { position: static; display: block; }
.tiles { display: grid; grid-template: 1fr 1fr / 1fr 1fr; gap: 4px; }
`;

/** Keeps hyphenated words such as “Multi-Bounce” on one line. */
const words = (text) =>
  text
    .split(' ')
    .map((word) => `<b>${escapeHtml(word)}</b>`)
    .join(' ');

const cardHtml = (
  say,
  word,
  before,
  after,
) => `<!doctype html><meta charset="utf-8"><style>${CSS}</style>
<div class="say"><span>${words(`“${say}”`)}</span></div>
<div class="word"><span>${words(word)}</span></div>${before}${after}`;

const tiles = (ids, side) =>
  `<div class="tiles">${ids.map((id) => panel(id, side)).join('')}</div>`;

/** Runs in the page: crops scenes, fits lab captures and shrinks text to two lines. */
function layoutCard() {
  for (const view of document.querySelectorAll('.view')) {
    const { width, height } = view.getBoundingClientRect();
    const images = [...view.querySelectorAll('img')];
    if (view.dataset.focus) {
      const [x, y, zoom] = view.dataset.focus.split(',').map(Number);
      const [img] = images;
      const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight) * zoom;
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      img.style.width = `${w}px`;
      img.style.left = `${Math.min(0, Math.max(width - w, width / 2 - x * w))}px`;
      img.style.top = `${Math.min(0, Math.max(height - h, height / 2 - y * h))}px`;
      continue;
    }
    const natural = Math.max(...images.map((img) => img.naturalWidth));
    const total = images.reduce((sum, img) => sum + img.naturalHeight, 0);
    const cover = Math.max(width / natural, height / total);
    const contain = Math.min(width / natural, height / total);
    // Crops close to the panel's shape fill it; long strips keep their full width.
    const scale = cover / contain < 1.12 ? cover : contain;
    for (const img of images) img.style.width = `${img.naturalWidth * scale}px`;
  }
  for (const [selector, maxHeight] of [
    ['.say', 170],
    ['.word', 170],
  ]) {
    const box = document.querySelector(selector);
    if (!box) continue;
    const text = box.firstElementChild;
    let size = Number.parseFloat(getComputedStyle(box).fontSize);
    const style = getComputedStyle(box);
    const room = () =>
      box.clientWidth -
      Number.parseFloat(style.paddingLeft) -
      Number.parseFloat(style.paddingRight);
    const lines = () =>
      Math.round(text.getBoundingClientRect().height / Number.parseFloat(style.lineHeight));
    while (
      size > 30 &&
      (text.scrollWidth > room() + 1 ||
        text.getBoundingClientRect().height > maxHeight ||
        lines() > 2)
    ) {
      size -= 1;
      box.style.fontSize = `${size}px`;
    }
  }
}

// ─── Main ───────────────────────────────────────────────────────────────────

function parseArgs(argv) {
  const options = { only: undefined, reuse: false, sheet: undefined, wall: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--only') options.only = new Set((argv[++i] ?? '').split(','));
    else if (argv[i] === '--reuse') options.reuse = true;
    else if (argv[i] === '--wall') options.wall = true;
    else if (argv[i] === '--sheet') options.sheet = path.resolve(argv[++i] ?? 'share-sheet.jpg');
    else throw new Error(`Unknown argument: ${argv[i]}`);
  }
  return options;
}

const phraseOf = new Map(FAULTS.map((fault) => [fault.id, fault.phrase]));

function recipeTiles(recipe) {
  const ids = RECIPE_TILES[recipe.id] ?? [];
  const stray = ids.find((id) => !recipe.termIds.includes(id.split('@')[0]));
  if (ids.length !== 4 || stray)
    throw new Error(`${recipe.id}: show four of its own terms (${stray ?? ids.length})`);
  return ids;
}

function cards() {
  return [
    ...ALL_TERMS.map((term) => ({
      id: term.id,
      needs: [term.id],
      file: shareImagePath({ kind: 'term', id: term.id }),
      html: () =>
        cardHtml(termComplaint(term), term.term, panel(term.id, 'before'), panel(term.id, 'after')),
    })),
    ...GUIDED_PATHS.map((recipe) => ({
      id: recipe.id,
      needs: recipeTiles(recipe),
      file: shareImagePath({ kind: 'recipe', id: recipe.id }),
      html: () =>
        cardHtml(
          phraseOf.get(RECIPE_FAULTS[recipe.id]) ?? '',
          `${recipeTermCount(recipe)} terms that fix it`,
          tiles(recipeTiles(recipe), 'before'),
          tiles(recipeTiles(recipe), 'after'),
        ),
    })),
  ];
}

async function writeSheet(browser, list, file) {
  const page = await browser.newPage({ viewport: { width: 1640, height: 900 } });
  await page.setContent(`<style>body{margin:16px;background:#cfcfca;display:grid;
    grid-template-columns:repeat(4,1fr);gap:14px}img{width:100%;display:block}</style>${list
      .map((card) => `<img src="${dataUri(path.join(WEB, 'public', card.file), 'image/jpeg')}">`)
      .join('')}`);
  await page.screenshot({ path: file, fullPage: true, type: 'jpeg', quality: 88 });
  await page.close();
}

const settled = (page) =>
  page.evaluate(() =>
    Promise.all([
      document.fonts.ready,
      ...[...document.images].map((img) => img.decode().catch(() => undefined)),
    ]).then(() => undefined),
  );

async function printCards(browser, list) {
  const page = await browser.newPage({ viewport: SHARE_IMAGE_SIZE });
  for (const card of list) {
    await page.setContent(card.html());
    await settled(page);
    await page.evaluate(layoutCard);
    await page.screenshot({
      path: path.join(WEB, 'public', card.file),
      type: 'jpeg',
      quality: 84,
    });
  }
  await page.close();
}

/** Labs once per theme; a scene looks the same in both and only needs a small copy. */
function wallPictures() {
  return ALL_TERMS.filter(({ id }) => !options.only || options.only.has(id)).flatMap((term) => {
    const scene = getTermPresentation(term).kind === '3d';
    return (scene ? [term.id] : [term.id, `${term.id}@dark`]).map((id) => ({
      id,
      scene,
      needs: scene ? [] : [id],
    }));
  });
}

async function hangWall(browser, list) {
  const page = await browser.newPage();
  for (const { id, scene } of list) {
    const [width, height] = scene ? [640, 360] : [800, 576];
    await page.setViewportSize({ width, height });
    for (const side of ['before', 'after']) {
      const picture = scene
        ? `<div class="view" data-focus="0.5,0.5,1"><img src="${dataUri(
            path.join(WEB, 'public', '3d-fallbacks', `${id}-${side}.webp`),
            'image/webp',
          )}"></div>`
        : panel(id, side);
      const paper = id.endsWith('@dark') ? '#0f1012' : '#f8f8f5';
      await page.setContent(`<style>* { margin: 0; }
        .view { position: relative; overflow: hidden; height: 100vh; background: ${paper}; }
        .view img { position: absolute; max-width: none; }
        .lab { display: flex; flex-direction: column; justify-content: center; align-items: center; }
        .lab img { position: static; display: block; }</style>${picture}`);
      await settled(page);
      await page.evaluate(layoutCard);
      const shot = (await page.screenshot({ type: 'png' })).toString('base64');
      const webp = await page.evaluate(async (png) => {
        const image = new Image();
        image.src = `data:image/png;base64,${png}`;
        await image.decode();
        const canvas = Object.assign(document.createElement('canvas'), {
          width: image.width,
          height: image.height,
        });
        canvas.getContext('2d').drawImage(image, 0, 0);
        return canvas.toDataURL('image/webp', 0.82).split(',')[1];
      }, shot);
      writeFileSync(
        path.join(WALL, `${id.replace('@', '-')}-${side}.webp`),
        Buffer.from(webp, 'base64'),
      );
    }
  }
  await page.close();
}

const options = parseArgs(process.argv.slice(2));
const specifier = process.env.PLAYWRIGHT_MODULE;
const playwright = await import(specifier ? pathToFileURL(specifier).href : 'playwright');
const { chromium } = playwright.default ?? playwright;
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
for (const dir of [OUT, WALL, CACHE]) mkdirSync(dir, { recursive: true });

const everyCard = cards();
const list = options.wall
  ? wallPictures()
  : everyCard.filter((card) => !options.only || options.only.has(card.id));
const labs = [...new Set(list.flatMap((card) => card.needs))].filter(
  (id) => labOf(id) && !(options.reuse && existsSync(capturePath(id, 'after', 0))),
);
if (labs.length) {
  if (!existsSync(path.join(DIST, 'index.html'))) throw new Error('Run "pnpm run build" first.');
  const base = builtBase();
  const server = await serveDist(base);
  const { port } = server.address();
  for (const id of labs) {
    process.stdout.write(`capturing ${id}\n`);
    await captureLab(browser, `http://127.0.0.1:${port}${base}`, id);
  }
  server.close();
}

if (options.wall) await hangWall(browser, list);
else await printCards(browser, list);
if (options.sheet) await writeSheet(browser, options.only ? list : everyCard, options.sheet);
await browser.close();
process.stdout.write(
  `${SITE_NAME}: rendered ${list.length} ${options.wall ? 'wall pictures' : 'share cards'}\n`,
);
