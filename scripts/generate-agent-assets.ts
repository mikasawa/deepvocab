/**
 * Generates the static "Use with your agent" assets from the live dataset:
 *
 *   apps/web/public/vocab.json — v2 dataset (CLI + MCP data source)
 *   apps/web/public/SKILL.md   — Claude Code / Codex / Cursor skill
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
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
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

// ─── CLI args ───────────────────────────────────────────────────────────────

interface Options {
  outDir: string;
  baseUrl: string;
}

function parseArgs(argv: readonly string[], defaultBaseUrl: string): Options {
  let outDir = path.join(ROOT, 'apps', 'web', 'public');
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
  routeCoreTermIds: (path: Pick<GuidedPath, 'termIds' | 'coreTermIds'>, max?: number) => string[];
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

function buildSkill(
  vocab: VocabBody,
  oneLine: (text: string) => string,
  routeCoreTermIds: Dataset['routeCoreTermIds'],
): string {
  const mdCell = (text: string) => oneLine(text).replace(/\|/g, '\\|');
  const [budgetMin, budgetMax] = vocab.presentation.routePromptBudget;
  const termById = new Map(vocab.terms.map((t) => [t.id, t]));

  const symptomRows = vocab.faults
    .filter((f) => f.recommendedPathId !== null)
    .map((f) => {
      const levers = f.termIds
        .map((id) => termById.get(id)?.term)
        .filter((x): x is string => Boolean(x))
        .join(', ');
      return `| "${mdCell(f.phrase)}" | \`${f.recommendedPathId}\` | ${mdCell(levers)} |`;
    });

  const recipeBlocks = vocab.paths.map((p) => {
    const coreIds = routeCoreTermIds(
      { termIds: p.termIds, coreTermIds: p.coreTermIds ?? undefined },
      budgetMax,
    );
    const coreNames = coreIds.map((id) => termById.get(id)?.term ?? id).join(' → ');
    const optionalIds = p.termIds.filter((id) => !coreIds.includes(id));
    const optionalNote = optionalIds.length
      ? ` *(optional: ${optionalIds.map((id) => termById.get(id)?.term ?? id).join(', ')})*`
      : '';
    return [
      `### \`${p.id}\` — ${oneLine(p.symptom ?? p.title)}`,
      `- **Apply in order (${coreIds.length} core):** ${coreNames}${optionalNote}`,
      ...(p.verification ? [`- **Verify:** ${oneLine(p.verification)}`] : []),
    ].join('\n');
  });

  const domainTables = vocab.domains.map((d) => {
    const rows = vocab.terms
      .filter((t) => t.domainId === d.id)
      .map((t) => {
        const symptoms = t.insteadOf.slice(0, 2).join('; ');
        return `| **${mdCell(t.term)}** (\`${t.id}\`) | ${mdCell(symptoms)} | ${mdCell(t.promptFragment)} | ${mdCell(t.pitfall)} |`;
      });
    return [
      `### ${d.name} (\`${d.id}\`)`,
      '',
      '| Lever | Symptom | Exact trigger & mechanism | Pitfall — never do this |',
      '| --- | --- | --- | --- |',
      ...rows,
    ].join('\n');
  });

  return `---
name: deepvocab
description: >-
  Replace vague visual, 3D, UI, typography, motion, game-feel, and audio feedback with exact
  physical, optical, perceptual, and acoustic craft mechanisms. Activate whenever the user says
  something "looks plastic", "too flat", "too CG", "feels floaty", "looks like an AI template",
  "dark mode feels harsh", "animations glitch", or "sounds muddy"; when building 3D scenes,
  shaders, UI systems, interactive animations, game feel, or Web Audio from scratch; when
  reviewing visual or interaction polish; or when writing image/video generation prompts.
---

# DeepVocab — Craft Precision Protocol

Never iterate with vague adjectives ("more realistic", "cleaner", "smoother", "more tactile").
Diagnose the exact physical, optical, perceptual, or acoustic mechanism behind the flaw, apply a
focused set of levers with real math or observable cues, and verify against each lever's failure
mode before finishing.

## Execution protocol

1. **Diagnose before editing or prompting.** Map the complaint or brief to **1 surgical lever**
   (single flaw) or **1 Fix-it Recipe** below (multi-layer flaw).
2. **Pair craft mechanisms with concrete art direction.** DeepVocab supplies physical, optical,
   perceptual, and acoustic mechanisms — never era, place, or worldbuilding lore. For scenes and
   environments, pair **1 concrete paragraph of subject/era/material specifics** with **1 surgical
   lever** or **1 Fix-it Recipe (${budgetMin}–${budgetMax} levers)**.
3. **Enforce the ${budgetMin}–${budgetMax} lever budget.** Never dump 10+ techniques into one pass
   or prompt — overstuffed instructions collapse into generic averages. Apply one focused round,
   verify, then layer more only if a specific defect remains.
4. **Separate CODE vs IMAGE / VIDEO strictly:**
   - **Code, shaders, CSS, Web Audio:** Implement real physics, perceptual formulas, and explicit
     numeric parameters from the lever's trigger. Never fake mechanisms with static gradients,
     uniform grunge noise, or fixed non-interruptible timers.
   - **Image / video prompts:** Describe only *observable* light, material behavior, optics, and
     composition. Never leak shader math, CSS properties, or DSP jargon (\`GGX\`, \`F0\`, \`OKLCH\`,
     \`BiquadFilter\`, \`r_inner\`) into visual generation prompts.
5. **Run the Pitfall Gate before declaring done.** Check every applied lever against its pitfall
   column below and inspect the Fix-it Recipe's **Verify** criterion on the same frame/state before
   and after.
6. **Keep canonical craft terms in English.** Communicate in the user's language, but keep
   canonical term names (\`Concentric Border Radius\`, \`Sidechain Ducking\`, \`Rim Light\`) in
   English in code, prompts, and summaries so every model recognizes them.

## Symptom → Fix-it Recipe router

| User complaint | Start with recipe | Key levers |
| --- | --- | --- |
${symptomRows.join('\n')}

## Fix-it Recipes

${recipeBlocks.join('\n\n')}

## Craft Lever Reference (${vocab.counts.terms} levers)

Use directly with zero external tools. Each row gives the canonical lever, the vague symptom it
replaces, the exact mechanism to implement, and the failure mode to block.

${domainTables.join('\n\n')}

## Optional CLI / MCP lookup

This skill works 100% standalone with zero tool calls. If the \`deepvocab\` MCP server is connected
or \`deepvocab\` is available and you want a ready-made \`--format image\` prompt anchored to
a subject, a full \`coding-brief\`, or localized copy:

- **MCP server (SDK v2, stdio & Streamable HTTP):** \`deepvocab mcp\` (or \`--http --port 3847\`) — works in Claude Code, Codex CLI, Cursor, VS Code (Copilot), Gemini CLI, OpenCode, Windsurf, Zed, and any MCP client.
- **MCP tools (8, read-only, Zod v4 structured):** \`get_trigger_phrase(query, mode)\` · \`translate_symptom(symptom)\` · \`list_paths(pathId, format, subject)\` · \`audit_prompt(text, mode)\` · \`get_term(slug)\` · \`search_terms(query, domain, level)\` · \`compose_prompt_pack(termIds, format)\` · \`list_domains()\`
- **MCP resources, prompts & skills:** \`deepvocab://atlas/overview\` · \`deepvocab://terms/{slug}\` · \`deepvocab://paths/{id}/{format}\` · \`deepvocab://domains/{domainId}\` · prompts \`diagnose-and-fix\`, \`craft-review\`, \`image-prompt\`, \`coding-brief\`, \`audit-draft\` · MCP Skills extension \`skill://deepvocab/SKILL.md\`
- **CLI:** \`deepvocab phrase "<symptom>" [--mode code|image]\` · \`deepvocab path <id> --format image --subject "<scene>"\` · \`deepvocab audit "<draft>" [--mode code|image]\`
`;
}

function buildLlmsTxt(
  vocab: VocabBody,
  baseUrl: string,
  oneLine: (text: string) => string,
): string {
  const c = vocab.counts;
  const v = vocab.presentation;
  const [budgetMin, budgetMax] = v.routePromptBudget;
  const terms = new Map(vocab.terms.map((t) => [t.id, t]));
  const lines = [
    '# DeepVocab',
    '',
    `> Open-source, ${c.languages}-language craft instrument for precise AI prompts: ${c.terms} curated levers, every one interactive — ${v.scenes3d} real-time WebGL2 PBR 3D scenes + ${v.labs} real-math live labs across ${c.domains} domains. ${c.paths} Fix-it Recipes turn vague complaints ("looks plastic", "feels floaty") into a focused ${budgetMin}–${budgetMax} term prompt, an observable image prompt and a coding-agent brief. Fully static, no backend.`,
    '',
    '## Agent access',
    '',
    `- [SKILL.md](${baseUrl}/SKILL.md): Agent Skill (Claude Code, Codex, Cursor, Gemini CLI, VS Code, OpenCode) with the craft precision protocol and recipe router`,
    `- [vocab.json](${baseUrl}/vocab.json): full v2 dataset (terms, recipes, symptom→recipe faults, specimens, domains, ${c.languages}-language overlays)`,
    `- [deepvocab.mjs](${baseUrl}/agents/deepvocab.mjs) — use \`phrase\` (CLI) or \`get_trigger_phrase\` (MCP) for a one-line code or image prompt from a term or symptom. Use \`translate\` then \`path\` for multi-step fixes.`,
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
    routeCoreTermIds: sharedModule.routeCoreTermIds,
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
  writeFileSync(
    path.join(options.outDir, 'SKILL.md'),
    buildSkill(body, data.oneLine, data.routeCoreTermIds),
  );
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
