import { realpathSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PROMPT_PACK_RECOMMENDED_MAX,
  PROMPT_PACK_SWEET_SPOT,
  ROUTE_PROMPT_BUDGET,
} from '@deepvocab/core/lib/prompt-pack';
import { LOCALES, PROMPT_PACK_FORMATS, TERM_LEVELS } from '@deepvocab/core/types';
import { opAudit } from './audit';
import { loadVocab } from './loader';
import {
  MCP_PROMPT_NAMES,
  MCP_RESOURCE_TEMPLATE_URIS,
  MCP_STATIC_RESOURCE_URIS,
  MCP_TOOL_NAMES,
} from './mcp/metadata';
import { runMcpHttp, runMcpStdio } from './mcp/server';
import { opDomains, opGet, opPack, opPaths, opPhrase, opSearch, opTranslate } from './operations';
import {
  renderAudit,
  renderDomains,
  renderHits,
  renderPack,
  renderPaths,
  renderPhrases,
  renderTerm,
} from './render';
import {
  CLI_VERSION,
  DEFAULT_URL,
  MCP_LEGACY_PROTOCOL_VERSION,
  MCP_MODERN_PROTOCOL_VERSION,
  PATH_FORMATS,
  PHRASE_MODES,
  UsageError,
  errorMessage,
  type CliOptions,
} from './types';

const VALUE_FLAGS = [
  'lang',
  'mode',
  'url',
  'domain',
  'level',
  'limit',
  'format',
  'data',
  'title',
  'subject',
  'host',
  'port',
  'allow-host',
] as const;
const BOOL_FLAGS = ['http', 'json', 'help', 'refresh', 'version'] as const;

type ValueFlag = (typeof VALUE_FLAGS)[number];
type BoolFlag = (typeof BOOL_FLAGS)[number];

function isValueFlag(key: string): key is ValueFlag {
  return (VALUE_FLAGS as readonly string[]).includes(key);
}

function isBoolFlag(key: string): key is BoolFlag {
  return (BOOL_FLAGS as readonly string[]).includes(key);
}

function parseArgv(argv: readonly string[]): {
  command: string | undefined;
  args: string[];
  opts: CliOptions;
} {
  const opts: CliOptions = {};
  const positional: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i] ?? '';
    if (arg === '--') {
      positional.push(...argv.slice(i + 1));
      break;
    }
    if (arg === '-h') {
      opts.help = true;
      continue;
    }
    if (!arg.startsWith('--')) {
      positional.push(arg);
      continue;
    }
    const eq = arg.indexOf('=');
    const key = arg.slice(2, eq === -1 ? undefined : eq);
    if (isBoolFlag(key)) {
      opts[key] = true;
    } else if (isValueFlag(key)) {
      const value = eq === -1 ? argv[++i] : arg.slice(eq + 1);
      if (value === undefined) throw new UsageError(`--${key} requires a value`);
      opts[key] = value;
    } else {
      throw new UsageError(`unknown option --${key}`);
    }
  }
  return { command: positional[0], args: positional.slice(1), opts };
}

const LANG_HELP = `<${LOCALES.join('|')}>`;
const [SWEET_MIN, SWEET_MAX] = PROMPT_PACK_SWEET_SPOT;
const [ROUTE_MIN, ROUTE_MAX] = ROUTE_PROMPT_BUDGET;

const HELP = {
  main: `deepvocab ${CLI_VERSION} — interactive craft levers for AI agents (${LOCALES.length} languages)

Usage: deepvocab <command> [args] [options]

Commands:
  phrase <slug-or-symptom...>   One-line triggers [--mode ${PHRASE_MODES.join('|')}] [--limit n]
  translate <symptom...>        Vague complaint → recommended Fix-it Recipe + ranked craft terms
  path [id]                     Fix-it Recipes, or one recipe [--format image|coding-brief|…] [--subject <text>]
  search <query...>             Search terms [--domain <id>] [--level ${TERM_LEVELS.join('|')}] [--limit n]
  get <slug>                    Full entry for one term
  pack <id,id,...>              Prompt Pack [--format ${PROMPT_PACK_FORMATS.join('|')}]
  audit <draft...>              Lint a draft prompt for vague phrases, jargon leaks & lever budget [--mode ${PHRASE_MODES.join('|')}]
  domains                       Domains, categories and counts
  mcp                           Run the MCP server (stdio by default, or --http for Streamable HTTP)

Options:
  --json                        Machine-readable output
  --lang ${LANG_HELP}                  Output language (auto-detected from the query script)
  --data <file>                 Use a local vocab.json (or DEEPVOCAB_DATA)
  --url <baseUrl>               Download source, overrides DEEPVOCAB_URL (default ${DEFAULT_URL})
  --refresh                     Bypass the 24 h cache (~/.cache/deepvocab)
  --http [--port n] [--host h]  Serve MCP over Streamable HTTP (/mcp + /health, default 127.0.0.1:3847)
  --allow-host <name,…>         Names the HTTP server answers to; required when --host is not loopback
  --version                     Print CLI version
  --help                        Help for a command

Examples:
  deepvocab phrase modular-assets --mode image
  deepvocab phrase "looks plastic" --limit 1
  deepvocab translate "looks plastic"
  deepvocab translate "выглядит как пластик"
  deepvocab path fix-plastic-3d --format image
  deepvocab pack fresnel,contact-shadows --format review-checklist
  deepvocab audit "make the render more realistic with GGX BRDF" --mode image
`,
  phrase: `Usage: deepvocab phrase <slug-or-symptom...> [--mode ${PHRASE_MODES.join('|')}] [--lang ${LANG_HELP}] [--limit n] [--json]\nOne match for a term or up to three for a symptom by default. Image mode falls back to the code phrase.\n`,
  translate: `Usage: deepvocab translate <symptom...> [--limit n] [--lang ${LANG_HELP}] [--json]\nRecommends a Fix-it Recipe for curated complaints and ranks craft terms, e.g. translate "feels floaty".\n`,
  search: `Usage: deepvocab search <query...> [--domain <id>] [--level ${TERM_LEVELS.join('|')}] [--limit n] [--lang ${LANG_HELP}] [--json]\n`,
  get: `Usage: deepvocab get <slug> [--lang ${LANG_HELP}] [--json]\nPrints the full craft entry, e.g. get fresnel.\n`,
  pack: `Usage: deepvocab pack <id1,id2,...> [--format ${PROMPT_PACK_FORMATS.join('|')}] [--title <text>] [--lang ${LANG_HELP}] [--json]\nIds may be comma- or space-separated. ${SWEET_MIN}–${SWEET_MAX} terms is ideal; >${PROMPT_PACK_RECOMMENDED_MAX} triggers a warning.\n`,
  path: `Usage: deepvocab path [id] [--format ${PATH_FORMATS.join('|')}] [--subject <text>] [--lang ${LANG_HELP}] [--json]\nWithout id lists all Fix-it Recipes. With id prints the symptom, ordered steps, focused ${ROUTE_MIN}–${ROUTE_MAX} core terms, image prompt, verification and an agent brief.\n  --format image          only the observable prompt for image/video models (no shader jargon)\n  --format coding-brief   only the ordered coding-agent brief with a verify line\n`,
  audit: `Usage: deepvocab audit <draft...> [--mode ${PHRASE_MODES.join('|')}] [--lang ${LANG_HELP}] [--json]\nDetects vague adjectives, shader/CSS/DSP jargon leaked into image prompts, lever budget health (${ROUTE_MIN}–${ROUTE_MAX} target), and emits the Pitfall Gate.\n`,
  domains: `Usage: deepvocab domains [--lang ${LANG_HELP}] [--json]\n`,
  mcp: `Usage: deepvocab mcp [--http] [--port 3847] [--host 127.0.0.1] [--allow-host <name,…>] [--data <file>] [--url <baseUrl>]
Official MCP TypeScript SDK v2 server (${MCP_MODERN_PROTOCOL_VERSION} + ${MCP_LEGACY_PROTOCOL_VERSION}..2024-11-05).
Transports: stdio (default) and Streamable HTTP (--http -> POST /mcp, GET /health).
Works with Claude Code, Codex CLI, Cursor, VS Code (Copilot), Gemini CLI, OpenCode, Windsurf, Zed, and any MCP client.
  Claude Code: claude mcp add deepvocab -- deepvocab mcp
  Codex CLI:   codex mcp add deepvocab -- deepvocab mcp
  OpenCode:    opencode mcp add deepvocab -- deepvocab mcp
  HTTP server: deepvocab mcp --http --port 3847
Tools (${MCP_TOOL_NAMES.length}): ${MCP_TOOL_NAMES.join(', ')}
Resources (${MCP_STATIC_RESOURCE_URIS.length} static + ${MCP_RESOURCE_TEMPLATE_URIS.length} templates): deepvocab://atlas/*, deepvocab://terms/{slug}, deepvocab://paths/{id}, deepvocab://domains/{domainId}
Prompts (${MCP_PROMPT_NAMES.length}): ${MCP_PROMPT_NAMES.join(', ')}
Extensions & features: MCP Skills (SEP-2640 skill://deepvocab/SKILL.md), SEP-2549 public cache hints, Zod v4 structuredContent/outputSchema, tool annotations, resource_link, completions
`,
} as const;

type CliCommand = Exclude<keyof typeof HELP, 'main'>;

function isCliCommand(command: string | undefined): command is CliCommand {
  return Boolean(command && command !== 'main' && Object.hasOwn(HELP, command));
}

function print<T>(opts: CliOptions, result: T, render: (value: T) => string): void {
  if (opts.json) {
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    return;
  }
  process.stdout.write(render(result));
}

export async function main(argv: readonly string[]): Promise<number | null> {
  const { command, args, opts } = parseArgv(argv);
  if (opts.version) {
    process.stdout.write(`${CLI_VERSION}\n`);
    return 0;
  }
  if (!command || (opts.help && !isCliCommand(command))) {
    process.stdout.write(HELP.main);
    return command ? 1 : 0;
  }
  if (opts.help && isCliCommand(command)) {
    process.stdout.write(HELP[command]);
    return 0;
  }
  if (!isCliCommand(command)) throw new UsageError(`unknown command "${command}". Run --help.`);
  if (command === 'mcp') {
    if (opts.http) {
      await runMcpHttp(opts);
    } else {
      runMcpStdio(opts);
    }
    return null;
  }

  const vocab = await loadVocab(opts);
  const lang = opts.lang;
  switch (command) {
    case 'phrase':
      print(
        opts,
        opPhrase(vocab, { query: args.join(' '), mode: opts.mode, lang, limit: opts.limit }),
        renderPhrases,
      );
      break;
    case 'translate':
      print(opts, opTranslate(vocab, { symptom: args.join(' '), lang, limit: opts.limit }), (r) =>
        renderHits(r, 'Craft terms for'),
      );
      break;
    case 'search':
      print(
        opts,
        opSearch(vocab, {
          query: args.join(' '),
          domain: opts.domain,
          level: opts.level,
          lang,
          limit: opts.limit,
        }),
        (r) => renderHits(r, 'Results for'),
      );
      break;
    case 'get':
      print(opts, opGet(vocab, { slug: args[0], lang }), renderTerm);
      break;
    case 'pack':
      print(
        opts,
        opPack(vocab, {
          termIds: args.join(','),
          format: opts.format,
          lang,
          title: opts.title,
        }),
        renderPack,
      );
      break;
    case 'path':
      print(
        opts,
        opPaths(vocab, { pathId: args[0], lang, format: opts.format, subject: opts.subject }),
        renderPaths,
      );
      break;
    case 'audit':
      print(opts, opAudit(vocab, { text: args.join(' '), mode: opts.mode, lang }), renderAudit);
      break;
    case 'domains':
      print(opts, opDomains(vocab, { lang }), renderDomains);
      break;
    default: {
      const unreachable: never = command;
      throw new UsageError(`unknown command "${String(unreachable)}"`);
    }
  }
  return 0;
}

function resolveReal(target: string): string {
  try {
    return realpathSync(target);
  } catch {
    return path.resolve(target);
  }
}

const isEntrypoint =
  process.argv[1] !== undefined &&
  resolveReal(process.argv[1]) === resolveReal(fileURLToPath(import.meta.url));

if (isEntrypoint) {
  main(process.argv.slice(2)).then(
    (code) => {
      if (code !== null) process.exitCode = code;
    },
    (error: unknown) => {
      process.stderr.write(`deepvocab: ${errorMessage(error)}\n`);
      process.exitCode = error instanceof UsageError ? 2 : 1;
    },
  );
}
