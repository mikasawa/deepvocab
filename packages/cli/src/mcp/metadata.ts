import { PROMPT_PACK_RECOMMENDED_MAX, ROUTE_PROMPT_BUDGET } from '@deepvocab/core/lib/prompt-pack';
import type {
  CacheHint,
  Icon,
  Implementation,
  ServerOptions,
  ToolAnnotations,
} from '@modelcontextprotocol/server';
import { CLI_VERSION, DEFAULT_URL } from '../types';

function svgDataUri(stroke: string, dot: string): string {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">` +
    `<circle cx="16" cy="16" r="13" fill="none" stroke="${stroke}" stroke-width="3"/>` +
    `<path d="M16 6v20" stroke="${stroke}" stroke-width="3"/>` +
    `<circle cx="23" cy="16" r="3.5" fill="${dot}"/></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg, 'utf8').toString('base64')}`;
}

export const SERVER_ICONS: Icon[] = [
  {
    src: svgDataUri('#0D0E10', '#E04F16'),
    mimeType: 'image/svg+xml',
    sizes: ['any'],
    theme: 'light',
  },
  {
    src: svgDataUri('#F3F3F0', '#F0642A'),
    mimeType: 'image/svg+xml',
    sizes: ['any'],
    theme: 'dark',
  },
];

export const SERVER_INFO: Implementation = {
  name: 'deepvocab',
  title: 'DeepVocab',
  version: CLI_VERSION,
  description:
    'Interactive craft levers for AI coding & image agents across 3D graphics, UI & typography, game feel, motion physics, and audio in 8 languages.',
  websiteUrl: `${DEFAULT_URL}/`,
  icons: SERVER_ICONS,
};

const [ROUTE_MIN, ROUTE_MAX] = ROUTE_PROMPT_BUDGET;

export const SERVER_INSTRUCTIONS = [
  'DeepVocab supplies exact physical, optical, perceptual, motion, and acoustic craft levers across 5 domains and 8 languages.',
  'Workflow: (1) Single flaw -> get_trigger_phrase(query, limit: 1) for lowest tokens; (2) Multi-layer complaint -> translate_symptom(symptom) then list_paths(pathId, format: "coding-brief" | "image"); (3) Before finalizing a prompt or spec -> audit_prompt(text, mode) to catch vague adjectives, code-in-image leaks, budget bloat, and run the Pitfall Gate.',
  `Rules: Enforce a ${ROUTE_MIN}-${ROUTE_MAX} lever budget per pass (never >${PROMPT_PACK_RECOMMENDED_MAX}); strictly separate CODE math from observable IMAGE/VIDEO prompts; pair mechanisms with concrete subject/era art direction; keep canonical English lever names.`,
].join(' ');

/**
 * SEP-2549 cache hints for MCP 2026-07-28 clients.
 * The dataset is immutable per release, so catalog lists and reads are safely public-cacheable.
 */
export const PUBLIC_CACHE_HINT: CacheHint = {
  ttlMs: 300_000,
  cacheScope: 'public',
};

export const SERVER_CACHE_HINTS: NonNullable<ServerOptions['cacheHints']> = {
  'server/discover': PUBLIC_CACHE_HINT,
  'tools/list': PUBLIC_CACHE_HINT,
  'prompts/list': PUBLIC_CACHE_HINT,
  'resources/list': PUBLIC_CACHE_HINT,
  'resources/templates/list': PUBLIC_CACHE_HINT,
  'resources/read': PUBLIC_CACHE_HINT,
};

export function readOnlyAnnotations(title: string): ToolAnnotations {
  return {
    title,
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  };
}

export const MCP_TOOL_NAMES = [
  'get_trigger_phrase',
  'translate_symptom',
  'search_terms',
  'get_term',
  'compose_prompt_pack',
  'list_paths',
  'audit_prompt',
  'list_domains',
] as const;

export const MCP_PROMPT_NAMES = [
  'diagnose-and-fix',
  'craft-review',
  'image-prompt',
  'coding-brief',
  'audit-draft',
] as const;

export const MCP_STATIC_RESOURCE_URIS = [
  'deepvocab://atlas/overview',
  'deepvocab://atlas/protocol',
  'deepvocab://atlas/recipes',
  'deepvocab://atlas/faults',
  'deepvocab://atlas/domains',
] as const;

export const MCP_RESOURCE_TEMPLATE_URIS = [
  'deepvocab://terms/{slug}',
  'deepvocab://terms/{slug}/json',
  'deepvocab://terms/{slug}/{lang}',
  'deepvocab://paths/{id}',
  'deepvocab://paths/{id}/{format}',
  'deepvocab://domains/{domainId}',
] as const;
