#!/usr/bin/env node
/**
 * The front page says that every word is one real mechanism and changes nothing
 * else. This measures it in the running scene:
 *
 *   pnpm dev                                 (in another terminal)
 *   node scripts/measure-home-words.mjs [--url http://localhost:5173/]
 *
 * All of it is about a settled picture: one camera, one pose, one noise pattern. On the
 * page the snail moves its eyes and three words lean the camera in, which is not measured.
 *
 * 1. WHAT A WORD CHANGES. Each word is switched on, and the properties of every surface are
 *    read back as 32-bit floats at the very statement that uses them, so a material whose
 *    compiled shader leaves a property out has none here either. The table shows the largest
 *    change of any pixel. It is made three times, since some lights need more than one word:
 *    on the plain toy, in the night, and with all the other words on. The last column is the
 *    picture on the screen, in steps of 255: every word shows.
 * 2. WHAT IT MUST LEAVE ALONE, where the table would not notice:
 *    - contact shadows: ground with nothing near it keeps all of its light, ground next to the
 *      snail, a leaf or a stone does not, and every material has a spot that is fully open;
 *    - rim light: the street lamp adds the same light by day and by night;
 *    - Kelvin: every lamp keeps its luminance. Light that has gone through a coloured body does
 *      not, and the only reason is the filter: each channel changes exactly as its lamp did;
 *    - the same words give the same picture again, bit for bit.
 * 3. LIGHT THAT IS MOVED AROUND. Bokeh and bloom leave the light of the whole picture as it
 *    was. Bloom is read in linear light right after it is mixed in, before the film curve.
 *
 * Playwright is not a dependency of this repo: see `render-home-stills.mjs`.
 */
import { pathToFileURL } from 'node:url';

const at = process.argv.indexOf('--url');
const url = at < 0 ? 'http://localhost:5173/' : (process.argv[at + 1] ?? '');

/** How far a measurement may be off before it is a fault, and why it may be off at all. */
const TOLERANCE = {
  /** Anything a word may not touch: the same sum with the same numbers. */
  untouched: 1e-6,
  /** Share of the light on open ground. The map of what is hidden is read with a blend of texels. */
  open: 1e-4,
  /** Share of the light that ground touching something loses at least, on average. */
  touching: 0.4,
  /** Share of the rim light: a difference of two sums that also hold a much stronger bulb. */
  rim: 1e-3,
  /** Share of a lamp's luminance: its colour is written down with three digits. */
  kelvin: 1e-3,
  /** Share of the picture's light. The glow is a chain of small blurs cut off at the border. */
  bloom: 1e-3,
  /**
   * Share of the picture's light. The lens holds back single bright pixels so that they do not
   * flicker (`DOF_HALF_FS`), which costs up to 4 %. Without that it is under 1 %: light that
   * crosses the border of the picture, and what the barrel cuts off the discs.
   */
  bokeh: 0.05,
};

const SOLIDS = ['SKIN', 'SHELL', 'BRASS', 'LEAF', 'STONE'];
/**
 * What is read: `glsl` right after the statement `after`, on the materials in `on`, and the
 * words that may change it on the plain toy. `night` and `rest` add the ones that also may in
 * the night, and with all the others on. Relief moves the point the eye's ray lands on, so
 * everything that differs from point to point follows it there.
 */
const COLOUR = String.raw`(?:vec3 c = |c0 = c0 \*)[^;]*;`;
const PROPERTIES = {
  pigment: { glsl: 'alb', on: [...SOLIDS, 'ground', 'pane', 'city'], words: ['POM'] },
  roughness: { glsl: 'vec3(rough)', on: [...SOLIDS, 'ground'], words: ['ROUGH'], rest: ['POM'] },
  reflectance: {
    glsl: 'F',
    on: [...SOLIDS, 'ground', 'pane'],
    words: ['FRESNEL'],
    rest: ['POM', 'ROUGH'],
  },
  slope: { glsl: 'N', on: [...SOLIDS, 'ground', 'pane'], words: ['POM'] },
  openness: { glsl: 'vec3(ao)', on: [...SOLIDS, 'ground'], words: ['CONTACT'], rest: ['POM'] },
  crevices: { glsl: 'vec3(cav)', on: [...SOLIDS, 'ground'], words: ['POM'] },
  light: {
    glsl: 'dif',
    on: [...SOLIDS, 'ground'],
    words: ['LIGHT', 'KELVIN', 'CONTACT', 'POM', 'RIM'],
    night: ['SSS'],
  },
  // it takes a lamp in the shell and a shell that lets it out
  lantern: {
    glsl: 'lantern',
    after: String.raw`vec3 lantern = [^;]*;`,
    on: ['SKIN', 'BRASS', 'LEAF', 'STONE', 'ground'],
    words: [],
    night: ['SSS'],
    rest: ['LIGHT', 'KELVIN', 'POM'],
  },
  through: {
    glsl: 'glow * wS',
    after: String.raw`c \+= glow \* wS;`,
    on: ['SKIN', 'SHELL', 'LEAF'],
    words: ['SSS'],
    rest: ['LIGHT', 'KELVIN', 'POM', 'RIM'],
  },
  bulb: { glsl: 'kl', on: [...SOLIDS, 'ground', 'pane'], words: ['KELVIN'] },
  // the sky, the houses and the window, before any air is in front of them
  far: {
    glsl: { pane: 'c0', city: 'c', sky: 'c' },
    on: ['pane', 'city', 'sky'],
    words: ['LIGHT', 'KELVIN', 'FRESNEL'],
    only: { FRESNEL: ['pane'] },
  },
};
/** Every lamp before its light meets anything, and where the ground is. */
const PROBES = {
  'the bulb': { glsl: 'kl', on: PROPERTIES.bulb.on },
  'the street lamp': { glsl: 'rimLight(P, wK)', on: PROPERTIES.light.on },
  'the studio': {
    glsl: {
      ...Object.fromEntries(PROPERTIES.light.on.map((m) => [m, 'day'])),
      sky: 'skyRad(d, 0., k)',
    },
    on: [...PROPERTIES.light.on, 'sky'],
  },
  'the night sky': {
    glsl: {
      ...Object.fromEntries(PROPERTIES.light.on.map((m) => [m, 'night'])),
      sky: 'skyRad(d, 1., k)',
    },
    on: [...PROPERTIES.light.on, 'sky'],
  },
  place: { glsl: 'P', on: ['ground'] },
};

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
const page = await browser.newPage();
page.setDefaultTimeout(1_800_000);
await page.route('**/home-measure', (route) =>
  route.fulfill({ contentType: 'text/html', body: '<!doctype html>' }),
);
await page.goto(new URL('home-measure', url).href);

const result = await page.evaluate(
  async ({ PROPERTIES, PROBES, COLOUR, SOLIDS }) => {
    const [{ SnailEngine }, { WORD_SLOTS }, Solid, { GROUND_FS }, City, Snail, Street] =
      await Promise.all([
        import('/src/home/scene/engine.ts'),
        import('/src/home/scene/shaders/common.ts'),
        import('/src/home/scene/shaders/snail.ts'),
        import('/src/home/scene/shaders/ground.ts'),
        import('/src/home/scene/shaders/street.ts'),
        import('/src/home/scene/snail.ts'),
        import('/src/home/scene/street.ts'),
      ]);
    const [width, height] = [480, 300];
    const all = [...WORD_SLOTS];
    const reads = Object.entries({ ...PROPERTIES, ...PROBES });

    /** The shaders that draw a surface, and the number each one signs its pixels with. */
    const MATERIALS = [...SOLIDS, 'ground', 'pane', 'city', 'sky'];
    const sources = [
      ...SOLIDS.map((m) => Solid.solidFS(m)),
      GROUND_FS,
      Solid.PANE_FS,
      City.STREET_FS,
      City.SKY_FS,
    ];
    /** The same shader, but it shows the property number `uShow` where it has one. */
    const tapped = (text, material) => {
      const start = text.lastIndexOf('void main() {');
      let body = text.slice(start).replace('void main() {', '$& vec4 shown = vec4(0);');
      reads.forEach(([name, { glsl, after = COLOUR, on }], i) => {
        const place = new RegExp(after);
        const value = typeof glsl === 'string' ? glsl : glsl[material];
        // where the property does not belong but the statement is written, let the compiler decide
        if (!on.includes(material) && after === COLOUR) return;
        if (on.includes(material) && !place.test(body))
          throw new Error(`${material}: nothing to read the ${name} from`);
        body = body.replace(place, `$& if (uShow == ${i}) shown = vec4(${value}, 1);`);
      });
      const end = body.lastIndexOf('o = ');
      const sign = MATERIALS.indexOf(material) + 1;
      return `${text.slice(0, start)}uniform int uShow;\n${body.slice(0, end)}o = vec4(shown.rgb, shown.a > 0. ? ${sign}. : -${sign}.);\n}`;
    };

    const context = () => {
      const canvas = Object.assign(document.createElement('canvas'), { width, height });
      return [
        canvas,
        canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false }),
      ];
    };
    const start = async (canvas) => {
      const engine = await SnailEngine.create(canvas);
      if (!engine) throw new Error('This browser cannot draw the scene');
      engine.life.settle();
      return engine;
    };
    const draw = (engine, words, frames = 1) => {
      all.forEach((word, i) => (engine.words[i] = words.includes(word) ? 1 : 0));
      // the same noise and the same sub-pixel shift every time
      engine.seed = 0;
      for (let i = 1; i <= frames; i++)
        engine.render({ width, height, keep: 1 / i, moving: false, taps: 48, split: 0 });
      engine.present(width, height, 0);
    };
    const read = (gl, buffer) => {
      const data = new Float32Array(width * height * 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
      gl.readPixels(0, 0, width, height, gl.RGBA, gl.FLOAT, data);
      return data;
    };
    const buffers = (engine) => engine.sets.get(`${width}x${height}`);
    const luminance = (d, i) => 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];

    /* ───────── an engine whose surfaces show a property instead of their colour */

    const [canvas, gl] = context();
    gl.getExtension('EXT_float_blend');
    const shaderSource = gl.shaderSource.bind(gl);
    let found = 0;
    gl.shaderSource = (shader, text) => {
      const material = MATERIALS[sources.indexOf(text)];
      if (material) found++;
      shaderSource(shader, material ? tapped(text, material) : text);
    };
    // half floats would round a weak light next to a strong one
    const wide = (format) => (format === gl.RGBA16F ? gl.RGBA32F : format);
    for (const name of ['texStorage2D', 'renderbufferStorageMultisample']) {
      const allocate = gl[name].bind(gl);
      gl[name] = (target, count, format, ...size) => allocate(target, count, wide(format), ...size);
    }
    const shown = await start(canvas);
    if (found !== MATERIALS.length)
      throw new Error(`Expected ${MATERIALS.length} shaders with a surface, found ${found}`);
    // an outline that is a blend of two materials belongs to neither
    shown.smoothEdges = false;
    const { pr } = shown;
    const programs = [
      pr.skin,
      pr.shell,
      pr.brass,
      pr.leaf,
      pr.stone,
      pr.ground,
      pr.pane,
      pr.street,
      pr.sky,
    ];
    const kept = new Map();
    /** One property of every pixel, with these words on. The fourth number is the material. */
    const look = (name, words) => {
      const key = `${name}: ${all.filter((word) => words.includes(word)).join(' ')}`;
      const known = kept.get(key);
      if (known) return known;
      const index = reads.findIndex(([n]) => n === name);
      for (const { program } of programs) {
        gl.useProgram(program);
        gl.uniform1i(gl.getUniformLocation(program, 'uShow'), index);
      }
      draw(shown, words);
      const data = read(gl, buffers(shown).scene.buffer);
      kept.set(key, data);
      return data;
    };
    const materialOf = (data, i) => (data[i + 3] > 0 ? MATERIALS[data[i + 3] - 1] : undefined);

    /** What else is on while a word is tried. */
    const STATES = { plain: [], night: ['LIGHT'], rest: all };
    const table = {};
    const covered = {};
    const strays = new Set();
    for (const [name, { on, only }] of Object.entries(PROPERTIES)) {
      const seen = Object.fromEntries(MATERIALS.map((m) => [m, 0]));
      const whole = look(name, all);
      for (let i = 0; i < whole.length; i += 4) {
        const material = materialOf(whole, i);
        if (material) seen[material]++;
      }
      covered[name] = seen;
      for (const m of MATERIALS)
        if (seen[m] > 0 !== on.includes(m))
          strays.add(`${name} is ${seen[m] ? 'used' : 'not to be seen'} on ${m}`);
      for (const state of Object.keys(STATES))
        (table[state] ??= {})[name] = all.map((word) => {
          const others = STATES[state].filter((w) => w !== word);
          const before = look(name, others);
          const after = look(name, [...others, word]);
          let most = 0;
          for (let i = 0; i < after.length; i += 4) {
            if (after[i + 3] !== before[i + 3]) strays.add(`${word} moves an outline (${name})`);
            const change = Math.max(
              Math.abs(after[i] - before[i]),
              Math.abs(after[i + 1] - before[i + 1]),
              Math.abs(after[i + 2] - before[i + 2]),
            );
            if (!(change > 0)) continue;
            most = Math.max(most, change);
            const material = materialOf(after, i);
            if (change > 1e-6 && only?.[word] && !only[word].includes(material))
              strays.add(`${word} changes the ${name} on ${material}`);
          }
          return most;
        });
      kept.clear();
    }

    /* ───────── contact shadows: where nothing is near, nothing happens */

    const outline = (meshes) => {
      const cells = new Map();
      for (const { pos } of meshes)
        for (let i = 0; i < pos.length; i += 3) {
          const cell = [Math.round(pos[i] / 0.04), Math.round(pos[i + 2] / 0.04)];
          // what floats high above the street does not touch it
          const low = pos[i + 1] < 0.06;
          const key = cell.join();
          cells.set(key, [cell[0] * 0.04, cell[1] * 0.04, low || cells.get(key)?.[2]]);
        }
      return [...cells.values()];
    };
    const things = {
      snail: outline([Snail.buildSnail().body]),
      leaves: outline(Street.buildLeaves()),
      stones: outline(Street.buildStones()),
    };
    const shell = outline([Snail.buildSnail().shell]);
    const nearest = (cells, x, z, low) =>
      cells.reduce(
        (least, [cx, cz, touches]) =>
          low && !touches ? least : Math.min(least, Math.hypot(cx - x, cz - z)),
        Infinity,
      );
    const contact = {};
    for (const [state, words] of Object.entries(STATES)) {
      const others = words.filter((w) => w !== 'CONTACT');
      const place = look('place', others);
      const before = look('light', others);
      const after = look('light', [...others, 'CONTACT']);
      const sums = { open: { pixels: 0, most: 0 } };
      for (const name of Object.keys(things)) sums[name] = { pixels: 0, before: 0, after: 0 };
      for (let i = 0; i < place.length; i += 4) {
        if (materialOf(place, i) !== 'ground') continue;
        const [x, , z] = place.subarray(i, i + 3);
        const [was, is] = [luminance(before, i), luminance(after, i)];
        const far = Math.abs(x) > 9 || Math.abs(z) > 9;
        // the longest ray that looks for something in the way reaches 2.4 units far
        if (far || [...Object.values(things), shell].every((t) => nearest(t, x, z) > 2.5)) {
          sums.open.pixels++;
          sums.open.most = Math.max(sums.open.most, Math.abs(is / was - 1));
        } else
          for (const [name, cells] of Object.entries(things))
            if (nearest(cells, x, z, true) < 0.12) {
              sums[name].pixels++;
              sums[name].before += was;
              sums[name].after += is;
            }
      }
      contact[state] = sums;
    }
    const openest = Object.fromEntries(SOLIDS.map((m) => [m, 0]));
    const openness = look('openness', all);
    for (let i = 0; i < openness.length; i += 4) {
      const material = materialOf(openness, i);
      if (material in openest) openest[material] = Math.max(openest[material], openness[i]);
    }

    /* ───────── rim light: one more lamp, whatever else is on */

    const rim = {};
    for (const name of ['light', 'through'])
      for (const material of PROPERTIES[name].on) {
        const [day, dayRim, night, nightRim] = [[], ['RIM'], ['LIGHT'], ['LIGHT', 'RIM']].map((w) =>
          look(name, ['SSS', ...w]),
        );
        let [most, apart] = [0, 0];
        for (let i = 0; i < day.length; i += 4)
          if (materialOf(day, i) === material)
            for (let k = i; k < i + 3; k++) {
              const [a, b] = [dayRim[k] - day[k], nightRim[k] - night[k]];
              most = Math.max(most, Math.abs(a), Math.abs(b));
              apart = Math.max(apart, Math.abs(a - b));
            }
        rim[`${name} on ${material}`] = { most, apart: most ? apart / most : 1 };
      }

    /* ───────── Kelvin: at the lamp, on a surface, and behind a filter */

    const hue = (name, others, floor = 0) => {
      const [before, after] = [look(name, others), look(name, [...others, 'KELVIN'])];
      const r = { up: 0, down: 0, red: 0, pixels: 0 };
      for (let i = 0; i < after.length; i += 4) {
        const was = luminance(before, i);
        if (!materialOf(after, i) || was <= floor) continue;
        const change = luminance(after, i) / was - 1;
        r.pixels++;
        r.up = Math.max(r.up, change);
        r.down = Math.min(r.down, change);
        r.red = Math.max(r.red, Math.abs(after[i] / before[i] - 1));
      }
      return r;
    };
    const kelvin = { lamp: {}, surface: {}, filtered: {} };
    for (const name of ['the bulb', 'the street lamp', 'the studio', 'the night sky'])
      kelvin.lamp[name] = hue(name, [], 1e-6);
    const { lights } = Street.buildStreet();
    const city = { up: 0, down: 0, red: 0, pixels: lights.length / 10 };
    for (let i = 0; i < lights.length; i += 10) {
      const change = luminance(lights, i + 7) - 1;
      city.up = Math.max(city.up, change);
      city.down = Math.min(city.down, change);
      city.red = Math.max(city.red, Math.abs(lights[i + 7] - 1));
    }
    kelvin.lamp['every light in the street'] = city;
    for (const others of [[], ['LIGHT'], ['LIGHT', 'RIM'], ['LIGHT', 'RIM', 'CONTACT', 'POM']])
      kelvin.surface[others.join(' + ') || 'plain'] = hue('light', others, 1e-3);
    const lamp = look('the bulb', ['KELVIN']);
    const bulb = lamp
      .subarray(lamp.findIndex((_, i) => i % 4 === 0 && lamp[i + 3] === 6))
      .slice(0, 3);
    for (const name of ['lantern', 'through']) {
      const others = ['LIGHT', 'SSS'];
      const [before, after] = [look(name, others), look(name, [...others, 'KELVIN'])];
      let apart = 0;
      for (let i = 0; i < after.length; i += 4)
        for (let k = 0; k < 3; k++)
          if (before[i + k] > 1e-4)
            apart = Math.max(apart, Math.abs(after[i + k] / (before[i + k] * bulb[k]) - 1));
      kelvin.filtered[name] = { ...hue(name, others, 1e-3), apart };
    }
    kelvin.filtered['light on a surface'] = hue('light', ['LIGHT', 'SSS'], 1e-2);
    const error = gl.getError();
    if (error) throw new Error(`WebGL error ${error}`);
    kept.clear();
    shown.dispose();

    /* ───────── the picture itself, from the shaders and buffers the page uses */

    const [screen, sgl] = context();
    const engine = await start(screen);
    const print = (words) => {
      draw(engine, words);
      const data = new Uint8Array(width * height * 4);
      sgl.readPixels(0, 0, width, height, sgl.RGBA, sgl.UNSIGNED_BYTE, data);
      return data;
    };
    const apart = (a, b) => a.reduce((most, value, i) => Math.max(most, Math.abs(value - b[i])), 0);
    const once = print(all);
    for (const state of Object.keys(STATES))
      table[state].picture = all.map((word) => {
        const others = STATES[state].filter((w) => w !== word);
        return apart(print(others), print([...others, word]));
      });
    const again = apart(once, print(all));
    engine.dispose();

    /* ───────── bokeh and bloom, in linear light */

    const [paper, pgl] = context();
    const source = pgl.shaderSource.bind(pgl);
    let mixes = 0;
    pgl.shaderSource = (shader, text) =>
      source(
        shader,
        text.replace(/if \(wd\(W_BLOOM\)[^;]*;/, (line) => {
          mixes++;
          return `${line} if (uOut.x > 0.) { o = vec4(c, 1); return; }`;
        }),
      );
    const linear = await start(paper);
    if (mixes !== 1) throw new Error('The place where bloom is mixed in has moved');
    // the last pass writes floats here instead of bytes to the canvas
    const texture = pgl.createTexture();
    pgl.bindTexture(pgl.TEXTURE_2D, texture);
    pgl.texStorage2D(pgl.TEXTURE_2D, 1, pgl.RGBA32F, width, height);
    const target = pgl.createFramebuffer();
    pgl.bindFramebuffer(pgl.FRAMEBUFFER, target);
    pgl.framebufferTexture2D(pgl.FRAMEBUFFER, pgl.COLOR_ATTACHMENT0, pgl.TEXTURE_2D, texture, 0);
    const bind = pgl.bindFramebuffer.bind(pgl);
    pgl.bindFramebuffer = (point, buffer) => bind(point, buffer ?? target);
    const light = (words) => {
      draw(linear, words, 8);
      const data = read(pgl, target);
      const sums = [0, 0, 0];
      for (let i = 0; i < data.length; i++) if (i % 4 < 3) sums[i % 4] += data[i];
      return { data, sums };
    };
    const moved = {};
    for (const [state, words] of [
      ['plain', []],
      ['finished', all],
    ])
      for (const word of ['BOKEH', 'BLOOM']) {
        const others = words.filter((w) => w !== word);
        const [before, after] = [light(others), light([...others, word])];
        const share = after.sums.map((sum, k) => sum / before.sums[k] - 1);
        let [most, up, down] = [0, 0, 0];
        for (let i = 0; i < after.data.length; i += 4) {
          const change = luminance(after.data, i) - luminance(before.data, i);
          most = Math.max(most, Math.abs(change));
          if (change > 0) up++;
          else if (change < 0) down++;
        }
        (moved[state] ??= {})[word] = { share, most, up, down };
      }
    linear.dispose();
    return {
      slots: all,
      table,
      covered,
      strays: [...strays],
      contact,
      openest,
      rim,
      kelvin,
      again,
      moved,
    };
  },
  { PROPERTIES, PROBES, COLOUR, SOLIDS },
);
await browser.close();

/* ───────── what came out */

const faults = [...result.strays];
const hold = (good, fault) => {
  if (!good) faults.push(fault);
};
const row = (cells) => cells.map((c) => String(c).padStart(12)).join('');
const percent = (x) => `${(x * 100).toFixed(3)} %`;
const names = [...Object.keys(PROPERTIES), 'picture'];

console.log('Pixels each property is read from, where the production shader uses it');
const materials = Object.keys(result.covered.pigment);
console.log(row(['', ...materials]));
for (const [name, seen] of Object.entries(result.covered))
  console.log(row([name, ...materials.map((m) => seen[m] || '-')]));
console.log('');

const TITLES = { plain: 'on the plain toy', night: 'in the night', rest: 'with all the others on' };
for (const [state, title] of Object.entries(TITLES)) {
  console.log(`Largest change of any pixel when one word is switched on ${title}`);
  console.log(row(['', ...names]));
  result.slots.forEach((word, i) => {
    const cells = names.map((name) => {
      const change = result.table[state][name][i];
      const { words = [], night = [], rest = [] } = PROPERTIES[name] ?? {};
      const may = [
        ...words,
        ...(state === 'plain' ? [] : night),
        ...(state === 'rest' ? rest : []),
      ];
      const does = change > TOLERANCE.untouched;
      hold(
        does === (name === 'picture' || may.includes(word)),
        `${word} ${does ? 'changes' : 'does not change'} the ${name} ${title}`,
      );
      return does ? change.toFixed(name === 'picture' ? 0 : 3) : '0';
    });
    console.log(row([word, ...cells]));
  });
  console.log('');
}

console.log(
  `Contact shadows: change of the light on the ground (open: at most ${percent(TOLERANCE.open)}; touching something by day or night: at least -${percent(TOLERANCE.touching)})`,
);
for (const [state, { open, ...near }] of Object.entries(result.contact)) {
  const cells = Object.entries(near).map(([name, { pixels, before, after }]) => {
    hold(pixels > 20, `Too little ground next to the ${name} to measure`);
    const change = after / before - 1;
    // with all the words on, lamps with shadows of their own light the same ground
    if (state !== 'rest')
      hold(
        change < -TOLERANCE.touching,
        `CONTACT hardly shows next to the ${name} ${TITLES[state]}`,
      );
    return `${name} ${percent(change)}`;
  });
  console.log(
    `  ${state.padEnd(6)} open ${percent(open.most)} (${open.pixels} px), ${cells.join(', ')}`,
  );
  hold(open.pixels > 5000, 'Too little open ground to measure');
  hold(open.most < TOLERANCE.open, `CONTACT darkens ground with nothing near it ${TITLES[state]}`);
}
console.log(
  `  most open spot: ${Object.entries(result.openest)
    .map(([m, open]) => `${m} ${open.toFixed(3)}`)
    .join(', ')}`,
);
for (const [m, open] of Object.entries(result.openest))
  hold(open > 0.99, `CONTACT hides light from all of ${m}, even where nothing is near`);

console.log(
  `\nRim light: what it adds with and without LIGHT (the same within ${percent(TOLERANCE.rim)})`,
);
for (const [name, { most, apart }] of Object.entries(result.rim)) {
  console.log(`  ${name.padEnd(20)} at most ${most.toFixed(3)}, apart by ${percent(apart)}`);
  hold(most > 0, `RIM adds nothing: ${name}`);
  hold(apart < TOLERANCE.rim, `LIGHT switches a part of the rim light: ${name}`);
}

const range = ({ down, up, red }) =>
  `luminance ${percent(down)} to +${percent(up)}, red up to ${percent(red)}`;
console.log(`\nKelvin: change of a lamp's own light (within ${percent(TOLERANCE.kelvin)})`);
for (const [group, title] of [
  ['lamp', ''],
  ['surface', '  on a surface, with nothing coloured in between'],
]) {
  if (title) console.log(title);
  for (const [name, r] of Object.entries(result.kelvin[group])) {
    console.log(`  ${name.padEnd(28)} ${range(r)}`);
    hold(r.pixels > 0 && r.red > 0.05, `KELVIN does not colour ${name}`);
    hold(Math.max(r.up, -r.down) < TOLERANCE.kelvin, `KELVIN changes the luminance of ${name}`);
  }
}
console.log('  behind a coloured filter, where luminance does change');
for (const [name, r] of Object.entries(result.kelvin.filtered)) {
  const channels = r.apart === undefined ? '' : `, channels off the lamp by ${percent(r.apart)}`;
  console.log(`  ${name.padEnd(28)} ${range(r)}${channels}`);
  if (r.apart !== undefined)
    hold(r.apart < TOLERANCE.kelvin, `KELVIN changes the filter itself (${name})`);
}

console.log(`\nThe same words again: ${result.again} steps of 255 apart`);
hold(result.again === 0, 'The same words do not give the same picture');

console.log(
  `\nLight of the whole picture (bokeh within ${percent(TOLERANCE.bokeh)}, bloom within ${percent(TOLERANCE.bloom)}, in every channel)`,
);
for (const [state, words] of Object.entries(result.moved))
  for (const [word, { share, most, up, down }] of Object.entries(words)) {
    console.log(
      `  ${state.padEnd(9)} ${word.padEnd(6)} red ${percent(share[0])}, green ${percent(share[1])}, blue ${percent(share[2])}; a pixel by up to ${most.toFixed(3)}, ${up} up, ${down} down`,
    );
    const worst = Math.max(...share.map(Math.abs));
    hold(worst < TOLERANCE[word.toLowerCase()], `${word} does not keep the light (${state})`);
    hold(up > 0 && down > 0, `${word} moves no light (${state})`);
  }

for (const fault of faults) console.error(`FAULT: ${fault}`);
console.log(faults.length ? `\n${faults.length} faults` : '\nNo faults');
process.exitCode = faults.length ? 1 : 0;
