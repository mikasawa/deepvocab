/**
 * Safari 15.4, Firefox 100 and Chrome 100 are the oldest browsers the site is
 * meant to work in. A missing method or an unknown regular expression there does
 * not degrade: the page stays blank. The compiler cannot catch it, because the
 * Node types bring the newest built-ins along.
 */
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vite-plus/test';
import { roundRectPath } from '@/lib/round-rect';
import { splitWords } from '@/lib/text';

const WEB = path.resolve(import.meta.dirname, '..');
const CORE = path.resolve(WEB, '../../../packages/core/src');

const SHIPPED = ['components', 'eye', 'lib', 'styles'];

/** Everything the atlas and the eye test ship. */
function sources(pattern: RegExp, dirs = SHIPPED): { file: string; text: string }[] {
  const roots = dirs.map((dir) => path.join(WEB, dir));
  return [...roots, path.join(CORE, 'lib'), path.join(CORE, 'data')].flatMap((root) =>
    readdirSync(root, { recursive: true, encoding: 'utf8' })
      .filter((file) => pattern.test(file))
      .map((file) => ({ file, text: readFileSync(path.join(root, file), 'utf8') })),
  );
}

const TOO_NEW =
  /\.(?:toSorted|toReversed|toSpliced|findLast|findLastIndex|isWellFormed|toWellFormed)\(|\(\?<[=!]|\b(?:Object|Map)\.groupBy\(|\bPromise\.(?:withResolvers|try)\(|\bArray\.fromAsync\(|\bAbortSignal\.(?:any|timeout)\(|\bURL\.(?:canParse|parse)\(|\.filter = '/;

describe('old browsers', () => {
  it('get no built-in or regular expression they do not know', () => {
    const scripts = sources(/\.tsx?$/, [...SHIPPED, 'home']);
    expect(scripts.length).toBeGreaterThan(100);
    for (const { file, text } of scripts) {
      const code = text.replace(/^\s*(?:\/\/|\*|\/\*).*$/gm, '');
      expect(TOO_NEW.exec(code)?.[0], file).toBeUndefined();
    }
  });

  it('get no shader that picks a face with a condition between signs', () => {
    // It took the graphics process of Chrome down on Windows: see studio-3d-types.ts.
    for (const { file, text } of sources(/\.ts$/, [...SHIPPED, 'home'])) {
      const code = text.replace(/\/\/.*$|^\s*(?:\*|\/\*).*$/gm, '');
      expect(/\?[^;?]*\bvec3\([^;]*\bsign\([^;]*;/.exec(code)?.[0], file).toBeUndefined();
    }
  });

  it('get pictures that the shader compiler of Windows can finish', () => {
    // It pastes a distance field into every place that calls it, and into every step of a loop
    // whose length it knows: see glsl-kit.ts. One picture took it longer than two minutes.
    for (const { file, text } of sources(/-scene\.ts$/, SHIPPED)) {
      const calls = text.match(/\bfield\(/g)?.length ?? 0;
      expect(calls, file).toBeLessThanOrEqual(6);
      for (const [loop, start] of text.matchAll(
        /for\(int \w+=([^;]+);[^\n]*\{[^\n]*(?:\n[^\n]*)?/g,
      ))
        if (/\bfield\(/.test(loop)) expect(start, `${file}: ${loop}`).toBe('ZERO');
    }
  });

  it('get a fallback for every new unit or function that sits next to a var()', () => {
    // Such a declaration parses everywhere and fails only when it is computed, so an earlier
    // line does not save it. Inside @supports the browser has said that it knows the unit.
    for (const { file, text } of sources(/\.css$/, [...SHIPPED, 'home'])) {
      let depth = 0;
      let guard: number | undefined;
      for (const line of text.split('\n')) {
        if (/@supports/.test(line)) guard ??= depth;
        const voided =
          /var\(/.test(line) && /\d(?:[sdl]v[hw]|cq(?:[whib]|min|max))\b|color-mix\(/.test(line);
        // An inherited text colour is a fine fallback; a missing size or background is not.
        if (voided && guard === undefined && !/^\s*color:/.test(line)) {
          expect.unreachable(`${file}: ${line.trim()}`);
        }
        // Chrome before 104 knows these only as functions of `transform`.
        expect(line, file).not.toMatch(/^\s*(?:translate|rotate|scale):/);
        // The minifier keeps `100vh; 100svh`, but folds a longer value into its last version.
        const folded = /\d[sdl]v[hw]\b/.test(line) && !/:\s*\d+[sdl]v[hw];/.test(line);
        if (folded && guard === undefined) expect.unreachable(`${file}: ${line.trim()}`);
        depth += (line.match(/\{/g)?.length ?? 0) - (line.match(/\}/g)?.length ?? 0);
        if (guard !== undefined && depth <= guard && line.includes('}')) guard = undefined;
      }
    }
  });
});

describe('shaders', () => {
  const shaders = sources(/\.ts$/).filter(({ text }) => /smoothstep\(|sampler2D/.test(text));
  /** The arguments of every smoothstep call, nested calls included. */
  const calls = (text: string) =>
    [...text.matchAll(/smoothstep\(/g)].map((match) => {
      const args = [''];
      let depth = 0;
      for (let i = match.index + match[0].length; i < text.length; i++) {
        const c = text[i] ?? '';
        if (c === ')' && depth === 0) break;
        if ('([{'.includes(c)) depth++;
        if (')]}'.includes(c)) depth--;
        if (c === ',' && depth === 0) args.push('');
        else args[args.length - 1] += c;
      }
      return args.map((arg) => arg.trim());
    });

  it('keep smoothstep edges ascending: GLSL leaves the reverse undefined', () => {
    let seen = 0;
    for (const { file, text } of shaders) {
      for (const [low = '', high = '', x = ''] of calls(text)) {
        seen++;
        const where = `${file}: smoothstep(${low},${high},${x})`;
        const [from, to] = [Number(low), Number(high)];
        if (!Number.isNaN(from) && !Number.isNaN(to)) expect(from, where).toBeLessThan(to);
        // `edge + w, edge - w` runs backwards for every positive width.
        const plus = /^(.*)\+([\w.]+)$/.exec(low.replace(/\s/g, ''));
        if (plus) expect(high.replace(/\s/g, ''), where).not.toBe(`${plus[1]}-${plus[2]}`);
      }
    }
    expect(seen).toBeGreaterThan(200);
  });

  it('ask for highp samplers, which default to lowp', () => {
    for (const { file, text } of shaders) {
      if (/uniform sampler2D/.test(text)) expect(text, file).toContain('precision highp sampler2D');
    }
  });
});

describe('stand-ins', () => {
  it('splitWords keeps each space on the word before it', () => {
    for (const text of ['one', 'one two', 'one  two three ', ' lead', '', 'über das Meer']) {
      expect(splitWords(text)).toEqual(text.split(/(?<= )/));
      expect(splitWords(text).join('')).toBe(text);
    }
  });

  it('roundRect follows the CSS rules for corners', () => {
    const steps: (string | number)[][] = [];
    const log =
      (name: string) =>
      (...args: number[]) => {
        steps.push([name, ...args]);
      };
    const pen = {
      moveTo: log('move'),
      lineTo: log('line'),
      arcTo: log('arc'),
      closePath: log('close'),
    };
    roundRectPath(pen, 10, 20, 100, 40, [8, 8, 0, 0]);
    expect(steps[0]).toEqual(['move', 18, 20]);
    // Drawn from the top right corner on, so the top left one comes last.
    expect(steps.filter(([name]) => name === 'arc').map((step) => step[5])).toEqual([8, 0, 0, 8]);
    steps.length = 0;
    // A radius larger than the box becomes a pill.
    roundRectPath(pen, 0, 0, 100, 40, 999);
    for (const step of steps.filter(([name]) => name === 'arc')) expect(step[5]).toBeCloseTo(20);
  });
});
