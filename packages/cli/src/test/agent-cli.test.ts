/// <reference types="node" />
/**
 * End-to-end tests for the "Use with your agent" stack: the static asset
 * generator, the zero-dependency CLI, and its stdio MCP server. Everything runs
 * as real `node` child processes against a freshly generated `vocab.json`.
 */
import { execFile, execFileSync } from 'node:child_process';
import { once } from 'node:events';
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import { afterAll, beforeAll, describe, expect, it } from 'vite-plus/test';
import { ALL_TERMS, DOMAINS, TERM_BY_ID } from '@deepvocab/core/data/domains';
import { FAULTS } from '@deepvocab/core/data/faults';
import { GUIDED_PATHS } from '@deepvocab/core/data/paths';
import { SPECIMEN_CATALOG } from '@deepvocab/core/data/specimens';
import { DEFAULT_PUBLIC_URL } from '@deepvocab/core/lib/shared';
import { loadLocalePack } from '@deepvocab/core/i18n/loader';
import { localePack as RU } from '@deepvocab/core/i18n/locales/ru';
import { tPath, tTerm } from '@deepvocab/core/i18n/types';
import {
  LAB_SPECIMEN_IDS,
  LOCALES,
  SPECIMEN_IDS,
  STUDIO3D_SPECIMEN_IDS,
} from '@deepvocab/core/types';
import cliPkg from '../../package.json' with { type: 'json' };
import type { HitListResult, PathDetailResult } from '../types';

const ROOT = path.resolve(import.meta.dirname, '../../../..');
const GENERATOR = path.join(ROOT, 'scripts/generate-agent-assets.ts');
const CLI = path.join(ROOT, 'packages/cli/dist/deepvocab.mjs');
const STANDALONE_CLI = path.join(ROOT, 'apps/web/public/agents/deepvocab.mjs');

let outDir = '';
let dataPath = '';

type HitList = HitListResult;
type RouteResult = PathDetailResult;

const PLASTIC = GUIDED_PATHS.find((p) => p.id === 'fix-plastic-3d')!;
const PLASTIC_RU = tPath(PLASTIC, RU);
const MODULAR = TERM_BY_ID.get('modular-assets')!;
const FRESNEL = TERM_BY_ID.get('fresnel')!;
/** The web app's resolver is the oracle for what the CLI must print per language. */
const L = {
  modular: { en: tTerm(MODULAR), ru: tTerm(MODULAR, RU) },
  fresnel: { en: tTerm(FRESNEL), ru: tTerm(FRESNEL, RU) },
};

function cli(...args: string[]): string {
  return execFileSync(process.execPath, [CLI, ...args, '--data', dataPath], {
    encoding: 'utf8',
    env: { ...process.env, DEEPVOCAB_URL: 'http://127.0.0.1:9' },
  });
}

function cliJson(...args: string[]): unknown {
  return JSON.parse(cli(...args, '--json'));
}

beforeAll(() => {
  outDir = mkdtempSync(path.join(tmpdir(), 'deepvocab-agent-'));
  dataPath = path.join(outDir, 'vocab.json');
  execFileSync(
    process.execPath,
    [GENERATOR, '--out', outDir, '--base-url', 'https://example.test/'],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
  );
});

afterAll(() => {
  if (outDir !== '') rmSync(outDir, { recursive: true, force: true });
});

describe('generate-agent-assets', () => {
  it('writes vocab.json v2 with live counts and plain English term fields', () => {
    const vocab = JSON.parse(readFileSync(dataPath, 'utf8')) as {
      version: number;
      generatedAt: string;
      baseUrl: string;
      counts: Record<string, number>;
      domains: { id: string }[];
      specimens: { id: string; url: string }[];
      paths: { id: string; termIds: string[] }[];
      terms: Record<string, unknown>[];
    };
    expect(vocab.version).toBe(2);
    expect(Number.isNaN(Date.parse(vocab.generatedAt))).toBe(false);
    expect(vocab.baseUrl).toBe('https://example.test');
    expect(vocab.counts).toEqual({
      terms: ALL_TERMS.length,
      domains: DOMAINS.length,
      categories: DOMAINS.reduce((n, d) => n + d.categories.length, 0),
      specimens: SPECIMEN_CATALOG.length,
      paths: GUIDED_PATHS.length,
      languages: 8,
    });
    expect(vocab.domains.map((d) => d.id)).toEqual(DOMAINS.map((d) => d.id));
    expect(vocab.paths.map((p) => p.id)).toEqual(GUIDED_PATHS.map((p) => p.id));
    expect(vocab.terms).toHaveLength(ALL_TERMS.length);

    const fresnel = vocab.terms.find((t) => t.id === 'fresnel');
    for (const key of [
      'term',
      'aliases',
      'domainId',
      'categoryId',
      'level',
      'summary',
      'explanation',
      'naiveVsCraft',
      'insteadOf',
      'promptFragment',
      'pitfall',
      'relatedIds',
      'specimenId',
      'tags',
    ]) {
      expect(fresnel, key).toHaveProperty(key);
    }
    expect(fresnel?.promptFragment).toBe(FRESNEL.promptFragment);
    expect(fresnel).not.toHaveProperty('ruLabel');
    expect(fresnel?.url).toBe('https://example.test/t/fresnel/');
  });

  it('exports v5 presentation counts, faults, locale overlays and enriched recipes', () => {
    const vocab = JSON.parse(readFileSync(dataPath, 'utf8')) as {
      presentation: Record<string, unknown>;
      languages: string[];
      locales: Record<string, { terms: Record<string, { label?: string }> }>;
      faults: { id: string; recommendedPathId: string | null }[];
      paths: Record<string, unknown>[];
      terms: { id: string; visual: { kind: string; specimenId: string } }[];
    };
    const featuredCount = GUIDED_PATHS.filter((p) => p.featured).length;
    expect(vocab.presentation).toEqual({
      interactive: SPECIMEN_IDS.length,
      scenes3d: STUDIO3D_SPECIMEN_IDS.length,
      labs: LAB_SPECIMEN_IDS.length,
      featuredPaths: featuredCount,
      routePromptBudget: [3, 6],
    });
    expect(vocab.languages).toEqual([...LOCALES]);
    expect(Object.keys(vocab.locales).toSorted()).toEqual(
      LOCALES.filter((l) => l !== 'en').toSorted(),
    );
    expect(vocab.locales.ru?.terms.fresnel?.label).toBe(RU.terms.fresnel?.label);
    expect(vocab.faults.map((f) => f.id)).toEqual(FAULTS.map((f) => f.id));
    expect(vocab.faults.find((f) => f.id === 'plastic')?.recommendedPathId).toBe('fix-plastic-3d');

    const plastic = vocab.paths.find((p) => p.id === 'fix-plastic-3d');
    for (const key of [
      'featured',
      'symptom',
      'coreTermIds',
      'coverSpecimenId',
      'steps',
      'imagePrompt',
      'verification',
    ]) {
      expect(plastic?.[key], key).toBeTruthy();
    }

    const visual = (id: string) => vocab.terms.find((t) => t.id === id)?.visual;
    expect(visual('fresnel')).toEqual({ kind: '3d', specimenId: 'fresnel-brdf' });
    expect(visual('bloom')).toEqual({ kind: 'lab', specimenId: 'bloom-hdr' });
    expect(visual('microfacet-roughness')).toEqual({
      kind: '3d',
      specimenId: 'studio3d-microfacet-roughness',
    });
    expect(vocab.terms.filter((t) => t.visual.kind === '3d')).toHaveLength(
      STUDIO3D_SPECIMEN_IDS.length,
    );
  });

  it('exports nullable trigger fields for every term', () => {
    const vocab = JSON.parse(readFileSync(dataPath, 'utf8')) as {
      terms: Record<string, unknown>[];
    };
    for (const [i, t] of ALL_TERMS.entries()) {
      expect(vocab.terms[i], t.id).toMatchObject({
        id: t.id,
        promptFragment: t.promptFragment,
        imagePrompt: t.imagePrompt ?? null,
        triggerHighlight: t.triggerHighlight ?? null,
      });
    }
    expect(vocab.terms.find((t) => t.id === 'modular-assets')).toMatchObject({
      triggerHighlight: 'global modular assets',
      imagePrompt: expect.any(String),
    });
  });

  it('is deterministic when the dataset is unchanged', () => {
    const before = readFileSync(dataPath, 'utf8');
    execFileSync(
      process.execPath,
      [GENERATOR, '--out', outDir, '--base-url', 'https://example.test'],
      {
        stdio: ['ignore', 'pipe', 'pipe'],
      },
    );
    expect(readFileSync(dataPath, 'utf8')).toBe(before);
  });

  it('writes a skill that finds the word in SKILL.md and keeps the details in references/', () => {
    const read = (file: string) => readFileSync(path.join(outDir, file), 'utf8');
    const skill = read('SKILL.md');
    const description = /^---\nname: deepvocab\ndescription: >-\n([\s\S]+?)\n---\n/.exec(
      skill,
    )?.[1];
    expect(description).toBeDefined();
    // The format allows 1,024 characters; the whole body loads on every use, so it stays small too.
    expect(description?.length).toBeLessThan(1024);
    expect(skill.length).toBeLessThan(16_000);

    const files = [...skill.matchAll(/\]\((references\/[\w-]+\.md)\)/g)].map((m) => m[1] ?? '');
    expect(files.map((f) => path.basename(f)).sort()).toEqual(
      readdirSync(path.join(outDir, 'references')).sort(),
    );
    const details = files.map(read).join('\n');
    const plain = (text: string) => text.replace(/\s+/g, ' ').trim();
    for (const t of ALL_TERMS) {
      // Every complaint has to be findable, and every word has exactly one entry.
      for (const said of t.insteadOf) expect(skill, t.id).toContain(plain(said));
      expect(details.split(`\n## ${t.term}\n`), t.id).toHaveLength(2);
      expect(details, t.id).toContain(`- **Code:** ${plain(t.promptFragment)}`);
      if (t.imagePrompt) expect(details, t.id).toContain(`- **Prompt:** ${plain(t.imagePrompt)}`);
      expect(details, t.id).toContain(`- **Avoid:** ${plain(t.pitfall)}`);
    }
    // The command and MCP server are not released: the skill must not send an agent to them.
    expect(skill + details).not.toMatch(/npx|MCP|get_trigger_phrase|`deepvocab /);

    // What people install from the repository is this same skill.
    for (const file of ['SKILL.md', ...files]) {
      expect(readFileSync(path.join(ROOT, 'skills/deepvocab', file), 'utf8'), file).toBe(
        read(file).replaceAll('https://example.test', DEFAULT_PUBLIC_URL),
      );
    }
  });

  it('writes llms.txt with links, domains, specimens and paths', () => {
    const llms = readFileSync(path.join(outDir, 'llms.txt'), 'utf8');
    expect(llms.startsWith('# DeepVocab\n')).toBe(true);
    expect(llms).not.toMatch(/MCP|agents\/deepvocab/);
    for (const link of ['/SKILL.md', '/vocab.json']) {
      expect(llms).toContain(`https://example.test${link}`);
    }
    for (const d of DOMAINS) expect(llms).toContain(d.name);
    for (const s of SPECIMEN_CATALOG) expect(llms).toContain(s.title);
    expect(llms).toContain('## Real-time 3D scenes');
    for (const p of GUIDED_PATHS) expect(llms).toContain(`\`${p.id}\``);
  });
});

describe('deepvocab.mjs CLI', () => {
  it('prints only a heading, code or image phrase and pitfall for an exact slug', () => {
    const heading = 'Modular Assets (modular-assets) [global modular assets]';
    expect(cli('phrase', 'modular-assets')).toBe(
      `${heading}\n${MODULAR.promptFragment}\nAvoid: ${MODULAR.pitfall}\n`,
    );
    expect(cli('phrase', 'modular-assets', '--mode', 'image')).toBe(
      `${heading}\n${MODULAR.imagePrompt}\nAvoid: ${MODULAR.pitfall}\n`,
    );
  });

  it('resolves canonical and Russian names to one compact JSON hit', () => {
    expect(cliJson('phrase', 'Percentage-Closer', 'Soft', 'Shadows')).toMatchObject({
      results: [{ id: 'pcss', mode: 'code' }],
    });
    const label = L.modular.ru.label ?? '∅';
    expect(cliJson('phrase', label, '--mode', 'image')).toEqual({
      query: label,
      lang: 'ru',
      results: [
        {
          id: MODULAR.id,
          term: MODULAR.term,
          triggerHighlight: L.modular.ru.triggerHighlight,
          mode: 'image',
          phrase: L.modular.ru.imagePrompt,
          avoid: L.modular.ru.pitfall,
          url: 'https://example.test/t/modular-assets/',
        },
      ],
    });
  });

  // Only Fresnel and Microfacet Roughness carry the RU phrase directly; English
  // also reaches Subsurface Scattering through its summary, filling the default cap of 3.
  it.each([
    ['looks plastic', 'en', 'Avoid', ['fresnel', 'microfacet-roughness', 'subsurface-scattering']],
    ['выглядит как пластик', 'ru', 'Избегай', ['fresnel', 'microfacet-roughness']],
  ] as const)('ranks localized phrases for "%s" and honors --limit', (query, lang, avoid, ids) => {
    const text = cli('phrase', query, '--lang', lang);
    const blocks = text.trim().split('\n\n');
    expect(blocks).toHaveLength(ids.length);
    expect((cliJson('phrase', query, '--lang', lang) as HitList).results.map((r) => r.id)).toEqual(
      ids,
    );
    const f = L.fresnel[lang];
    expect(blocks[0]).toBe(
      `${FRESNEL.term} (fresnel) [${f.triggerHighlight}]\n${f.promptFragment}\n${avoid}: ${f.pitfall}`,
    );
    expect(cliJson('phrase', query, '--limit', '1')).toMatchObject({
      lang,
      results: [{ id: 'fresnel', phrase: f.promptFragment, mode: 'code' }],
    });
  });

  it.each([
    ['repetitive gray boxes', 'modular-assets'],
    ['music drowns out dialogue', 'sidechain-ducking'],
  ])('recognizes the paraphrase "%s"', (query, id) => {
    expect(cliJson('phrase', query, '--limit', '1')).toMatchObject({ results: [{ id }] });
  });

  it('uses curated faults on long multi-clause complaints in phrase mode', () => {
    const ui = cliJson('phrase', 'кнопки в интерфейсе мёртвые и всё перегружено') as HitList;
    expect(ui.results.map((r) => r.id)).not.toContain('macro-waviness');
    expect(ui.results.map((r) => r.id)).toEqual(
      expect.arrayContaining(['fitts-law', 'spring-damper']),
    );

    const audio = cliJson(
      'phrase',
      'music drowns out voice and sounds muddy behind walls',
    ) as HitList;
    expect(audio.results.map((r) => r.id)).toEqual(
      expect.arrayContaining(['sidechain-ducking', 'audio-occlusion']),
    );
    expect(audio.results.map((r) => r.id)).not.toContain('gobos');
  });

  it('validates phrase arguments and handles no matches', () => {
    expect(() => cli('phrase')).toThrow(/needs a term or symptom/);
    expect(() => cli('phrase', 'fresnel', '--mode', 'video')).toThrow(/mode must be/);
    expect(() => cli('phrase', 'fresnel', '--limit', '0')).toThrow(/positive integer/);
    expect(cliJson('phrase', 'zzzzzzzzzzzz')).toMatchObject({ results: [] });
  });

  it('prefers --url over the environment, isolates mirror caches and supports older terms', async () => {
    // Keep the downloaded CLI away from both adjacent vocab.json locations.
    const dir = path.join(outDir, 'download', 'agents');
    mkdirSync(dir, { recursive: true });
    const script = path.join(dir, 'deepvocab.mjs');
    copyFileSync(STANDALONE_CLI, script);
    const requests: string[] = [];
    const server = createServer((req, res) => {
      requests.push(req.url ?? '');
      const term = { ...MODULAR, imagePrompt: null, triggerHighlight: null };
      res.end(
        JSON.stringify({
          version: 2,
          terms: [term],
          domains: [],
          paths: [],
          specimens: [],
          faults: [],
          locales: {},
        }),
      );
    });
    server.listen(0, '127.0.0.1');
    try {
      await once(server, 'listening');
      const address = server.address();
      if (!address || typeof address === 'string') throw new Error('Missing test port');
      const base = `http://127.0.0.1:${address.port}`;
      const run = (...args: string[]) =>
        promisify(execFile)(
          process.execPath,
          [script, 'phrase', 'modular-assets', '--mode', 'image', '--json', ...args],
          {
            env: {
              ...process.env,
              DEEPVOCAB_DATA: '',
              DEEPVOCAB_URL: `${base}/env`,
              XDG_CACHE_HOME: dir,
            },
          },
        );
      await run();
      const { stdout } = await run('--url', `${base}/preview/`);
      await run('--url', `${base}/preview`);
      expect(requests).toEqual(['/env/vocab.json', '/preview/vocab.json']);
      expect(JSON.parse(stdout)).toMatchObject({
        results: [
          { triggerHighlight: MODULAR.term, mode: 'image', phrase: MODULAR.promptFragment },
        ],
      });
    } finally {
      server.close();
    }
  });

  it('includes localized triggers and image prompts in translate, search and get JSON', () => {
    const fields = {
      triggerHighlight: L.fresnel.ru.triggerHighlight,
      imagePrompt: L.fresnel.ru.imagePrompt,
      promptFragment: L.fresnel.ru.promptFragment,
    };
    for (const command of ['translate', 'search']) {
      const out = cliJson(command, 'выглядит как пластик') as HitList;
      expect(out.results[0]).toMatchObject(fields);
    }
    expect(cliJson('get', 'fresnel', '--lang', 'ru')).toMatchObject(fields);
  });

  it('accepts all 8 --lang codes and serves full localized prompts for every non-English locale', async () => {
    for (const lang of LOCALES) {
      const json = cliJson('get', 'fresnel', '--lang', lang) as {
        lang: string;
        term: string;
        promptFragment: string;
      };
      expect(json.lang).toBe(lang);
      expect(json.term).toBe(FRESNEL.term);
      const plain = cli('get', 'fresnel', '--lang', lang);
      expect(plain).toMatch(/^# Fresnel/);
      if (lang === 'en') {
        expect(json.promptFragment).toBe(FRESNEL.promptFragment);
      } else {
        const expected = tTerm(FRESNEL, await loadLocalePack(lang)).promptFragment;
        expect(json.promptFragment).toBe(expected);
        expect(json.promptFragment).not.toBe(FRESNEL.promptFragment);
        expect(plain).toContain(expected);
      }
    }
    expect(() => cli('get', 'fresnel', '--lang', 'xx')).toThrow(
      /--lang must be one of: en, zh, ja, es, ko, fr, de, ru/,
    );
  });

  it('runs cleanly when invoked through an npm-style bin symlink', () => {
    const linkDir = path.join(outDir, 'bin');
    mkdirSync(linkDir, { recursive: true });
    const link = path.join(linkDir, 'deepvocab');
    symlinkSync(CLI, link);
    const out = execFileSync(
      process.execPath,
      [link, 'phrase', 'fresnel', '--json', '--data', dataPath],
      {
        encoding: 'utf8',
      },
    );
    expect(JSON.parse(out)).toMatchObject({ results: [{ id: 'fresnel' }] });
  });

  it.each([
    ['プラスチック', 'ja'],
    ['塑料感', 'zh'],
    ['플라스틱', 'ko'],
    ['пластик', 'ru'],
  ])('detects the output language of "%s" as %s', (query, lang) => {
    expect((cliJson('translate', query) as HitList).lang).toBe(lang);
  });

  it('translates an English symptom to Fresnel', () => {
    const out = cliJson('translate', 'looks plastic') as HitList;
    expect(out.lang).toBe('en');
    expect(out.results[0]?.id).toBe('fresnel');
    expect(out.results[0]?.reason).toBe('vague-symptom');
    expect(out.results[0]?.matchedVaguePhrase).toBeTruthy();
    expect(out.results[0]?.url).toBe('https://example.test/t/fresnel/');
  });

  it('translates a Russian symptom (with ё folding) to Fresnel', () => {
    const out = cliJson('translate', 'выглядит как пластик', '--lang', 'ru') as HitList;
    expect(out.lang).toBe('ru');
    expect(out.results[0]?.id).toBe('fresnel');
    expect(out.results[0]?.promptFragment).toMatch(/[а-я]/i);
    const yo = cliJson('translate', 'выглядит как пластик'.replace('е', 'ё')) as HitList;
    expect(yo.lang).toBe('ru');
    expect(yo.results[0]?.id).toBe('fresnel');

    const longWalls = cliJson(
      'translate',
      'стены выглядят слишком компьютерно и плоско',
    ) as HitList;
    expect(longWalls.lang).toBe('ru');
    expect(longWalls.recommendedPath?.id).toBe('atmosphere-optics-camera');
    expect(longWalls.results.length).toBeGreaterThanOrEqual(4);

    const longUi = cliJson('translate', 'кнопки в интерфейсе мёртвые и всё перегружено') as HitList;
    expect(longUi.recommendedPath?.id).toBe('studio-native-ui');
    expect(longUi.results.length).toBeGreaterThanOrEqual(4);
  });

  it('searches within a domain', () => {
    const out = cliJson('search', 'fresnel', '--domain', 'graphics') as HitList;
    expect(out.results[0]?.id).toBe('fresnel');
    const text = cli('search', 'fresnel', '--domain', 'graphics');
    expect(text).toContain('Fresnel');
    expect(text).toContain('t/fresnel/');
  });

  it('gets a full term entry', () => {
    const text = cli('get', 'fresnel');
    expect(text).toMatch(/^# Fresnel/);
    expect(text).toContain('Prompt fragment:');
    expect(text).toContain('https://example.test/t/fresnel/');
    const json = cliJson('get', 'fresnel') as {
      id: string;
      naive: string;
      craft: string;
      related: unknown[];
    };
    expect(json.id).toBe('fresnel');
    expect(json.naive).not.toBe('');
    expect(json.craft).not.toBe('');
  });

  it('composes an agent-brief Prompt Pack and deduplicates repeated term ids', () => {
    const text = cli('pack', 'fresnel,pcss', '--format', 'agent-brief');
    expect(text).toMatch(/^# Craft brief · 2 terms/);
    expect(text).toContain('## Rules');
    const json = cliJson('pack', 'fresnel,fresnel,pcss') as {
      count: number;
      termIds: string[];
      warning: string | null;
      text: string;
    };
    expect(json.count).toBe(2);
    expect(json.termIds).toEqual(['fresnel', 'pcss']);
    expect(json.warning).toBeNull();
  });

  it('warns when a pack exceeds 12 terms', () => {
    const ids = ALL_TERMS.slice(0, 13)
      .map((t) => t.id)
      .join(',');
    const json = cliJson('pack', ids) as { count: number; warning: string | null };
    expect(json.count).toBe(13);
    expect(json.warning).toMatch(/13 terms/);
  });

  it('prints a guided path with its combined brief', () => {
    const text = cli('path', 'fix-plastic-3d');
    const plastic = GUIDED_PATHS.find((p) => p.id === 'fix-plastic-3d')!;
    const coreCount = plastic.coreTermIds?.length ?? plastic.termIds.length;
    for (const id of plastic.termIds) expect(text).toContain(`(${id})`);
    expect(text).toContain(`# ${plastic.title} · ${coreCount} terms`);
    expect(text).toContain('## Rules');
    expect(cli('path')).toContain('fix-plastic-3d');
  });

  it('recommends the plastic Fix-it Route for EN and RU symptoms', () => {
    const en = cliJson('translate', 'looks plastic') as HitList;
    expect(en.recommendedPath?.id).toBe('fix-plastic-3d');
    expect(en.recommendedPath?.matchedPhrase).toBe('looks plastic');
    expect(en.recommendedPath?.coreTermIds).toEqual(PLASTIC.coreTermIds);
    expect(en.recommendedPath?.url).toBe('https://example.test/fix/fix-plastic-3d/');

    const ru = cliJson('translate', 'выглядит как пластик') as HitList;
    expect(ru.recommendedPath?.id).toBe('fix-plastic-3d');
    expect(ru.recommendedPath?.title).toBe(PLASTIC_RU.title);

    const loose = cliJson('translate', 'my render looks so plastic') as HitList;
    expect(loose.recommendedPath?.id).toBe('fix-plastic-3d');

    const text = cli('translate', 'looks plastic');
    expect(text).toMatch(/^Recommended Fix-it Recipe: .+ {2}\[fix-plastic-3d\]/);
    expect(text).toContain('Next: deepvocab path fix-plastic-3d');

    const none = cliJson('translate', 'bouncy spring') as HitList;
    expect(none.recommendedPath).toBeNull();
  });

  it('prints a route with symptom, steps, core terms, image prompt and verification', () => {
    const text = cli('path', 'fix-plastic-3d');
    expect(text).toContain(`Symptom: ${PLASTIC.symptom}`);
    expect(text).toContain(`Why: ${PLASTIC.steps?.[0]?.why}`);
    expect(text).toContain(
      `Core prompt (6 terms · budget 3–6): ${PLASTIC.coreTermIds?.join(', ')}`,
    );
    expect(text).toContain(`> ${PLASTIC.imagePrompt}`);
    expect(text).toContain(`Verify: ${PLASTIC.verification}`);

    const json = cliJson('path', 'fix-plastic-3d') as RouteResult;
    expect(json.path.featured).toBe(true);
    expect(json.path.symptom).toBe(PLASTIC.symptom);
    expect(json.path.coreTermIds).toEqual(PLASTIC.coreTermIds);
    expect(json.path.imagePrompt).toBe(PLASTIC.imagePrompt);
    expect(json.path.verification).toBe(PLASTIC.verification);
    expect(json.path.terms.every((t) => t.why !== null && t.lookFor !== null)).toBe(true);
    expect(json.path.terms.filter((t) => t.core).map((t) => t.id)).toEqual(PLASTIC.coreTermIds);
    expect(json.path.codingBrief).toContain('Apply route `fix-plastic-3d` in order.');
  });

  it('prints only the observable image prompt with --format image', () => {
    expect(cli('path', 'fix-plastic-3d', '--format', 'image')).toBe(`${PLASTIC.imagePrompt}\n`);
    expect(cli('path', 'fix-plastic-3d', '--format', 'image', '--subject', 'Vintage camera.')).toBe(
      `Vintage camera. ${PLASTIC.imagePrompt}\n`,
    );
    expect(cli('path', 'fix-plastic-3d', '--format', 'image', '--lang', 'ru')).toBe(
      `${PLASTIC_RU.imagePrompt}\n`,
    );
    const json = cliJson('path', 'fix-plastic-3d', '--format', 'image') as RouteResult;
    expect(json.format).toBe('image');
    expect(json.text).toBe(`${PLASTIC.imagePrompt}\n`);
  });

  it('prints the ordered coding brief with --format coding-brief', () => {
    const text = cli('path', 'fix-plastic-3d', '--format', 'coding-brief');
    expect(text).toMatch(/^# .+ · 6 terms\n/);
    expect(text).toContain(`**Verify:** ${PLASTIC.verification}`);
    expect(text).toContain('Route: https://example.test/fix/fix-plastic-3d/');
    expect(() => cli('path', 'fix-plastic-3d', '--format', 'nope')).toThrow(/format must be/);
    expect(() => cli('path', '--format', 'image')).toThrow(/needs a route id/);
  });

  it('caps every route brief at the 6-term budget', () => {
    for (const route of GUIDED_PATHS) {
      const json = cliJson('path', route.id) as RouteResult;
      expect(json.path.coreTermIds.length, route.id).toBeLessThanOrEqual(6);
      expect(json.path.brief, route.id).toMatch(
        new RegExp(` · ${json.path.coreTermIds.length} terms\n`),
      );
    }
  });

  it('lists domains with counts', () => {
    const text = cli('domains');
    for (const d of DOMAINS)
      expect(text).toContain(`${d.id} — ${d.name} (${d.terms.length} terms)`);
  });

  it('fails with a suggestion for unknown terms', () => {
    expect(() => cli('get', 'fresnell')).toThrow(/unknown term "fresnell"/);
  });

  it('audits draft prompts for vague phrases, image jargon leaks, budget, and Pitfall Gate', () => {
    const leaked = cliJson(
      'audit',
      'Make this render more realistic with GGX BRDF and OKLCH tones',
      '--mode',
      'image',
    ) as {
      verdict: string;
      score: number;
      vaguePhrases: Array<{ phrase: string; termId: string }>;
      jargonLeaks: Array<{ token: string; category: string }>;
    };
    expect(leaked.verdict).toBe('has-leaks');
    expect(leaked.score).toBeLessThan(80);
    expect(leaked.vaguePhrases.some((v) => v.phrase === 'more realistic')).toBe(true);
    expect(leaked.jargonLeaks.map((l) => l.token.toLowerCase())).toEqual(
      expect.arrayContaining(['ggx', 'brdf', 'oklch']),
    );

    const solid = cliJson(
      'audit',
      'Apply Fresnel reflections, Microfacet Roughness breakup, Contact Shadows, and Bevel & Chamfer Edges to the brushed aluminum housing.',
      '--mode',
      'code',
    ) as {
      verdict: string;
      score: number;
      budget: { count: number; status: string };
      pitfallGate: Array<{ termId: string }>;
    };
    expect(solid.verdict).toBe('pass');
    expect(solid.score).toBe(100);
    expect(solid.budget.status).toBe('optimal');
    expect(solid.pitfallGate.map((g) => g.termId)).toEqual(
      expect.arrayContaining(['fresnel', 'microfacet-roughness', 'contact-shadows', 'bevel-edges']),
    );
  });
});

async function withStdioClient<T>(
  scriptPath: string,
  mode: 'auto' | 'legacy',
  fn: (client: Client) => Promise<T>,
): Promise<T> {
  const client = new Client(
    { name: 'deepvocab-cli-test', version: '1.0.0' },
    { versionNegotiation: { mode } },
  );
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [scriptPath, 'mcp', '--data', dataPath],
    stderr: 'pipe',
  });
  await client.connect(transport);
  try {
    return await fn(client);
  } finally {
    await client.close();
  }
}

describe('deepvocab.mjs mcp (SDK v2 stdio)', () => {
  it('returns the same compact phrases as the CLI plus structuredContent and resource links', async () => {
    await withStdioClient(CLI, 'auto', async (client) => {
      const modular = await client.callTool({
        name: 'get_trigger_phrase',
        arguments: { query: 'modular-assets', mode: 'image' },
      });
      expect(modular.isError).toBeFalsy();
      expect(modular.content[0]).toEqual({
        type: 'text',
        text: cli('phrase', 'modular-assets', '--mode', 'image'),
      });
      expect(modular.content[1]).toMatchObject({
        type: 'resource_link',
        uri: 'deepvocab://terms/modular-assets',
      });
      expect(modular.structuredContent).toEqual(
        cliJson('phrase', 'modular-assets', '--mode', 'image'),
      );

      const ruPlastic = await client.callTool({
        name: 'get_trigger_phrase',
        arguments: { query: 'выглядит как пластик', limit: 1 },
      });
      expect(ruPlastic.isError).toBeFalsy();
      expect(ruPlastic.content[0]).toEqual({
        type: 'text',
        text: cli('phrase', 'выглядит как пластик', '--lang', 'ru', '--limit', '1'),
      });
      expect(ruPlastic.structuredContent).toEqual(
        cliJson('phrase', 'выглядит как пластик', '--lang', 'ru', '--limit', '1'),
      );

      // Invalid enum, wrong type, and unknown strict keys return SEP-1303 tool validation errors (`isError: true`).
      const badMode = await client.callTool({
        name: 'get_trigger_phrase',
        arguments: { query: 'fresnel', mode: 'video' },
      });
      expect(badMode.isError).toBe(true);
      expect(badMode.structuredContent).toBeUndefined();
      expect(badMode.content[0]).toMatchObject({
        type: 'text',
        text: expect.stringContaining('Input validation error'),
      });

      const badType = await client.callTool({
        name: 'get_trigger_phrase',
        arguments: { query: 123 },
      });
      expect(badType.isError).toBe(true);
      expect(badType.content[0]).toMatchObject({
        type: 'text',
        text: expect.stringContaining('Input validation error'),
      });

      const badKey = await client.callTool({
        name: 'get_trigger_phrase',
        arguments: { query: 'fresnel', bogusFlag: true },
      });
      expect(badKey.isError).toBe(true);
      expect(badKey.content[0]).toMatchObject({
        type: 'text',
        text: expect.stringContaining('Unrecognized key'),
      });
    });
  });

  it('serves legacy 2025-era MCP clients over stdio with full CLI parity', async () => {
    await withStdioClient(CLI, 'legacy', async (client) => {
      const serverVersion = client.getServerVersion();
      expect(serverVersion?.name).toBe('deepvocab');
      expect(serverVersion?.version).toBe(cliPkg.version);

      const { tools } = await client.listTools();
      expect(tools.map((t) => t.name).toSorted()).toEqual([
        'audit_prompt',
        'compose_prompt_pack',
        'get_term',
        'get_trigger_phrase',
        'list_domains',
        'list_paths',
        'search_terms',
        'translate_symptom',
      ]);

      const translate = await client.callTool({
        name: 'translate_symptom',
        arguments: { symptom: 'looks plastic', limit: 3 },
      });
      expect(translate.isError).toBeFalsy();
      expect(translate.content[0]).toMatchObject({
        type: 'text',
        text: expect.stringContaining('1. Fresnel'),
      });
      expect(translate.content[0]).toMatchObject({
        type: 'text',
        text: expect.stringContaining('[fix-plastic-3d]'),
      });

      const route = await client.callTool({
        name: 'list_paths',
        arguments: { pathId: 'fix-plastic-3d', format: 'image' },
      });
      expect(route.content[0]).toEqual({ type: 'text', text: `${PLASTIC.imagePrompt}\n` });

      const pack = await client.callTool({
        name: 'compose_prompt_pack',
        arguments: { termIds: ['fresnel', 'pcss'], format: 'review-checklist' },
      });
      expect(pack.content[0]).toMatchObject({
        type: 'text',
        text: expect.stringMatching(/^# Craft review checklist · 2 terms/),
      });

      const get = await client.callTool({
        name: 'get_term',
        arguments: { slug: 'fresnel', lang: 'ru' },
      });
      expect(get.content[0]).toMatchObject({
        type: 'text',
        text: expect.stringContaining('Фрагмент промпта'),
      });

      const missing = await client.callTool({
        name: 'get_term',
        arguments: { slug: 'no-such-term' },
      });
      expect(missing.isError).toBe(true);
    });
  });

  it('never takes the vocab.json of the project the bundle was dropped into', async () => {
    const project = mkdtempSync(path.join(tmpdir(), 'deepvocab-dropped-'));
    try {
      const script = path.join(project, 'bin', 'deepvocab.mjs');
      const cache = path.join(project, 'cache');
      mkdirSync(path.dirname(script));
      mkdirSync(path.join(cache, 'deepvocab'), { recursive: true });
      copyFileSync(STANDALONE_CLI, script);
      copyFileSync(dataPath, path.join(cache, 'deepvocab', 'vocab.json'));
      writeFileSync(path.join(project, 'vocab.json'), '{"words":["theirs"]}');
      const get = () =>
        execFileSync(process.execPath, [script, 'get', 'fresnel'], {
          encoding: 'utf8',
          env: { ...process.env, DEEPVOCAB_DATA: '', DEEPVOCAB_URL: '', XDG_CACHE_HOME: cache },
        });
      expect(get()).toContain('Fresnel Effect');
      // The npm package keeps its dataset one level above `dist/`.
      writeFileSync(path.join(project, 'package.json'), '{"name":"deepvocab"}');
      expect(get).toThrow(/not a DeepVocab v2 dataset/);
    } finally {
      rmSync(project, { recursive: true, force: true });
    }
  });

  it('runs the standalone web bundle (apps/web/public/agents/deepvocab.mjs) in an isolated temp dir with zero node_modules', async () => {
    const isolatedDir = mkdtempSync(path.join(tmpdir(), 'deepvocab-standalone-'));
    try {
      const isolatedBin = path.join(isolatedDir, 'deepvocab.mjs');
      const isolatedVocab = path.join(isolatedDir, 'vocab.json');
      copyFileSync(STANDALONE_CLI, isolatedBin);
      copyFileSync(dataPath, isolatedVocab);

      const cliOut = execFileSync(process.execPath, [isolatedBin, 'phrase', 'fresnel'], {
        cwd: isolatedDir,
        encoding: 'utf8',
      });
      expect(cliOut).toContain('Fresnel Effect');

      const client = new Client(
        { name: 'standalone-test', version: '1.0.0' },
        { versionNegotiation: { mode: 'auto' } },
      );
      const transport = new StdioClientTransport({
        command: process.execPath,
        args: [isolatedBin, 'mcp'],
        cwd: isolatedDir,
        stderr: 'pipe',
      });
      await client.connect(transport);
      try {
        const res = await client.callTool({
          name: 'get_trigger_phrase',
          arguments: { query: 'fresnel', limit: 1 },
        });
        expect(res.isError).toBeFalsy();
        expect(res.structuredContent).toMatchObject({
          results: [expect.objectContaining({ id: 'fresnel' })],
        });
      } finally {
        await client.close();
      }
    } finally {
      rmSync(isolatedDir, { recursive: true, force: true });
    }
  });
});
