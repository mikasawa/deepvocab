/**
 * Generates the static "Use with your agent" assets from the live dataset:
 *
 *   apps/web/public/vocab.json — v2 dataset (CLI + MCP data source)
 *   apps/web/public/SKILL.md   — the agent skill, with its files in `references/`
 *   skills/deepvocab/          — the same skill, where `npx skills add` looks for it
 *   apps/web/public/llms.txt   — LLM-indexable site overview
 *
 * Zero dependencies — runs on plain Node 22.15+ / 24 (native type stripping):
 *
 *   node scripts/generate-agent-assets.ts [--out apps/web/public] [--base-url <url>]
 *
 * Output is deterministic: if the dataset is unchanged, `generatedAt` from the
 * previous `vocab.json` is kept. `SOURCE_DATE_EPOCH` (seconds) pins it explicitly.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { ROOT } from './core-loader.ts';
import type { SharePage } from '../packages/core/src/data/share.ts';
import type { AnyPack, LocaleContent } from '../packages/core/src/i18n/types.ts';
import type {
  DomainDefinition,
  Fault,
  GuidedPath,
  Locale,
  PresentationKind,
  SpecimenMeta,
  TermPresentation,
  VocabTerm,
} from '../packages/core/src/types/vocab.ts';

const WEB_PUBLIC = path.join(ROOT, 'apps', 'web', 'public');
const REPO_SKILL = path.join(ROOT, 'skills', 'deepvocab');

// ─── CLI args ───────────────────────────────────────────────────────────────

interface Options {
  outDir: string;
  baseUrl: string;
}

function parseArgs(argv: readonly string[], defaultBaseUrl: string): Options {
  let outDir = WEB_PUBLIC;
  let baseUrl = process.env.DEEPVOCAB_BASE_URL ?? defaultBaseUrl;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = argv[i + 1];
    if ((arg === '--out' || arg === '--base-url') && next === undefined) {
      throw new Error(`${arg} requires a value`);
    }
    if (arg === '--out' && next !== undefined) {
      outDir = path.resolve(next);
      i++;
    } else if (arg === '--base-url' && next !== undefined) {
      baseUrl = next;
      i++;
    } else if (arg === '--help' || arg === '-h') {
      process.stdout.write(
        'Usage: node scripts/generate-agent-assets.ts [--out <dir>] [--base-url <url>]\n',
      );
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return { outDir, baseUrl: baseUrl.replace(/\/+$/, '') };
}

// ─── Builders ───────────────────────────────────────────────────────────────

interface Dataset {
  defaultBaseUrl: string;
  domains: readonly DomainDefinition[];
  terms: readonly VocabTerm[];
  specimens: readonly SpecimenMeta[];
  paths: readonly GuidedPath[];
  faults: readonly Fault[];
  locales: readonly Locale[];
  packs: readonly AnyPack[];
  routePromptBudget: readonly [number, number];
  presentationOf: (term: VocabTerm) => TermPresentation;
  countPresentations: (
    terms: readonly Pick<VocabTerm, 'specimenId'>[],
  ) => Record<PresentationKind, number>;
  oneLine: (text: string) => string;
  sharePath: (page: SharePage) => string;
}

function termUrl(baseUrl: string, sharePath: Dataset['sharePath'], id: string): string {
  return `${baseUrl}/${sharePath({ kind: 'term', id })}`;
}

function buildVocab(data: Dataset, baseUrl: string) {
  const categoryCount = data.domains.reduce((n, d) => n + d.categories.length, 0);
  const domains = data.domains.map((d) => ({
    id: d.id,
    name: d.name,
    shortName: d.shortName,
    tagline: d.tagline,
    termCount: d.terms.length,
    url: `${baseUrl}/#domain=${d.id}`,
    categories: d.categories
      .toSorted((a, b) => a.order - b.order)
      .map((c) => ({
        id: c.id,
        name: c.name,
        description: c.description,
        order: c.order,
        termCount: d.terms.filter((t) => t.categoryId === c.id).length,
      })),
  }));
  const specimens = data.specimens.map((s) => ({
    id: s.id,
    termId: s.termId,
    domainId: s.domainId,
    title: s.title,
    subtitle: s.subtitle,
    physicsNote: s.physicsNote,
    url: termUrl(baseUrl, data.sharePath, s.termId),
  }));
  const paths = data.paths.map((p) => ({
    id: p.id,
    featured: p.featured === true,
    title: p.title,
    subtitle: p.subtitle,
    symptom: p.symptom ?? null,
    beforeLabel: p.beforeLabel ?? null,
    afterLabel: p.afterLabel ?? null,
    domainIds: p.domainIds,
    estimatedMinutes: p.estimatedMinutes,
    termIds: p.termIds,
    coreTermIds: p.coreTermIds ?? null,
    coverSpecimenId: p.coverSpecimenId ?? null,
    steps: (p.steps ?? []).map((s) => ({
      termId: s.termId,
      why: s.why,
      lookFor: s.lookFor,
      optional: s.optional === true,
    })),
    imagePrompt: p.imagePrompt ?? null,
    verification: p.verification ?? null,
    url: `${baseUrl}/${data.sharePath({ kind: 'recipe', id: p.id })}`,
  }));
  const faults = data.faults.map((f) => ({
    id: f.id,
    phrase: f.phrase,
    termIds: f.termIds,
    recommendedPathId: f.recommendedPathId ?? null,
  }));
  const terms = data.terms.map((t) => ({
    id: t.id,
    term: t.term,
    aliases: t.aliases ?? [],
    domainId: t.domainId,
    categoryId: t.categoryId,
    level: t.level,
    summary: t.summary,
    explanation: t.explanation,
    naiveVsCraft: t.naiveVsCraft,
    insteadOf: t.insteadOf,
    promptFragment: t.promptFragment,
    imagePrompt: t.imagePrompt ?? null,
    triggerHighlight: t.triggerHighlight ?? null,
    pitfall: t.pitfall,
    relatedIds: t.relatedIds,
    specimenId: t.specimenId,
    visual: data.presentationOf(t),
    tags: t.tags ?? [],
    url: termUrl(baseUrl, data.sharePath, t.id),
  }));
  const presCounts = data.countPresentations(data.terms);
  const scenes3d = presCounts['3d'];
  const labs = presCounts.lab;
  // Content overlays only (UI chrome is the web app's business), in neutral global order.
  const locales: Partial<Record<Locale, LocaleContent>> = Object.fromEntries(
    data.packs
      .filter((p) => p.locale !== 'en')
      .map((p) => [
        p.locale,
        {
          terms: p.terms,
          domains: p.domains,
          specimens: p.specimens,
          paths: p.paths,
          faults: p.faults,
        },
      ]),
  );
  return {
    counts: {
      terms: terms.length,
      domains: domains.length,
      categories: categoryCount,
      specimens: specimens.length,
      paths: paths.length,
      languages: data.locales.length,
    },
    presentation: {
      interactive: scenes3d + labs,
      scenes3d,
      labs,
      featuredPaths: paths.filter((p) => p.featured).length,
      routePromptBudget: data.routePromptBudget,
    },
    languages: data.locales,
    domains,
    specimens,
    paths,
    faults,
    terms,
    locales,
  };
}

type VocabBody = ReturnType<typeof buildVocab>;

function resolveGeneratedAt(vocabPath: string, contentHash: string): string {
  const epoch = process.env.SOURCE_DATE_EPOCH;
  if (epoch !== undefined && /^\d+$/.test(epoch)) {
    return new Date(Number(epoch) * 1000).toISOString();
  }
  if (existsSync(vocabPath)) {
    try {
      const previous: unknown = JSON.parse(readFileSync(vocabPath, 'utf8'));
      if (
        typeof previous === 'object' &&
        previous !== null &&
        'contentHash' in previous &&
        'generatedAt' in previous &&
        previous.contentHash === contentHash &&
        typeof previous.generatedAt === 'string'
      ) {
        return previous.generatedAt;
      }
    } catch {
      // Corrupt previous file: regenerate with a fresh timestamp.
    }
  }
  return new Date().toISOString();
}

/** The skill's reference files: which categories each one holds. A new category must be placed here. */
const SKILL_FILES: readonly { file: string; title: string; categories: readonly string[] }[] = [
  {
    file: 'light-and-shadow',
    title: 'Light and shadow',
    categories: ['lighting-gi', 'shadows-occlusion', 'atmosphere-sky'],
  },
  {
    file: 'materials-and-shape',
    title: 'Materials, reflections and shape',
    categories: ['pbr-materials', 'reflections', 'geometry-culling', 'water'],
  },
  {
    file: 'camera-and-composition',
    title: 'Camera and composition',
    categories: ['post-camera', 'composition'],
  },
  {
    file: 'interface-look',
    title: 'Interface: layout, type and color',
    categories: [
      'layout-geometry',
      'hierarchy-contrast',
      'typography-rhythm',
      'surfaces-color',
      'interaction-systems',
    ],
  },
  {
    file: 'interface-structure',
    title: 'Interface: structure, mistakes and states',
    categories: ['structure-findability', 'mistake-proofing'],
  },
  {
    file: 'motion',
    title: 'Motion and character animation',
    categories: ['physics-curves', 'interruptibility-input', 'character-animation'],
  },
  {
    file: 'games',
    title: 'Games: feel, spaces and rules',
    categories: [
      'controls-kinesthetics',
      'impact-camera',
      'world-building-kits',
      'space-wayfinding',
      'rules-fairness',
    ],
  },
  { file: 'sound', title: 'Sound', categories: ['spatial-acoustics', 'mix-dynamics'] },
];

/** Complaints too broad for one word: what to look for, and the word it points to. */
const BROAD_COMPLAINTS: readonly { says: string; look: readonly (readonly [string, string])[] }[] =
  [
    {
      says: '“make it more realistic”, “looks CG”',
      look: [
        ['things do not sit on the ground', 'contact-shadows'],
        ['every surface shines the same way', 'microfacet-roughness'],
        ['corners are knife-sharp', 'bevel-edges'],
        ['the light comes from nowhere', 'motivated-lighting'],
      ],
    },
    {
      says: '“too flat”',
      look: [
        ['both sides of the subject are equally bright', 'negative-fill'],
        ['the subject melts into a dark background', 'rim-light'],
        ['creases and corners do not darken', 'gtao'],
        ['cards and panels all sit on one level', 'tonal-layering'],
      ],
    },
    {
      says: '“feels floaty”',
      look: [
        ['hits have no weight', 'hitstop'],
        ['jumps at an edge do not register', 'coyote-time'],
        ['things glide on a timer', 'spring-damper'],
        ['an object hovers above the floor', 'contact-shadows'],
      ],
    },
    {
      says: '“looks cluttered”, “looks like a template”',
      look: [
        ['everything is equally loud', 'visual-hierarchy'],
        ['boxes and borders everywhere', 'tonal-layering'],
        ['too many badges and colors', 'dark-cockpit'],
      ],
    },
    {
      says: '“sounds muddy”',
      look: [
        ['music covers the voice', 'sidechain-ducking'],
        ['a radio or band inside the scene got muddy when reverb was added', 'worldizing'],
      ],
    },
  ];

/** The skill as files: a short `SKILL.md` to find the word, and one reference file per subject. */
function buildSkill(
  vocab: VocabBody,
  baseUrl: string,
  oneLine: (text: string) => string,
): Record<string, string> {
  const groups = SKILL_FILES.map((group) => ({
    ...group,
    terms: vocab.terms.filter((t) => group.categories.includes(t.categoryId)),
  }));
  const placed = groups.reduce((n, g) => n + g.terms.length, 0);
  if (placed !== vocab.terms.length) {
    const known = new Set(SKILL_FILES.flatMap((g) => g.categories));
    const lost = vocab.terms.filter((t) => !known.has(t.categoryId)).map((t) => t.categoryId);
    throw new Error(`SKILL_FILES has no single place for: ${[...new Set(lost)].join(', ')}`);
  }
  const nameOf = (id: string) => {
    const term = vocab.terms.find((t) => t.id === id);
    if (!term) throw new Error(`BROAD_COMPLAINTS names an unknown word: ${id}`);
    return term.term;
  };

  const index = groups.map((g) =>
    [
      `### [${g.title}](references/${g.file}.md)`,
      '',
      ...g.terms.map((t) => `- **${t.term}**: ${t.insteadOf.map(oneLine).join('; ')}`),
    ].join('\n'),
  );
  const broad = BROAD_COMPLAINTS.map(
    (c) => `- ${c.says}: ${c.look.map(([sign, id]) => `${sign} → ${nameOf(id)}`).join('; ')}`,
  );

  const files: Record<string, string> = {
    'SKILL.md': `---
name: deepvocab
description: >-
  Finds the exact word for what looks, feels or sounds wrong in 3D, images, video, interfaces,
  animation, games and audio, with the numbers to use and the mistake to avoid. Use when the user
  describes a flaw without knowing its cause, such as "looks plastic", "too flat", "feels floaty",
  "make it pop", "the counter jitters", "users keep entering it wrong" or "the music drowns out the
  voice", or asks for "more realistic" or "more polished", in code or in an image or video prompt.
  Not for routine features or bugs whose cause is already known.
---

# DeepVocab

The user sees that something is wrong and has no word for it. Find the word, fix that one thing, and tell them what it is called.

1. Look at the work first if you can: the code, the picture, the running page. The same complaint can have different causes.
2. Find the complaint in the lists below. Match the meaning, because people say it in their own words. Take one word for each separate complaint. If nothing fits, solve it without this skill.
3. Open the file linked above that word and read its entry.
   - **Code** is for code, shaders, CSS and audio. The numbers are starting points; values the project already uses come first.
   - **Prompt** is for an image or video model. Fit it to the user's scene and keep the rest of their prompt. Words that a picture cannot show have none.
   - **Right** is what it looks like when it works. **Avoid** is the usual mistake.
4. Change only what the complaint is about, then compare before and after with **Right** and **Avoid**.
5. In your answer, name the word in English, whatever language you are speaking, so the user can ask for it next time. If they want to see what it means, link its page.

## Broad complaints

These can mean several things. Pick by what you see.

${broad.join('\n')}

## Find the word

${index.join('\n\n')}
`,
  };
  for (const g of groups) {
    files[`references/${g.file}.md`] = `# ${g.title}

${g.terms
  .map((t) =>
    [
      `## ${t.term}`,
      '',
      oneLine(t.summary),
      '',
      `- **Code:** ${oneLine(t.promptFragment)}`,
      ...(t.imagePrompt ? [`- **Prompt:** ${oneLine(t.imagePrompt)}`] : []),
      `- **Right:** ${oneLine(t.naiveVsCraft.craft)}`,
      `- **Avoid:** ${oneLine(t.pitfall)}`,
      `- **Page:** ${baseUrl}/t/${t.id}/`,
    ].join('\n'),
  )
  .join('\n\n')}
`;
  }
  return files;
}

/**
 * Writes the skill into `dir`. In our own two folders the old reference files go first, so a renamed
 * one does not stay behind. A folder given with `--out` may hold other people's files: nothing there
 * is deleted.
 */
function writeSkill(dir: string, files: Record<string, string>): void {
  if (dir === WEB_PUBLIC || dir === REPO_SKILL) {
    rmSync(path.join(dir, 'references'), { recursive: true, force: true });
  }
  mkdirSync(path.join(dir, 'references'), { recursive: true });
  for (const [file, text] of Object.entries(files)) writeFileSync(path.join(dir, file), text);
}

function buildLlmsTxt(
  vocab: VocabBody,
  baseUrl: string,
  oneLine: (text: string) => string,
): string {
  const c = vocab.counts;
  const terms = new Map(vocab.terms.map((t) => [t.id, t]));
  const lines = [
    '# DeepVocab',
    '',
    `> A dictionary of ${c.terms} craft words for 3D and images, interfaces, game feel, motion and sound. Search by what looks wrong ("looks plastic", "feels floaty") and get the exact word, a line for the prompt and the usual mistake. Every word has a live before and after. Free, no account, ${c.languages} languages.`,
    '',
    '## For agents',
    '',
    `- [SKILL.md](${baseUrl}/SKILL.md): finds the word for a complaint and links the file with the details. Read this one first.`,
    `- [vocab.json](${baseUrl}/vocab.json): the full data in ${c.languages} languages. Large, for programs rather than for reading.`,
    '',
    '## Fix-it Recipes',
    '',
    ...vocab.paths.map((p) => {
      const core = p.coreTermIds ?? p.termIds;
      const symptom = p.symptom ? ` “${oneLine(p.symptom)}” →` : '';
      const flag = p.featured ? ' · featured' : '';
      return `- [${p.title}](${p.url}) (\`${p.id}\`${flag}):${symptom} ${core.join(', ')}`;
    }),
    '',
    '## Real-time 3D scenes',
    '',
    ...vocab.specimens
      .filter((s) => terms.get(s.termId)?.visual.kind === '3d')
      .map((s) => `- [${s.title}](${s.url}): ${oneLine(s.subtitle)}`),
    '',
    '## Live labs',
    '',
    ...vocab.specimens
      .filter((s) => terms.get(s.termId)?.visual.kind === 'lab')
      .map((s) => `- [${s.title}](${s.url}): ${oneLine(s.subtitle)}`),
    '',
    '## Domains',
    '',
    ...vocab.domains.map(
      (d) =>
        `- [${d.name}](${d.url}): ${d.termCount} terms, ${d.categories.length} categories — ${oneLine(d.tagline)}`,
    ),
    '',
  ];
  return lines.join('\n');
}

// ─── Main ───────────────────────────────────────────────────────────────────

async function loadDataset(): Promise<Dataset> {
  const domainsModule = await import('../packages/core/src/data/domains/index.ts');
  const pathsModule = await import('../packages/core/src/data/paths.ts');
  const specimensModule = await import('../packages/core/src/data/specimens.ts');
  const presentationModule = await import('../packages/core/src/data/presentation.ts');
  const shareModule = await import('../packages/core/src/data/share.ts');
  const faultsModule = await import('../packages/core/src/data/faults.ts');
  const promptPackModule = await import('../packages/core/src/lib/prompt-pack.ts');
  const sharedModule = await import('../packages/core/src/lib/shared.ts');
  const vocabModule = await import('../packages/core/src/types/vocab.ts');
  const packs = await Promise.all(
    vocabModule.LOCALES.filter((code) => code !== 'en').map(async (code) => {
      const mod: { localePack: AnyPack } = await import(
        `../packages/core/src/i18n/locales/${code}.ts`
      );
      return mod.localePack;
    }),
  );
  return {
    defaultBaseUrl: sharedModule.DEFAULT_PUBLIC_URL,
    domains: domainsModule.DOMAINS,
    terms: domainsModule.ALL_TERMS,
    specimens: specimensModule.SPECIMEN_CATALOG,
    paths: pathsModule.GUIDED_PATHS,
    faults: faultsModule.FAULTS,
    locales: vocabModule.LOCALES,
    packs,
    routePromptBudget: promptPackModule.ROUTE_PROMPT_BUDGET,
    presentationOf: (term) =>
      presentationModule.getTermPresentation({ specimenId: term.specimenId }),
    countPresentations: presentationModule.countPresentations,
    oneLine: sharedModule.oneLine,
    sharePath: shareModule.sharePath,
  };
}

async function main(): Promise<void> {
  const data = await loadDataset();
  const options = parseArgs(process.argv.slice(2), data.defaultBaseUrl);
  const body = buildVocab(data, options.baseUrl);
  const contentHash = createHash('sha256').update(JSON.stringify(body)).digest('hex').slice(0, 16);
  const vocabPath = path.join(options.outDir, 'vocab.json');
  const vocab = {
    version: 2,
    generatedAt: resolveGeneratedAt(vocabPath, contentHash),
    contentHash,
    baseUrl: options.baseUrl,
    ...body,
  };

  mkdirSync(options.outDir, { recursive: true });
  writeFileSync(vocabPath, `${JSON.stringify(vocab)}\n`);
  writeSkill(options.outDir, buildSkill(body, options.baseUrl, data.oneLine));
  // People install this copy from the repository, so it links the public site whatever is deployed.
  if (options.outDir === WEB_PUBLIC) {
    writeSkill(REPO_SKILL, buildSkill(body, data.defaultBaseUrl, data.oneLine));
  }
  writeFileSync(
    path.join(options.outDir, 'llms.txt'),
    buildLlmsTxt(body, options.baseUrl, data.oneLine),
  );

  const c = body.counts;
  const v = body.presentation;
  process.stderr.write(
    `deepvocab: wrote vocab.json, SKILL.md, llms.txt → ${options.outDir} ` +
      `(${c.terms} terms = ${v.scenes3d} real-time 3D + ${v.labs} labs, ${c.domains} domains, ` +
      `${c.paths} recipes, ${c.languages} languages)\n`,
  );
}

main().catch((error: unknown) => {
  process.stderr.write(`deepvocab: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
});
