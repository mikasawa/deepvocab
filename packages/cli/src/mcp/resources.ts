import { tDomain, tTerm } from '@deepvocab/core/i18n/types';
import { PROMPT_PACK_RECOMMENDED_MAX } from '@deepvocab/core/lib/prompt-pack';
import { oneLine, routeCoreTermIds } from '@deepvocab/core/lib/shared';
import { LOCALES, isLocale, type Locale } from '@deepvocab/core/types';
import {
  ResourceNotFoundError,
  ResourceTemplate,
  type McpServer,
  type Variables,
} from '@modelcontextprotocol/server';
import { findTerm, oneOf, opDomains, opGet, opPaths } from '../operations';
import { renderPaths, renderTerm } from '../render';
import { PATH_FORMATS, type LoadedDataset, type PathFormat } from '../types';
import { completeTermSlug, rankCompletions } from './completions';
import { PUBLIC_CACHE_HINT } from './metadata';

export const RESOURCE_SCHEME = 'deepvocab://';

export function termResourceUri(slug: string, lang?: Locale): string {
  return lang && lang !== 'en'
    ? `${RESOURCE_SCHEME}terms/${encodeURIComponent(slug)}/${lang}`
    : `${RESOURCE_SCHEME}terms/${encodeURIComponent(slug)}`;
}

export function pathResourceUri(id: string, format?: PathFormat): string {
  return format && format !== 'route'
    ? `${RESOURCE_SCHEME}paths/${encodeURIComponent(id)}/${format}`
    : `${RESOURCE_SCHEME}paths/${encodeURIComponent(id)}`;
}

export function domainResourceUri(domainId: string): string {
  return `${RESOURCE_SCHEME}domains/${encodeURIComponent(domainId)}`;
}

function mdCell(text: string): string {
  return oneLine(text).replace(/\|/g, '\\|');
}

export function renderAtlasOverview(vocab: LoadedDataset): string {
  const [min, max] = vocab.routeBudget;
  const lines = [
    `# DeepVocab Atlas · ${vocab.terms.length} Craft Levers · ${vocab.domains.length} Domains · ${vocab.paths.length} Fix-it Recipes`,
    '',
    `Languages: ${LOCALES.join(', ')} · Focused prompt budget: ${min}–${max} levers (max ${PROMPT_PACK_RECOMMENDED_MAX}).`,
    '',
    '## Domains',
    '',
  ];
  for (const d of vocab.domains) {
    lines.push(
      `- **${d.name}** (\`${d.id}\`, ${d.terms.length} levers) — ${oneLine(d.tagline)} → \`${domainResourceUri(d.id)}\``,
    );
  }
  lines.push('', '## Fix-it Recipes', '');
  for (const p of vocab.paths) {
    const core = routeCoreTermIds(p, max);
    const star = p.featured ? '★ ' : '';
    lines.push(`- ${star}**${p.title}** (\`${p.id}\`) — ${oneLine(p.symptom ?? p.subtitle)}`);
    lines.push(`  Core (${core.length}): ${core.join(', ')} → \`${pathResourceUri(p.id)}\``);
  }
  return `${lines.join('\n')}\n`;
}

export function renderCraftProtocol(vocab: LoadedDataset): string {
  const [min, max] = vocab.routeBudget;
  const termById = new Map(vocab.terms.map((t) => [t.id, t]));
  const rows = vocab.faults
    .filter((f) => f.recommendedPathId)
    .map((f) => {
      const levers = f.termIds.map((id) => termById.get(id)?.term ?? id).join(', ');
      return `| "${mdCell(f.phrase)}" | \`${f.recommendedPathId}\` | ${mdCell(levers)} |`;
    });

  return [
    '# DeepVocab — Craft Precision Protocol',
    '',
    '1. **Diagnose before editing or prompting.** Map a single flaw to 1 surgical lever (`get_trigger_phrase`), or a multi-layer flaw to 1 Fix-it Recipe (`translate_symptom` → `list_paths`).',
    '2. **Pair craft mechanisms with concrete art direction.** DeepVocab supplies physical, optical, perceptual, and acoustic mechanisms — pair scenes with 1 concrete paragraph of subject, era, and material specifics.',
    `3. **Enforce the ${min}–${max} lever budget** (never exceed ${PROMPT_PACK_RECOMMENDED_MAX} levers in one pass).`,
    '4. **Separate CODE vs IMAGE / VIDEO strictly.** Code briefs use real math and parameters; image/video prompts describe only observable light, material, optical, and compositional cues (zero shader/CSS/DSP jargon).',
    '5. **Run `audit_prompt` and the Pitfall Gate** before finishing; verify on the same frame/state before and after.',
    '6. **Keep canonical craft terms in English** regardless of conversation language.',
    '',
    '## Symptom → Fix-it Recipe Router',
    '',
    '| Complaint | Recipe | Core levers |',
    '| --- | --- | --- |',
    ...rows,
    '',
  ].join('\n');
}

export function renderDomainReference(vocab: LoadedDataset, domainId: string): string | null {
  const domain = vocab.domains.find((d) => d.id === domainId);
  if (!domain) return null;
  const d = tDomain(domain);
  const rows = domain.terms.map((raw) => {
    const t = tTerm(raw);
    const symptoms = t.insteadOf.slice(0, 2).join('; ');
    return `| **${mdCell(t.term)}** (\`${t.id}\`) | ${mdCell(symptoms)} | ${mdCell(t.promptFragment)} | ${mdCell(t.pitfall)} |`;
  });
  return [
    `# ${d.name} (\`${d.id}\`) — ${domain.terms.length} Craft Levers`,
    '',
    oneLine(d.tagline),
    '',
    '| Lever | Symptom replaced | Exact trigger & mechanism | Pitfall — avoid |',
    '| --- | --- | --- | --- |',
    ...rows,
    '',
  ].join('\n');
}

function readVar(variables: Variables, key: string, uri: URL): string {
  const raw = variables[key];
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) throw new ResourceNotFoundError(uri.href, `Missing template variable "${key}"`);
  try {
    return decodeURIComponent(value);
  } catch {
    throw new ResourceNotFoundError(uri.href, `Malformed percent-encoding in "${key}"`);
  }
}

const completeLocale = (value: string) => rankCompletions(LOCALES, value);
const completePathFormat = (value: string) => rankCompletions(PATH_FORMATS, value);

export function registerResources(server: McpServer, getVocab: () => Promise<LoadedDataset>): void {
  // ─── Static atlas resources ─────────────────────────────────────────────
  server.registerResource(
    'atlas-overview',
    'deepvocab://atlas/overview',
    {
      title: 'DeepVocab Atlas Overview',
      description:
        'Compact index of every craft domain, lever and Fix-it Recipe, with the 3–6 lever budget.',
      mimeType: 'text/markdown',
      annotations: { audience: ['user', 'assistant'], priority: 0.9 },
      cacheHint: PUBLIC_CACHE_HINT,
    },
    async (uri) => ({
      contents: [
        { uri: uri.href, mimeType: 'text/markdown', text: renderAtlasOverview(await getVocab()) },
      ],
    }),
  );

  server.registerResource(
    'craft-precision-protocol',
    'deepvocab://atlas/protocol',
    {
      title: 'Craft Precision Protocol',
      description:
        'Execution protocol for AI agents: diagnosis, art-direction pairing, 3–6 lever budget, CODE vs IMAGE separation, Pitfall Gate, and symptom router.',
      mimeType: 'text/markdown',
      annotations: { audience: ['assistant'], priority: 0.85 },
      cacheHint: PUBLIC_CACHE_HINT,
    },
    async (uri) => ({
      contents: [
        { uri: uri.href, mimeType: 'text/markdown', text: renderCraftProtocol(await getVocab()) },
      ],
    }),
  );

  server.registerResource(
    'fix-it-recipes-index',
    'deepvocab://atlas/recipes',
    {
      title: 'Fix-it Recipes Index (JSON)',
      description:
        'Structured JSON index of all Fix-it Recipes with symptoms, ordered step IDs, and 3–6 core lever budgets.',
      mimeType: 'application/json',
      annotations: { audience: ['assistant'], priority: 0.8 },
      cacheHint: PUBLIC_CACHE_HINT,
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'application/json',
          text: `${JSON.stringify(opPaths(await getVocab(), {}), null, 2)}\n`,
        },
      ],
    }),
  );

  server.registerResource(
    'curated-faults-index',
    'deepvocab://atlas/faults',
    {
      title: 'Curated Symptom Faults (JSON)',
      description:
        'Structured JSON table mapping vague complaints ("looks plastic", "feels floaty") to core levers and Fix-it Recipes.',
      mimeType: 'application/json',
      annotations: { audience: ['assistant'], priority: 0.7 },
      cacheHint: PUBLIC_CACHE_HINT,
    },
    async (uri) => {
      const vocab = await getVocab();
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'application/json',
            text: `${JSON.stringify({ faults: vocab.faults }, null, 2)}\n`,
          },
        ],
      };
    },
  );

  server.registerResource(
    'domains-taxonomy',
    'deepvocab://atlas/domains',
    {
      title: 'Domains & Categories Taxonomy (JSON)',
      description:
        'Structured JSON taxonomy of all DeepVocab domains, categories, and lever counts.',
      mimeType: 'application/json',
      annotations: { audience: ['assistant'], priority: 0.6 },
      cacheHint: PUBLIC_CACHE_HINT,
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'application/json',
          text: `${JSON.stringify(opDomains(await getVocab()), null, 2)}\n`,
        },
      ],
    }),
  );

  // ─── RFC 6570 resource templates ────────────────────────────────────────
  const completeSlug = async (value: string) => completeTermSlug(await getVocab(), value);
  const completePathId = async (value: string) =>
    rankCompletions(
      (await getVocab()).paths.map((p) => p.id),
      value,
    );
  const completeDomainId = async (value: string) =>
    rankCompletions(
      (await getVocab()).domains.map((d) => d.id),
      value,
    );

  // Register `/json` before `/{lang}` so `deepvocab://terms/{slug}/json` matches deterministically.
  server.registerResource(
    'craft-term-json',
    new ResourceTemplate('deepvocab://terms/{slug}/json', {
      list: undefined,
      complete: { slug: completeSlug },
    }),
    {
      title: 'Craft Term Entry (JSON)',
      description: 'Machine-readable JSON payload for a single DeepVocab craft lever.',
      mimeType: 'application/json',
      annotations: { audience: ['assistant'], priority: 0.65 },
      cacheHint: PUBLIC_CACHE_HINT,
    },
    async (uri, variables) => {
      const vocab = await getVocab();
      const slug = readVar(variables, 'slug', uri);
      const rawTerm = findTerm(vocab, slug);
      if (!rawTerm) throw new ResourceNotFoundError(uri.href, `Unknown term "${slug}"`);
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'application/json',
            text: `${JSON.stringify(opGet(vocab, { slug: rawTerm.id, lang: 'en' }), null, 2)}\n`,
          },
        ],
      };
    },
  );

  server.registerResource(
    'craft-term-localized',
    new ResourceTemplate('deepvocab://terms/{slug}/{lang}', {
      list: undefined,
      complete: { slug: completeSlug, lang: completeLocale },
    }),
    {
      title: 'Localized Craft Term Card (Markdown)',
      description: `Craft term card localized in one of ${LOCALES.join(', ')} while preserving canonical English lever names.`,
      mimeType: 'text/markdown',
      annotations: { audience: ['user', 'assistant'], priority: 0.7 },
      cacheHint: PUBLIC_CACHE_HINT,
    },
    async (uri, variables) => {
      const vocab = await getVocab();
      const slug = readVar(variables, 'slug', uri);
      const lang = readVar(variables, 'lang', uri);
      const rawTerm = findTerm(vocab, slug);
      if (!rawTerm) throw new ResourceNotFoundError(uri.href, `Unknown term "${slug}"`);
      if (!isLocale(lang)) {
        throw new ResourceNotFoundError(
          uri.href,
          `Unsupported locale "${lang}" (valid: ${LOCALES.join(', ')})`,
        );
      }
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'text/markdown',
            text: renderTerm(opGet(vocab, { slug: rawTerm.id, lang })),
          },
        ],
      };
    },
  );

  server.registerResource(
    'craft-term',
    new ResourceTemplate('deepvocab://terms/{slug}', {
      list: undefined,
      complete: { slug: completeSlug },
    }),
    {
      title: 'Craft Term Card (Markdown)',
      description:
        'Full craft card for one lever: summary, mechanism, naive vs craft, symptoms replaced, prompt trigger, pitfall, and live specimen URL.',
      mimeType: 'text/markdown',
      annotations: { audience: ['user', 'assistant'], priority: 0.8 },
      cacheHint: PUBLIC_CACHE_HINT,
    },
    async (uri, variables) => {
      const vocab = await getVocab();
      const slug = readVar(variables, 'slug', uri);
      const rawTerm = findTerm(vocab, slug);
      if (!rawTerm) throw new ResourceNotFoundError(uri.href, `Unknown term "${slug}"`);
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'text/markdown',
            text: renderTerm(opGet(vocab, { slug: rawTerm.id, lang: 'en' })),
          },
        ],
      };
    },
  );

  server.registerResource(
    'fix-it-recipe-formatted',
    new ResourceTemplate('deepvocab://paths/{id}/{format}', {
      list: undefined,
      complete: { id: completePathId, format: completePathFormat },
    }),
    {
      title: 'Formatted Fix-it Recipe (Markdown)',
      description: `Direct recipe output in one format: ${PATH_FORMATS.join(', ')}.`,
      mimeType: 'text/markdown',
      annotations: { audience: ['assistant'], priority: 0.8 },
      cacheHint: PUBLIC_CACHE_HINT,
    },
    async (uri, variables) => {
      const vocab = await getVocab();
      const id = readVar(variables, 'id', uri);
      const rawFormat = readVar(variables, 'format', uri);
      if (!vocab.paths.some((p) => p.id === id)) {
        throw new ResourceNotFoundError(uri.href, `Unknown recipe "${id}"`);
      }
      const format = oneOf(PATH_FORMATS, rawFormat);
      if (!format) {
        throw new ResourceNotFoundError(
          uri.href,
          `Unsupported path format "${rawFormat}" (valid: ${PATH_FORMATS.join(', ')})`,
        );
      }
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'text/markdown',
            text: renderPaths(opPaths(vocab, { pathId: id, format })),
          },
        ],
      };
    },
  );

  server.registerResource(
    'fix-it-recipe',
    new ResourceTemplate('deepvocab://paths/{id}', {
      list: async () => {
        const vocab = await getVocab();
        return {
          resources: vocab.paths.map((p) => ({
            uri: pathResourceUri(p.id),
            name: p.id,
            title: p.title,
            description: oneLine(p.symptom ?? p.subtitle),
            mimeType: 'text/markdown',
          })),
        };
      },
      complete: { id: completePathId },
    }),
    {
      title: 'Fix-it Recipe Walkthrough (Markdown)',
      description:
        'Complete Fix-it Recipe with symptom, ordered steps, core 3–6 lever budget, observable image prompt, verification criterion, and coding brief.',
      mimeType: 'text/markdown',
      annotations: { audience: ['user', 'assistant'], priority: 0.85 },
      cacheHint: PUBLIC_CACHE_HINT,
    },
    async (uri, variables) => {
      const vocab = await getVocab();
      const id = readVar(variables, 'id', uri);
      if (!vocab.paths.some((p) => p.id === id)) {
        throw new ResourceNotFoundError(uri.href, `Unknown recipe "${id}"`);
      }
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'text/markdown',
            text: renderPaths(opPaths(vocab, { pathId: id })),
          },
        ],
      };
    },
  );

  server.registerResource(
    'domain-reference',
    new ResourceTemplate('deepvocab://domains/{domainId}', {
      list: async () => {
        const vocab = await getVocab();
        return {
          resources: vocab.domains.map((d) => ({
            uri: domainResourceUri(d.id),
            name: d.id,
            title: `${d.name} (${d.terms.length} levers)`,
            description: oneLine(d.tagline),
            mimeType: 'text/markdown',
          })),
        };
      },
      complete: { domainId: completeDomainId },
    }),
    {
      title: 'Domain Lever Reference Sheet (Markdown)',
      description:
        'Complete lever table (symptoms, exact triggers, pitfalls) for one craft discipline: graphics, gamefeel, design, motion, or audio.',
      mimeType: 'text/markdown',
      annotations: { audience: ['user', 'assistant'], priority: 0.75 },
      cacheHint: PUBLIC_CACHE_HINT,
    },
    async (uri, variables) => {
      const vocab = await getVocab();
      const domainId = readVar(variables, 'domainId', uri);
      const md = renderDomainReference(vocab, domainId);
      if (!md) {
        throw new ResourceNotFoundError(
          uri.href,
          `Unknown domain "${domainId}" (valid: ${vocab.domains.map((d) => d.id).join(', ')})`,
        );
      }
      return { contents: [{ uri: uri.href, mimeType: 'text/markdown', text: md }] };
    },
  );
}
