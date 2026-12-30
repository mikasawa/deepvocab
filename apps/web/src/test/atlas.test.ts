import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vite-plus/test';
import { splitTrigger } from '@/components/layout/term-meta';
import { searchWords } from '@/shelf/find';
import {
  AB_PROOFS,
  AB_RECORD,
  AB_LINE_STATS,
  AB_SPLIT_STATS,
  abAsset,
  splitAbLine,
} from '@deepvocab/core/data/ab-proofs';
import { DOMAINS, ALL_TERMS, TERM_BY_ID } from '@deepvocab/core/data/domains';
import { FAULTS } from '@deepvocab/core/data/faults';
import { GUIDED_PATHS, PATH_BY_ID } from '@deepvocab/core/data/paths';
import { countPresentations, getTermPresentation } from '@deepvocab/core/data/presentation';
import { SPECIMEN_CATALOG, SPECIMEN_BY_ID } from '@deepvocab/core/data/specimens';
import { EN_UI } from '@deepvocab/core/i18n/en';
import {
  EN_PACK,
  completeLocalePack,
  getCachedLocalePack,
  getLoadedLocalePacks,
  loadLocalePack,
} from '@deepvocab/core/i18n/loader';
import { localePack as RU } from '@deepvocab/core/i18n/locales/ru';
import {
  LOCALES_META,
  LOCALE_META,
  tFault,
  tPath,
  tSpecimen,
  tTerm,
} from '@deepvocab/core/i18n/types';
import {
  ROUTE_PROMPT_BUDGET,
  formatRouteCodingBrief,
  formatVisualPrompt,
} from '@deepvocab/core/lib/prompt-pack';
import { routeCoreTermIds } from '@deepvocab/core/lib/shared';
import { decodeUrlState, encodeUrlState, type UrlState } from '@deepvocab/core/lib/url-state';
import { formatDatasetErrors, validateLocalePack } from '@deepvocab/core/lib/validate-dataset';
import {
  FAULT_IDS,
  LAB_SPECIMEN_IDS,
  LOCALES,
  PATH_IDS,
  SPECIMEN_IDS,
  STUDIO3D_SPECIMEN_IDS,
  TERM_IDS,
  isStudio3DSpecimen,
  type Locale,
  type VocabTerm,
} from '@deepvocab/core/types';

const [BUDGET_MIN, BUDGET_MAX] = ROUTE_PROMPT_BUDGET;
const SPECIMEN_SET = new Set<string>(SPECIMEN_IDS);

function term(id: string): VocabTerm {
  const found = TERM_BY_ID.get(id);
  if (!found) throw new Error(`missing term ${id}`);
  return found;
}

// ─── Dataset shape ──────────────────────────────────────────────────────────

describe('lever dataset', () => {
  it('ships each declared term exactly once', () => {
    const ids = ALL_TERMS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.toSorted()).toEqual([...TERM_IDS].toSorted());
  });

  it('files every term under its own discipline and a category that exists there', () => {
    expect(DOMAINS.reduce((sum, d) => sum + d.terms.length, 0)).toBe(TERM_IDS.length);
    for (const d of DOMAINS) {
      const used = new Set(d.terms.map((t) => t.categoryId));
      expect([...used].toSorted(), d.id).toEqual(d.categories.map((c) => c.id).toSorted());
      for (const t of d.terms) expect(t.domainId, t.id).toBe(d.id);
    }
  });

  it('keeps base copy in plain English strings (no {en, ru} objects, no ruLabel)', () => {
    for (const t of ALL_TERMS) {
      for (const text of [
        t.summary,
        t.explanation,
        t.naiveVsCraft.naive,
        t.naiveVsCraft.craft,
        t.promptFragment,
        t.pitfall,
        ...t.insteadOf,
      ]) {
        expect(typeof text, t.id).toBe('string');
        expect(text.trim(), t.id).not.toBe('');
      }
      for (const alias of t.aliases ?? []) {
        expect(alias, `${t.id} alias "${alias}"`).not.toMatch(/[А-Яа-яЁё]/);
      }
      expect('ruLabel' in t, t.id).toBe(false);
    }
  });

  it.each([
    ['pcss', 'PCSS Soft Shadows', 'Percentage-Closer Soft Shadows'],
    ['gtao', 'GTAO Ambient Occlusion', 'Ground Truth Ambient Occlusion'],
    ['multi-bounce-gi', 'Multi-Bounce GI', 'Multi-Bounce Global Illumination'],
    ['parallax-occlusion-mapping', 'Parallax Occlusion', 'Parallax Occlusion Mapping'],
    ['bloom', 'HDR Bloom', 'Physically Plausible Bloom'],
    ['bokeh-depth-of-field', 'Depth of Field & Bokeh', 'Bokeh Depth of Field'],
    ['kelvin-color-temperature', 'Kelvin Color Temp', 'Kelvin Color Temperature'],
    ['height-stratified-wear', 'Height-Stratified Wear', 'Grounded Weathering'],
    ['macro-waviness', 'Macro-Waviness', 'Raking Light Relief'],
    ['edge-wear', 'Edge Wear', 'Curvature-Based Edge Wear'],
    ['dark-mode-halation', 'Dark Mode Elevation', 'Dark Mode Halation'],
  ])('%s displays as "%s" and keeps "%s" as an alias', (id, name, alias) => {
    expect(term(id).term).toBe(name);
    expect(term(id).aliases).toContain(alias);
  });

  it('adds Concentric Border Radius as a UI lab', () => {
    const t = term('concentric-border-radius');
    expect(t.domainId).toBe('design');
    expect(t.specimenId).toBe('concentric-radius');
  });

  it('highlights the authored trigger without changing the prompt text', () => {
    for (const t of ALL_TERMS) {
      const parts = splitTrigger(t, t.promptFragment);
      expect(parts?.[1].toLowerCase(), t.id).toBe(t.triggerHighlight?.toLowerCase());
      expect(parts?.join(''), t.id).toBe(t.promptFragment);
    }
  });

  it('falls back to the English trigger when highlighting a localized image prompt', () => {
    const localized = { ...term('fresnel'), triggerHighlight: 'Отражения Френеля' };
    expect(splitTrigger(localized, 'Use FRESNEL REFLECTIONS here.')).toEqual([
      'Use ',
      'FRESNEL REFLECTIONS',
      ' here.',
    ]);
  });

  it('keeps every relatedId inside the dataset', () => {
    for (const t of ALL_TERMS) {
      expect(t.relatedIds.length, t.id).toBeGreaterThan(0);
      for (const id of t.relatedIds) expect(TERM_BY_ID.has(id), `${t.id} → ${id}`).toBe(true);
    }
  });
});

// ─── Presentation ───────────────────────────────────────────────────────────

describe('presentation: 100% interactive', () => {
  it('declares every specimen id once, as a studio3d scene or a lab', () => {
    expect(SPECIMEN_SET.size).toBe(STUDIO3D_SPECIMEN_IDS.length + LAB_SPECIMEN_IDS.length);
    expect(SPECIMEN_SET.size).toBe(TERM_IDS.length);
    for (const id of STUDIO3D_SPECIMEN_IDS) expect(isStudio3DSpecimen(id), id).toBe(true);
    for (const id of LAB_SPECIMEN_IDS) expect(isStudio3DSpecimen(id), id).toBe(false);
  });

  it('gives every term its own specimen, and every specimen exactly one term', () => {
    expect(SPECIMEN_CATALOG).toHaveLength(ALL_TERMS.length);
    expect(SPECIMEN_CATALOG.map((s) => s.id).toSorted()).toEqual([...SPECIMEN_IDS].toSorted());
    expect(new Set(ALL_TERMS.map((t) => t.specimenId)).size).toBe(ALL_TERMS.length);
    for (const t of ALL_TERMS) {
      const spec = SPECIMEN_BY_ID.get(t.specimenId);
      expect(spec?.id, t.id).toBe(t.specimenId);
      expect(spec?.termId, t.id).toBe(t.id);
      expect(spec?.domainId, t.id).toBe(t.domainId);
    }
  });

  it('partitions the atlas into real-time 3D scenes and live labs', () => {
    expect(countPresentations(ALL_TERMS)).toEqual({
      '3d': STUDIO3D_SPECIMEN_IDS.length,
      lab: LAB_SPECIMEN_IDS.length,
    });
    const graphics = DOMAINS.find((d) => d.id === 'graphics')!;
    // The studio scenes lead the Light & 3D rail.
    expect(graphics.terms.slice(0, 12).every((t) => getTermPresentation(t).kind === '3d')).toBe(
      true,
    );
  });

  it('registers a React component for every specimen id', async () => {
    const { SPECIMEN_REGISTRY } = await import('@/components/specimens/registry');
    const { STUDIO3D_SPECIMENS } =
      await import('@/components/specimens/graphics/studio-3d-specimens');
    expect(Object.keys(SPECIMEN_REGISTRY).toSorted()).toEqual([...SPECIMEN_IDS].toSorted());
    expect(Object.keys(STUDIO3D_SPECIMENS).toSorted()).toEqual(
      [...STUDIO3D_SPECIMEN_IDS].toSorted(),
    );
    for (const id of SPECIMEN_IDS) {
      expect(['function', 'object'], id).toContain(typeof SPECIMEN_REGISTRY[id]);
    }
  });

  it('resolves presentation from the specimen id alone', () => {
    expect(getTermPresentation(term('microfacet-roughness'))).toEqual({
      kind: '3d',
      specimenId: 'studio3d-microfacet-roughness',
    });
    expect(getTermPresentation(term('fresnel'))).toEqual({
      kind: '3d',
      specimenId: 'fresnel-brdf',
    });
    expect(getTermPresentation(term('modular-assets'))).toEqual({
      kind: '3d',
      specimenId: 'modular-assets',
    });
    expect(getTermPresentation(term('bloom'))).toEqual({
      kind: 'lab',
      specimenId: 'bloom-hdr',
    });
  });

  it('ships real shader-rendered before/after fallback WebPs for every 3D scene', () => {
    const fallbackRoot = path.resolve(import.meta.dirname, '../../public/3d-fallbacks');
    const sceneIds = STUDIO3D_SPECIMEN_IDS.map((id) => SPECIMEN_BY_ID.get(id)!.termId);
    for (const id of sceneIds) {
      expect(existsSync(path.join(fallbackRoot, `${id}-before.webp`)), id).toBe(true);
      expect(existsSync(path.join(fallbackRoot, `${id}-after.webp`)), id).toBe(true);
    }
  });
});

describe('AI A/B proofs', () => {
  const publicRoot = path.resolve(import.meta.dirname, '../../public');

  it('counts every scored pair, with the ties and the losses', () => {
    expect(AB_RECORD).toHaveLength(14);
    expect(AB_LINE_STATS).toEqual({ total: 10, wins: 7, ties: 1, losses: 2 });
    expect(AB_SPLIT_STATS).toMatchObject({ skillTotal: 4, skillWins: 3, skillLosses: 1 });
    for (const { generator, judge, subject } of AB_RECORD)
      expect(judge, subject).not.toBe(generator);
  });

  it('calls a pair blind only where somebody judged it', () => {
    const pictures = AB_PROOFS.filter(({ kind }) => kind === 'image');
    expect(pictures).toHaveLength(3);
    for (const { score, judge } of pictures) expect(score ?? judge).toBeUndefined();
    expect(EN_UI.word.proofImages).not.toMatch(/blind|test/i);
  });

  it('shows the same scores beside a pair as in the record', () => {
    for (const { id, score, generator, judge } of AB_PROOFS) {
      const entry = AB_RECORD.find(({ proof }) => proof === id);
      expect(Boolean(entry), id).toBe(Boolean(score));
      if (!score || !entry) continue;
      expect(entry, id).toMatchObject({
        before: score.before,
        after: score.after,
        generator,
        judge,
      });
      expect(score.delta, id).toBe(score.after - score.before);
    }
  });

  it('names the sentence that was swapped in every image pair', () => {
    for (const { id, kind, plainLine } of AB_PROOFS)
      expect(Boolean(plainLine), id).toBe(kind === 'image');
  });

  it('ships 9 proofs with valid term links, verbatim highlights, and real files on disk', () => {
    expect(AB_PROOFS).toHaveLength(9);
    for (const proof of AB_PROOFS) {
      for (const termId of proof.terms) {
        expect(TERM_BY_ID.has(termId), `${proof.id} → ${termId}`).toBe(true);
      }
      const [, match] = splitAbLine(proof);
      expect(match.toLowerCase(), proof.id).toBe(proof.highlight.toLowerCase());
      for (const side of ['before', 'after'] as const) {
        expect(existsSync(path.join(publicRoot, abAsset(proof, side, 'webp'))), proof.id).toBe(
          true,
        );
        if (proof.kind === 'interactive') {
          expect(existsSync(path.join(publicRoot, abAsset(proof, side, 'html'))), proof.id).toBe(
            true,
          );
        }
      }
    }
  });
});

// ─── Fix-it Recipes ─────────────────────────────────────────────────────────

describe('Fix-it Recipes', () => {
  it('lists every declared recipe in order', () => {
    expect(GUIDED_PATHS.map((p) => p.id)).toEqual([...PATH_IDS]);
  });

  it.each(GUIDED_PATHS.map((p) => [p.id, p] as const))(
    '%s only references real terms and specimens, with a focused core',
    (_id, route) => {
      expect(new Set(route.termIds).size).toBe(route.termIds.length);
      for (const id of route.termIds) expect(TERM_BY_ID.has(id), id).toBe(true);
      const core = route.coreTermIds ?? [];
      expect(core.length).toBeGreaterThanOrEqual(BUDGET_MIN);
      expect(core.length).toBeLessThanOrEqual(BUDGET_MAX);
      for (const id of core) expect(route.termIds, id).toContain(id);
      expect(route.steps?.length).toBeGreaterThan(0);
      for (const step of route.steps ?? []) {
        expect(route.termIds, step.termId).toContain(step.termId);
        expect(step.why.trim()).not.toBe('');
        expect(step.lookFor.trim()).not.toBe('');
      }
      expect(route.symptom?.trim()).toBeTruthy();
      expect(route.verification?.trim()).toBeTruthy();
      expect(SPECIMEN_SET.has(route.coverSpecimenId ?? ''), route.id).toBe(true);
      for (const domainId of route.domainIds) {
        expect(
          DOMAINS.some((d) => d.id === domainId),
          domainId,
        ).toBe(true);
      }
    },
  );

  it('keeps image prompts observable (no shader math or renderer jargon)', () => {
    const jargon = /\b(BRDF|GGX|Schlick|shader|HLSL|GLSL|SSAO|GTAO|PCSS|ReSTIR|F0|N·V|V·H)\b/i;
    for (const route of GUIDED_PATHS) {
      expect(route.imagePrompt, route.id).toBeTruthy();
      expect(route.imagePrompt, route.id).not.toMatch(jargon);
    }
  });

  it('maps the 10 curated faults to existing terms and recipes', () => {
    expect(FAULTS.map((f) => f.id)).toEqual([...FAULT_IDS]);
    expect(FAULTS).toHaveLength(10);
    for (const fault of FAULTS) {
      for (const id of fault.termIds) expect(TERM_BY_ID.has(id), id).toBe(true);
      if (fault.recommendedPathId) {
        expect(PATH_BY_ID.has(fault.recommendedPathId), fault.recommendedPathId).toBe(true);
      }
    }
    expect(FAULTS.find((f) => f.id === 'plastic')?.recommendedPathId).toBe('fix-plastic-3d');
    expect(FAULTS.find((f) => f.id === 'dark-mode')?.recommendedPathId).toBe('fix-dark-mode-craft');
  });
});

describe('multilingual rail search', () => {
  it.each([
    [
      'стены выглядят слишком компьютерно и плоско',
      'atmosphere-optics-camera',
      ['macro-waviness', 'height-stratified-wear'],
    ],
    [
      'кнопки в интерфейсе мёртвые и всё перегружено',
      'studio-native-ui',
      ['spring-damper', 'fitts-law'],
    ],
  ] as const)('shows a recipe and relevant terms for "%s"', (query, route, ids) => {
    const { matchedRoute, matchedPhrase, results, exactFault } = searchWords(query, 'ru', [RU]);
    expect(matchedRoute?.id).toBe(route);
    expect(results.slice(0, 5).map((t) => t.id)).toEqual(expect.arrayContaining([...ids]));
    for (const id of ids) expect(matchedPhrase.get(id)).toMatch(/[а-яё]/i);
    expect(exactFault).toBeUndefined();
  });

  it('recognizes a complete curated phrase for translation across locales', () => {
    const query = RU.faults.plastic!.phrase!;
    const rail = searchWords(query, 'en', [EN_PACK, RU]);
    expect(rail.exactFault?.id).toBe('plastic');
    expect(rail.matchedRoute?.id).toBe('fix-plastic-3d');
  });
});

describe('route outputs', () => {
  const plastic = PATH_BY_ID.get('fix-plastic-3d')!;
  const core = routeCoreTermIds(plastic).map(term);

  it('uses the authored observable image prompt for a route, anchored to a subject', () => {
    expect(formatVisualPrompt(core, 'en', { route: plastic })).toBe(plastic.imagePrompt);
    expect(formatVisualPrompt(core, 'ru', { route: plastic, pack: RU })).toBe(
      RU.paths['fix-plastic-3d']?.imagePrompt,
    );
    expect(formatVisualPrompt(core, 'en', { route: plastic, subject: 'Vintage camera' })).toBe(
      `Vintage camera. ${plastic.imagePrompt}`,
    );
  });

  it('falls back to visible craft cues without a route', () => {
    const out = formatVisualPrompt([term('fresnel'), term('fresnel')], 'en', { subject: 'A pond' });
    expect(out).toBe(`A pond. ${term('fresnel').naiveVsCraft.craft.replace(/\s+/g, ' ').trim()}`);
    expect(formatVisualPrompt([], 'en')).toBe('');
  });

  it('builds an ordered coding brief with verification and share link', () => {
    const brief = formatRouteCodingBrief(plastic, core, 'en', {
      subject: 'Product viewer',
      shareUrl: 'https://example.test/#path=fix-plastic-3d',
    });
    expect(brief.startsWith(`# ${plastic.title} · ${core.length} terms\n`)).toBe(true);
    expect(brief).toContain('Product viewer');
    expect(brief).toContain(`\`${plastic.id}\``);
    const positions = core.map((t, i) => brief.indexOf(`${i + 1}. **${t.term}** — `));
    expect(positions.every((p) => p > 0)).toBe(true);
    expect(positions).toEqual(positions.toSorted((a, b) => a - b));
    expect(brief).toContain(plastic.verification);
    expect(brief.trimEnd().endsWith('https://example.test/#path=fix-plastic-3d')).toBe(true);

    const ru = formatRouteCodingBrief(plastic, core, 'ru', { pack: RU });
    expect(ru).toContain(RU.paths['fix-plastic-3d']?.verification);
    expect(ru).toContain(RU.paths['fix-plastic-3d']?.title ?? '∅');
    expect(formatRouteCodingBrief(plastic, [], 'en')).toBe('');
  });
});

describe('view URL state', () => {
  it.each(['routes', 'guide'] as const)('round-trips view=%s', (view) => {
    const state: UrlState = { view, path: 'fix-plastic-3d', lang: 'ru' };
    const encoded = encodeUrlState(state);
    expect(encoded).toContain(`view=${view}`);
    expect(decodeUrlState(encoded)).toEqual(state);
    expect(decodeUrlState(`#${encoded}`)).toEqual(state);
  });

  it('normalizes case, maps the retired reference view and drops unknown views', () => {
    expect(decodeUrlState('#view=GUIDE')).toEqual({ view: 'guide' });
    expect(decodeUrlState('#view=reference')).toEqual({ view: 'guide' });
    expect(decodeUrlState('#view=lab&term=fresnel')).toEqual({ term: 'fresnel' });
    expect(encodeUrlState({ view: 'bogus' as UrlState['view'] })).toBe('');
  });

  it.each([...LOCALES])('round-trips lang=%s', (lang) => {
    expect(decodeUrlState(encodeUrlState({ term: 'fresnel', lang }))).toEqual({
      term: 'fresnel',
      lang,
    });
  });
});

// ─── i18n ───────────────────────────────────────────────────────────────────

/** Leaf paths of a nested copy object; plural objects count as one leaf. */
function uiShape(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null) return [prefix];
  const record = value as Record<string, unknown>;
  if (typeof record.other === 'string') return [prefix];
  return Object.entries(record).flatMap(([k, v]) => uiShape(v, prefix ? `${prefix}.${k}` : k));
}

describe('locale metadata', () => {
  it('lists the 8 locales in neutral global order, without flags', () => {
    expect([...LOCALES]).toEqual(['en', 'zh', 'ja', 'es', 'ko', 'fr', 'de', 'ru']);
    expect(LOCALES_META.map((m) => m.code)).toEqual([...LOCALES]);
    for (const meta of LOCALES_META) {
      expect(meta.short).toBe(meta.code.toUpperCase());
      expect(meta.nativeName.trim()).not.toBe('');
      expect(LOCALE_META[meta.code]).toBe(meta);
      // Regional-indicator pairs are flag emoji: languages are not countries.
      expect(`${meta.nativeName}${meta.englishName}`).not.toMatch(/[\u{1F1E6}-\u{1F1FF}]/u);
      expect(() => new Intl.PluralRules(meta.bcp47)).not.toThrow();
    }
    expect(new Set(LOCALES_META.map((m) => m.nativeName)).size).toBe(8);
  });
});

describe('locale loader', () => {
  it('serves English synchronously from the main bundle', () => {
    expect(getCachedLocalePack('en')).toBe(EN_PACK);
    expect(EN_PACK.ui).toBe(EN_UI);
  });

  it.each(LOCALES.filter((l) => l !== 'en'))(
    'lazy-loads %s once and completes every UI key from English',
    async (locale: Locale) => {
      const first = loadLocalePack(locale);
      expect(loadLocalePack(locale)).toBe(first);
      const pack = await first;
      expect(pack.locale).toBe(locale);
      expect(getCachedLocalePack(locale)).toBe(pack);
      expect(await loadLocalePack(locale)).toBe(pack);
      expect(getLoadedLocalePacks()).toContain(pack);
      expect(uiShape(pack.ui).toSorted()).toEqual(uiShape(EN_UI).toSorted());
      expect(pack.ui.routes.title.trim()).not.toBe('');
    },
  );

  it('fills what a pack leaves out from English', () => {
    const pack = completeLocalePack({
      locale: 'ja',
      ui: { routes: { title: 'レシピ' } },
      domains: {},
      terms: {},
      specimens: {},
      paths: {},
      faults: {},
    });
    expect(pack.ui.routes).toEqual({ ...EN_UI.routes, title: 'レシピ' });
  });
});

describe('locale packs', () => {
  it.each(LOCALES.filter((l) => l !== 'en'))(
    '%s only uses known keys and placeholders',
    async (locale) => {
      const mod = await import(`@deepvocab/core/i18n/locales/${locale}`);
      const errors = validateLocalePack(
        mod.localePack,
        DOMAINS,
        GUIDED_PATHS,
        SPECIMEN_CATALOG,
        FAULTS,
      );
      expect(errors, formatDatasetErrors(errors)).toEqual([]);
    },
  );

  it.each(LOCALES.filter((l) => l !== 'en'))(
    '%s translates 100% of terms, specimens, Studio3D labels, recipes, faults and domains',
    async (locale) => {
      const pack = await loadLocalePack(locale);
      const gaps: string[] = [];
      const need = (value: string | undefined, where: string) => {
        if (!value?.trim()) gaps.push(where);
      };
      for (const t of ALL_TERMS) {
        const c = pack.terms[t.id as keyof typeof pack.terms];
        for (const key of [
          'label',
          'summary',
          'explanation',
          'promptFragment',
          'pitfall',
        ] as const) {
          need(c?.[key], `terms.${t.id}.${key}`);
        }
        need(c?.naiveVsCraft?.naive, `terms.${t.id}.naive`);
        need(c?.naiveVsCraft?.craft, `terms.${t.id}.craft`);
        if (!c?.insteadOf?.length) gaps.push(`terms.${t.id}.insteadOf`);
        const r = tTerm(t, pack);
        expect(r.localized, `${locale}:${t.id}`).toBe(true);
        expect(r.term, `${locale}:${t.id}`).toBe(t.term); // canonical names stay English
      }
      for (const s of SPECIMEN_CATALOG) {
        const sc = pack.specimens[s.id];
        const r = tSpecimen(s, pack);
        for (const key of ['title', 'subtitle', 'physicsNote'] as const) {
          need(sc?.[key], `specimens.${s.id}.${key}`);
        }
        if (isStudio3DSpecimen(s.id)) {
          need(sc?.beforeLabel, `specimens.${s.id}.beforeLabel`);
          need(sc?.afterLabel, `specimens.${s.id}.afterLabel`);
          need(sc?.sliderLabels?.a, `specimens.${s.id}.sliderLabels.a`);
          need(sc?.sliderLabels?.b, `specimens.${s.id}.sliderLabels.b`);
        }
        expect(r.id).toBe(s.id);
      }
      for (const p of GUIDED_PATHS) {
        const c = pack.paths[p.id as keyof typeof pack.paths];
        for (const key of [
          'title',
          'subtitle',
          'symptom',
          'imagePrompt',
          'verification',
        ] as const) {
          need(c?.[key], `paths.${p.id}.${key}`);
        }
        for (const step of tPath(p, pack).steps ?? []) {
          const note = c?.steps?.[step.termId as keyof NonNullable<typeof c.steps>];
          need(note?.why, `paths.${p.id}.steps.${step.termId}.why`);
          need(note?.lookFor, `paths.${p.id}.steps.${step.termId}.lookFor`);
        }
      }
      for (const f of FAULTS)
        need(pack.faults[f.id as keyof typeof pack.faults]?.phrase, `faults.${f.id}`);
      for (const d of DOMAINS) {
        const c = pack.domains[d.id as keyof typeof pack.domains];
        need(c?.name, `domains.${d.id}.name`);
        for (const cat of d.categories) need(c?.categories?.[cat.id]?.name, `categories.${cat.id}`);
      }
      for (const key of Object.keys(EN_UI.ab) as (keyof typeof EN_UI.ab)[]) {
        need(pack.ui.ab[key], `ui.ab.${key}`);
      }
      expect(gaps, `${locale} gaps`).toEqual([]);
    },
  );

  it('resolves per field with English fallback', () => {
    const fresnel = term('fresnel');
    expect(tTerm(fresnel).label).toBeUndefined();
    expect(tTerm(fresnel)).toMatchObject({ summary: fresnel.summary, localized: false });
    expect(tTerm(fresnel, EN_PACK).label).toBeUndefined();
    const partial = { ...RU, terms: { fresnel: { summary: 'Только кратко.' } } };
    const r = tTerm(fresnel, partial);
    expect(r.summary).toBe('Только кратко.');
    expect(r.promptFragment).toBe(fresnel.promptFragment);
    expect(r.label).toBeUndefined();
    const plastic = FAULTS.find((f) => f.id === 'plastic')!;
    expect(tFault(plastic, RU).phrase).toBe(RU.faults.plastic?.phrase);
    expect(tFault(plastic).phrase).toBe(plastic.phrase);
  });
});
