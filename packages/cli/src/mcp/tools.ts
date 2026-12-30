import {
  PROMPT_PACK_RECOMMENDED_MAX,
  PROMPT_PACK_SWEET_SPOT,
  ROUTE_PROMPT_BUDGET,
} from '@deepvocab/core/lib/prompt-pack';
import type * as z from 'zod/v4';
import type { McpServer, ResourceLink } from '@modelcontextprotocol/server';
import { opAudit } from '../audit';
import { opDomains, opGet, opPack, opPaths, opPhrase, opSearch, opTranslate } from '../operations';
import {
  renderAudit,
  renderDomains,
  renderHits,
  renderPack,
  renderPaths,
  renderPhrases,
  renderTerm,
} from '../render';
import { errorMessage, type LoadedDataset, type PathFormat } from '../types';
import { SERVER_ICONS, readOnlyAnnotations } from './metadata';
import { domainResourceUri, pathResourceUri, termResourceUri } from './resources';
import {
  AuditPromptInput,
  AuditPromptOutput,
  ComposePromptPackInput,
  ComposePromptPackOutput,
  GetTermInput,
  GetTermOutput,
  GetTriggerPhraseInput,
  GetTriggerPhraseOutput,
  ListDomainsInput,
  ListDomainsOutput,
  ListPathsInput,
  ListPathsOutput,
  SearchTermsInput,
  SearchTermsOutput,
  TranslateSymptomInput,
  TranslateSymptomOutput,
} from './schemas';

const [SWEET_MIN, SWEET_MAX] = PROMPT_PACK_SWEET_SPOT;
const [ROUTE_MIN, ROUTE_MAX] = ROUTE_PROMPT_BUDGET;

function termLink(id: string, term: string, description?: string): ResourceLink {
  return {
    type: 'resource_link',
    uri: termResourceUri(id),
    name: id,
    title: term,
    ...(description ? { description } : {}),
    mimeType: 'text/markdown',
  };
}

function pathLink(
  id: string,
  title: string,
  format?: PathFormat,
  description?: string,
): ResourceLink {
  return {
    type: 'resource_link',
    uri: pathResourceUri(id, format),
    name: format && format !== 'route' ? `${id}-${format}` : id,
    title,
    ...(description ? { description } : {}),
    mimeType: 'text/markdown',
  };
}

function domainLink(id: string, name: string, description: string): ResourceLink {
  return {
    type: 'resource_link',
    uri: domainResourceUri(id),
    name: id,
    title: name,
    description,
    mimeType: 'text/markdown',
  };
}

async function runTool<T>(
  fn: () => Promise<{ text: string; structured: T; resourceLinks?: ResourceLink[] }>,
) {
  try {
    const { text, structured, resourceLinks } = await fn();
    return {
      content: [{ type: 'text' as const, text }, ...(resourceLinks ?? [])],
      structuredContent: structured,
    };
  } catch (error) {
    return {
      content: [{ type: 'text' as const, text: errorMessage(error) }],
      isError: true as const,
    };
  }
}

export function registerTools(server: McpServer, getVocab: () => Promise<LoadedDataset>): void {
  server.registerTool(
    'get_trigger_phrase',
    {
      title: 'Get One-Line Craft Trigger',
      description:
        'Lowest-token lookup for a single craft technique or symptom. Returns a ready-to-use one-line code or observable image trigger plus its pitfall. Prefer this over get_term or translate_symptom when you only need one surgical fix (use limit: 1).',
      inputSchema: GetTriggerPhraseInput,
      outputSchema: GetTriggerPhraseOutput,
      annotations: readOnlyAnnotations('Get One-Line Craft Trigger'),
      icons: SERVER_ICONS,
    },
    (args) =>
      runTool(async () => {
        const vocab = await getVocab();
        const data = opPhrase(vocab, args);
        return {
          text: renderPhrases(data),
          structured: data,
          resourceLinks: data.results.slice(0, 3).map((r) => termLink(r.id, r.term)),
        };
      }),
  );

  server.registerTool(
    'translate_symptom',
    {
      title: 'Translate Vague Symptom',
      description:
        'Diagnose multi-layer flaws from natural user feedback in any of 8 languages (e.g., "looks plastic", "feels floaty", "стены слишком компьютерные"). Returns a recommended Fix-it Recipe (if matched) plus ranked craft levers. Follow up with list_paths(pathId) to get the ordered 3–6 lever brief.',
      inputSchema: TranslateSymptomInput,
      outputSchema: TranslateSymptomOutput,
      annotations: readOnlyAnnotations('Translate Vague Symptom'),
      icons: SERVER_ICONS,
    },
    (args) =>
      runTool(async () => {
        const vocab = await getVocab();
        const data = opTranslate(vocab, args);
        const links: ResourceLink[] = [];
        if (data.recommendedPath) {
          links.push(
            pathLink(
              data.recommendedPath.id,
              data.recommendedPath.title,
              undefined,
              'Recommended Fix-it Recipe for this symptom',
            ),
          );
        }
        for (const hit of data.results.slice(0, 3)) {
          links.push(termLink(hit.id, hit.term, hit.summary));
        }
        return {
          text: renderHits(data, 'Craft terms for'),
          structured: {
            query: data.query,
            lang: data.lang,
            recommendedPath: data.recommendedPath ?? null,
            results: data.results,
          },
          resourceLinks: links,
        };
      }),
  );

  server.registerTool(
    'search_terms',
    {
      title: 'Search Craft Atlas',
      description:
        'Search the DeepVocab craft atlas by term name, alias, symptom, tag, or description, optionally filtered by domain and depth level. Prefer translate_symptom for natural complaints and get_trigger_phrase for one-line triggers.',
      inputSchema: SearchTermsInput,
      outputSchema: SearchTermsOutput,
      annotations: readOnlyAnnotations('Search Craft Atlas'),
      icons: SERVER_ICONS,
    },
    (args) =>
      runTool(async () => {
        const vocab = await getVocab();
        const data = opSearch(vocab, args);
        return {
          text: renderHits(data, 'Results for'),
          structured: { query: data.query, lang: data.lang, results: data.results },
          resourceLinks: data.results
            .slice(0, 3)
            .map((hit) => termLink(hit.id, hit.term, hit.summary)),
        };
      }),
  );

  server.registerTool(
    'get_term',
    {
      title: 'Inspect Craft Term',
      description:
        'Retrieve the complete craft card for one term slug: physical/perceptual mechanism, naive vs craft contrast, replaced symptoms, code and observable image prompts, pitfall, related levers, and interactive demo URL. Use get_trigger_phrase instead if you only need a one-line prompt.',
      inputSchema: GetTermInput,
      outputSchema: GetTermOutput,
      annotations: readOnlyAnnotations('Inspect Craft Term'),
      icons: SERVER_ICONS,
    },
    (args) =>
      runTool(async () => {
        const vocab = await getVocab();
        const data = opGet(vocab, args);
        const links: ResourceLink[] = [
          termLink(data.id, data.term, data.summary),
          ...data.related.slice(0, 3).map((r) => termLink(r.id, r.term, 'Related craft lever')),
        ];
        return {
          text: renderTerm(data),
          structured: data,
          resourceLinks: links,
        };
      }),
  );

  server.registerTool(
    'compose_prompt_pack',
    {
      title: 'Compose Prompt Pack',
      description: `Assemble a surgical Prompt Pack from 1–${PROMPT_PACK_RECOMMENDED_MAX} term slugs (${SWEET_MIN}–${SWEET_MAX} is ideal) formatted as an agent-brief, review-checklist, agents-md section, or full markdown guide. Prefer list_paths when applying a pre-ordered Fix-it Recipe.`,
      inputSchema: ComposePromptPackInput,
      outputSchema: ComposePromptPackOutput,
      annotations: readOnlyAnnotations('Compose Prompt Pack'),
      icons: SERVER_ICONS,
    },
    (args) =>
      runTool(async () => {
        const vocab = await getVocab();
        const data = opPack(vocab, args);
        const termById = new Map(vocab.terms.map((t) => [t.id, t]));
        return {
          text: renderPack(data),
          structured: data,
          resourceLinks: data.termIds
            .slice(0, 6)
            .map((id) => termLink(id, termById.get(id)?.term ?? id)),
        };
      }),
  );

  server.registerTool(
    'list_paths',
    {
      title: 'Get Fix-it Recipes',
      description: `List all Fix-it Recipes, or pass a pathId (from translate_symptom) for ordered steps, the focused ${ROUTE_MIN}–${ROUTE_MAX} core levers, verification check, observable image prompt (format: "image"), or ordered coding-agent brief (format: "coding-brief").`,
      inputSchema: ListPathsInput,
      outputSchema: ListPathsOutput,
      annotations: readOnlyAnnotations('Get Fix-it Recipes'),
      icons: SERVER_ICONS,
    },
    (args) =>
      runTool<z.output<typeof ListPathsOutput>>(async () => {
        const vocab = await getVocab();
        const data = opPaths(vocab, args);
        if ('path' in data) {
          const links: ResourceLink[] = [
            pathLink(data.path.id, `${data.path.title} (coding brief)`, 'coding-brief'),
            ...(data.path.imagePrompt
              ? [pathLink(data.path.id, `${data.path.title} (image prompt)`, 'image')]
              : []),
          ];
          return {
            text: renderPaths(data),
            structured: {
              lang: data.lang,
              ...(data.format !== undefined ? { format: data.format } : {}),
              ...(data.text !== undefined ? { text: data.text } : {}),
              path: {
                ...data.path,
                budget: [data.path.budget[0], data.path.budget[1]] as [number, number],
              },
            },
            resourceLinks: links,
          };
        }
        return {
          text: renderPaths(data),
          structured: {
            lang: data.lang,
            budget: [data.budget[0], data.budget[1]] as [number, number],
            paths: data.paths,
          },
          resourceLinks: data.paths.map((p) => pathLink(p.id, p.title, undefined, p.subtitle)),
        };
      }),
  );

  server.registerTool(
    'audit_prompt',
    {
      title: 'Audit Draft Prompt',
      description: `Deterministic craft linter for any draft prompt, coding brief, or visual/video prompt. Detects vague adjectives and maps them to exact levers, catches shader/CSS/DSP jargon leaked into image prompts, enforces the ${ROUTE_MIN}–${ROUTE_MAX} lever budget (max ${PROMPT_PACK_RECOMMENDED_MAX}), and generates the Pitfall Gate checklist for every detected lever. Run this before sending an image prompt or finalizing a visual/UX/audio spec.`,
      inputSchema: AuditPromptInput,
      outputSchema: AuditPromptOutput,
      annotations: readOnlyAnnotations('Audit Draft Prompt'),
      icons: SERVER_ICONS,
    },
    (args) =>
      runTool(async () => {
        const vocab = await getVocab();
        const data = opAudit(vocab, args);
        const links: ResourceLink[] = [];
        if (data.recommendedPath) {
          links.push(
            pathLink(
              data.recommendedPath.id,
              data.recommendedPath.title,
              data.mode === 'image' ? 'image' : 'coding-brief',
              'Recommended Fix-it Recipe for issues found in draft',
            ),
          );
        }
        for (const vague of data.vaguePhrases.slice(0, 3)) {
          links.push(termLink(vague.termId, vague.term, `Replaces "${vague.phrase}"`));
        }
        return {
          text: renderAudit(data),
          structured: {
            ...data,
            budget: {
              ...data.budget,
              recommended: [data.budget.recommended[0], data.budget.recommended[1]] as [
                number,
                number,
              ],
            },
          },
          resourceLinks: links,
        };
      }),
  );

  server.registerTool(
    'list_domains',
    {
      title: 'List Craft Domains',
      description:
        'List all DeepVocab craft domains (3D graphics, game feel, UI & typography, motion physics, audio), their categories, and lever counts.',
      inputSchema: ListDomainsInput,
      outputSchema: ListDomainsOutput,
      annotations: readOnlyAnnotations('List Craft Domains'),
      icons: SERVER_ICONS,
    },
    (args) =>
      runTool(async () => {
        const vocab = await getVocab();
        const data = opDomains(vocab, args);
        return {
          text: renderDomains(data),
          structured: data,
          resourceLinks: data.domains.map((d) => domainLink(d.id, d.name, d.tagline)),
        };
      }),
  );
}
