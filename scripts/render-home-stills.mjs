#!/usr/bin/env node
/**
 * Renders the stored pictures of the front page with its own live renderer:
 *
 *   apps/web/public/home/00.webp … 12.webp   a plastic toy, then one more word each
 *   apps/web/public/home/12-sm.webp          832×512 mobile hero variant
 *   apps/web/public/og-card.jpg              the 1200×630 link preview
 *
 *   pnpm dev                                 (in another terminal)
 *   node scripts/render-home-stills.mjs [--url http://localhost:5173/] [--only stills|card] [--frames 16]
 *
 * The files are committed, so builds never need a browser. Run this again when
 * the scene, the order of the words or `STILL_FRAME` changes. Playwright is not a
 * dependency of this repo: install it anywhere and point `PLAYWRIGHT_MODULE` at
 * it, e.g. `/tmp/tools/node_modules/playwright/index.mjs`.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT } from './core-loader.ts';

const PUBLIC = path.join(ROOT, 'apps', 'web', 'public');
const FONT = path.join(ROOT, 'apps/web/src/styles/fonts/manrope-latin-wght.woff2');

function option(name, fallback) {
  const at = process.argv.indexOf(`--${name}`);
  return at < 0 ? fallback : (process.argv[at + 1] ?? fallback);
}
const url = option('url', 'http://localhost:5173/');
const only = option('only', '');
const samples = Number(option('frames', '16'));

const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright'
);
const browser = await chromium.launch({
  args: [
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist',
  ],
});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
page.setDefaultTimeout(1_800_000);

// an empty page on the same origin, so that the dev server hands out the modules
await page.route('**/home-stills', (route) =>
  route.fulfill({ contentType: 'text/html', body: '<!doctype html><canvas id="view"></canvas>' }),
);
await page.goto(new URL('home-stills', url).href);
await page.evaluate(async () => {
  const [{ SnailEngine }, { STILL_FRAME }] = await Promise.all([
    import('/src/home/scene/engine.ts'),
    import('/src/home/scene/camera.ts'),
  ]);
  const canvas = document.querySelector('canvas');
  const engine = await SnailEngine.create(canvas);
  if (!engine) throw new Error('This browser cannot draw the scene');
  engine.life.settle();
  window.draw = ({
    width,
    height,
    words,
    frame = STILL_FRAME,
    split = 0,
    frames,
    type,
    quality,
  }) => {
    canvas.width = width;
    canvas.height = height;
    engine.words.forEach((_, i) => (engine.words[i] = i < words ? 1 : 0));
    for (let i = 1; i <= frames; i++)
      engine.render({ width, height, keep: 1 / i, moving: false, taps: 24, split, frame });
    engine.present(width, height, split, frame);
    return canvas.toDataURL(type, quality);
  };
});
const bytes = (data) => Buffer.from(data.slice(data.indexOf(',') + 1), 'base64');

if (only !== 'card') {
  mkdirSync(path.join(PUBLIC, 'home'), { recursive: true });
  for (let words = 0; words <= 12; words++) {
    const data = await page.evaluate((job) => window.draw(job), {
      width: 1664,
      height: 1024,
      words,
      frames: samples,
      type: 'image/webp',
      quality: 0.82,
    });
    const file = path.join(PUBLIC, 'home', `${String(words).padStart(2, '0')}.webp`);
    writeFileSync(file, bytes(data));
    process.stderr.write(`${file} ${Math.round(bytes(data).length / 1024)} kB\n`);
    if (words === 12) {
      const small = await page.evaluate((job) => window.draw(job), {
        width: 832,
        height: 512,
        words,
        frames: samples,
        type: 'image/webp',
        quality: 0.8,
      });
      const smFile = path.join(PUBLIC, 'home', '12-sm.webp');
      writeFileSync(smFile, bytes(small));
      process.stderr.write(`${smFile} ${Math.round(bytes(small).length / 1024)} kB\n`);
    }
  }
}

if (only !== 'stills') {
  // The seam runs through the middle of the shell. Text sits in the empty sky on each side.
  const split = 0.5;
  const picture = await page.evaluate((job) => window.draw(job), {
    width: 1200,
    height: 630,
    words: 12,
    frame: { cx: -0.05, cy: 0.04, halfW: 0.3619, halfH: 0.19 },
    split,
    frames: samples + 8,
    type: 'image/png',
  });
  const font = readFileSync(FONT).toString('base64');
  await page.setContent(`<!doctype html><style>
    @font-face { font-family: Manrope; src: url(data:font/woff2;base64,${font}); font-weight: 200 800; }
    * { box-sizing: border-box; margin: 0; }
    body { width: 1200px; height: 630px; overflow: hidden; position: relative;
      background: linear-gradient(#b9b9b9 60px, #b9b9b900 270px) 0 0 / ${split * 1200}px 100% no-repeat, url(${picture});
      font: 700 50px/1.14 Manrope; letter-spacing: -0.028em; -webkit-font-smoothing: antialiased; }
    p { position: absolute; top: 30px; width: 520px; }
    p:first-of-type { left: 40px; color: #0d0e10; }
    p:last-of-type { left: ${split * 1200 + 40}px; color: #fff; }
    i { position: absolute; inset: 0 auto 0 ${split * 1200 - 2}px; width: 4px; background: #fff; }
  </style><p>a snail on a wet street</p><p>+ rim light, bokeh, Fresnel reflections</p><i></i>`);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const file = path.join(PUBLIC, 'og-card.jpg');
  await page.screenshot({ path: file, type: 'jpeg', quality: 84 });
  process.stderr.write(`${file}\n`);
}
await browser.close();
