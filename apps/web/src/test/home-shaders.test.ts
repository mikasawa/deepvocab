import { describe, expect, it } from 'vite-plus/test';
import { kelvin } from '@/home/scene/maths';
import * as Bake from '@/home/scene/shaders/bake';
import * as Common from '@/home/scene/shaders/common';
import { GROUND_FS, GROUND_VS } from '@/home/scene/shaders/ground';
import * as Lens from '@/home/scene/shaders/lens';
import {
  PANE_FS,
  SHADOW_FS,
  SHADOW_VS,
  solidFS,
  solidVS,
  type Material,
} from '@/home/scene/shaders/snail';
import * as Street from '@/home/scene/shaders/street';

const MATERIALS: readonly Material[] = ['SKIN', 'SHELL', 'BRASS', 'LEAF', 'STONE'];
const shaders = new Map<string, string>([
  ...Object.entries({
    ...Bake,
    ...Lens,
    ...Street,
    FULLSCREEN_VS: Common.FULLSCREEN_VS,
    GROUND_VS,
    GROUND_FS,
    PANE_FS,
    SHADOW_VS,
    SHADOW_FS,
  }).filter((entry): entry is [string, string] => typeof entry[1] === 'string'),
  ...MATERIALS.flatMap((m): [string, string][] => [
    [`${m}_VS`, solidVS(m)],
    [`${m}_FS`, solidFS(m)],
  ]),
]);
const code = (text: string) => text.replaceAll(/\/\/.*$/gm, '').replaceAll(/\/\*[\s\S]*?\*\//g, '');

/** The arguments of every call of a function, as text. */
function calls(text: string, name: string): string[][] {
  const found: string[][] = [];
  for (const { index } of text.matchAll(new RegExp(`\\b${name}\\(`, 'g'))) {
    const parts = [''];
    let depth = 1;
    for (let i = index + name.length + 1; depth > 0; i++) {
      const c = text[i];
      if (c === undefined) throw new Error(`${name}: no closing bracket`);
      if (c === '(') depth++;
      if (c === ')') depth--;
      if (c === ',' && depth === 1) parts.push('');
      else if (depth > 0) parts[parts.length - 1] += c;
    }
    found.push(parts.map((part) => part.trim()));
  }
  return found;
}
/** The same text without any call of a function. */
function without(text: string, name: string): string {
  let rest = text;
  for (let at = rest.search(new RegExp(`\\b${name}\\(`)); at >= 0;) {
    let end = at + name.length + 1;
    for (let depth = 1; depth > 0; end++)
      depth += rest[end] === '(' ? 1 : rest[end] === ')' ? -1 : 0;
    rest = rest.slice(0, at) + rest.slice(end);
    at = rest.search(new RegExp(`\\b${name}\\(`));
  }
  return rest;
}
const statements = (text: string) =>
  code(text)
    .replaceAll(/^\s*#.*$/gm, '')
    .split(/[;{}]/)
    .map((line) => line.trim())
    .filter(Boolean);

const luminance = ([r = 0, g = 0, b = 0]: readonly number[]) =>
  0.2126 * r + 0.7152 * g + 0.0722 * b;

describe('the shaders of the front page', () => {
  it('never ask smoothstep for a descending edge, which GLSL leaves undefined', () => {
    // what the edges depend on, at values these take
    const known: Readonly<Record<string, number>> = {
      'aa.x': 0.1,
      'aa.y': 0.1,
      aa: 0.7,
      s: 0.1,
      r: 1,
      rough: 0.4,
      len: 1,
      e: 0.08,
      size: 1,
    };
    const value = (text: string): number =>
      text
        .replaceAll(/\s/g, '')
        .split(/(?=[+-])/)
        .reduce((sum, term) => {
          const sign = term.startsWith('-') ? -1 : 1;
          const factors = term.replace(/^[+-]/, '').split('*');
          return sum + sign * factors.reduce((product, f) => product * (known[f] ?? Number(f)), 1);
        }, 0);
    let seen = 0;
    for (const [name, text] of shaders)
      for (const edge of ['smoothstep', 'fall'])
        for (const [low = '', high = '', ...rest] of calls(code(text), edge)) {
          // the declaration of `fall` itself
          if (low === 'float lo' || low === 'lo') continue;
          expect(rest, name).toHaveLength(1);
          expect(value(high), `${name}: ${edge}(${low}, ${high}`).toBeGreaterThan(value(low));
          seen++;
        }
    expect(seen).toBeGreaterThan(100);
  });

  it('read every texture at full precision', () => {
    for (const [name, text] of shaders) {
      const first = text.indexOf('uniform sampler2D');
      if (first < 0) continue;
      const declared = text.indexOf('precision highp sampler2D;');
      expect(declared, name).toBeGreaterThan(0);
      expect(declared, name).toBeLessThan(first);
    }
  });
});

describe('one word, one mechanism', () => {
  const surfaces = [...shaders].filter(([name]) => /^(?:GROUND|PANE|[A-Z]+)_FS$/.test(name));
  const each = (test: (line: string, name: string) => void) => {
    for (const [name, text] of surfaces) for (const line of statements(text)) test(line, name);
  };
  const DECLARED = /^(?:float|vec3 kl|vec3 alb).*\barrive\(/;
  const anyWord = /\bw[A-Z]\b|\bwd\(|\barrive\(|\bfront\(/;

  it('leaves pigment and F0 to the material, whatever is said', () => {
    let seen = 0;
    each((line, name) => {
      if (!/\b(?:alb|f0|stone|skin|horn|lf)\s*[*+-]?=[^=]/.test(line)) return;
      seen++;
      expect(line, name).not.toMatch(anyWord);
    });
    expect(seen).toBeGreaterThan(20);
  });

  it('lets Fresnel decide how much is reflected, and nothing else', () => {
    each((line, name) => {
      if (DECLARED.test(line) || !/\bwF\b/.test(line)) return;
      expect(without(line, 'fres'), name).not.toMatch(/\bwF\b/);
    });
  });

  it('lets roughness be a number that starts at plain plastic', () => {
    each((line, name) => {
      if (DECLARED.test(line) || !/\bwR\b/.test(line)) return;
      expect(line, name).toMatch(/^(?:float )?rough = mix\(PLASTIC, .*, wR\)$/);
    });
  });

  it('lets contact shadows hide surrounding light, and nothing else', () => {
    each((line, name) => {
      if (DECLARED.test(line) || !/\bwC\b/.test(line)) return;
      expect(line, name).toMatch(
        /^(?:(?:float )?ao = mix\(1\., .*, wC\)|vec3 day = .*mix\(1\., aoT\.b.*, wC\).*)$/,
      );
    });
    // `ao` carries the word further: to the sky, the studio and the bounce, never to a lamp
    let lamps = 0;
    each((line, name) => {
      if (!/\b(?:lantern|winE|ks|lamp|LAMP_I)\b/.test(line) || name === 'PANE_FS') return;
      lamps++;
      expect(line, name).not.toMatch(/\b(?:ao|wC|day|night)\b/);
    });
    expect(lamps).toBeGreaterThan(20);
  });

  it('lets relief move the ray, the slope and what a crevice sees', () => {
    each((line, name) => {
      if (DECLARED.test(line) || !/\bwP\b/.test(line)) return;
      expect(line, name).toMatch(/^(?:if \(wP|(?:float |vec3 )?(?:N|amp|cav|q|fineAmt)\b)/);
    });
  });

  it('keeps the lens, the glow and the film out of the scene', () => {
    for (const [name, text] of shaders) {
      expect(code(text), name).not.toMatch(/\bwd\(W_BOKEH\)/);
      if (name !== 'FINAL_FS') expect(code(text), name).not.toMatch(/\bwd\(W_(?:BLOOM|TONE)\)/);
    }
    // the glow replaces a share of the picture and is never added to it
    expect(
      statements(Lens.FINAL_FS).filter((line) => /W_BLOOM/.test(line) && !/define/.test(line)),
    ).toEqual([
      expect.stringMatching(/^if \(wd\(W_BLOOM\) > 0\.\) c = mix\(c, textureLod\(uBloom, .*\)$/),
    ]);
  });
});

describe('light is moved around, not made', () => {
  it('blurs the glow with weights that add up to one', () => {
    for (const kernel of [Lens.DOWN_FS, Lens.UP_FS]) {
      const body = code(kernel).slice(code(kernel).indexOf('void main'));
      const sum = [...body.matchAll(/c \+?= ([^;]*S\([^;]*)\* (\.\d+);/g)]
        .map(([, taps = '', weight]) => (taps.match(/\bS\(/g)?.length ?? 0) * Number(weight))
        .reduce((a, b) => a + b, 0);
      expect(sum).toBeCloseTo(1, 10);
    }
    // what our own entry for the word recommends
    expect(Lens.BLOOM_SHARE).toBeGreaterThanOrEqual(0.03);
    expect(Lens.BLOOM_SHARE).toBeLessThanOrEqual(0.06);
  });

  it('gives every colour of light the same luminance', () => {
    for (const name of ['COOL', 'WARM']) {
      const [, numbers = ''] =
        new RegExp(`#define ${name} vec3\\(([^)]*)\\)`).exec(Common.LIGHT) ?? [];
      expect(luminance(numbers.split(',').map(Number)), name).toBeCloseTo(1, 2);
    }
    for (const temperature of [2150, 2600, 6800, 8200])
      expect(luminance(kelvin(temperature)), `${temperature} K`).toBeCloseTo(1, 1);
  });

  it('keeps middle grey where it was when the film curve comes on', () => {
    // `curve` and `agx` of FINAL_FS for a neutral colour
    const curve = (light: number) => {
      const v = (Math.min(Math.max(Math.log2(light), -12.47393), 4.026069) + 12.47393) / 16.5;
      return (
        15.5 * v ** 6 -
        40.14 * v ** 5 +
        31.96 * v ** 4 -
        6.868 * v ** 3 +
        0.4298 * v ** 2 +
        0.1191 * v -
        0.00232
      );
    };
    const screen = (light: number) => 1.055 * light ** (1 / 2.4) - 0.055;
    const print = (light: number) => {
      const t = curve(light * Lens.FILM.middle) ** Lens.FILM.contrast;
      return t * 0.35 + screen(t ** 2.2) * 0.65;
    };
    expect(print(0.18)).toBeCloseTo(screen(0.18), 2);
    // darks go down, and what a plain screen burns out still has steps in it
    expect(print(0.02)).toBeLessThan(screen(0.02));
    expect(print(2)).toBeLessThan(0.97);
    expect(print(4)).toBeGreaterThan(print(2) + 0.01);
  });
});
