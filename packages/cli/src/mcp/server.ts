import { createServer, type Server as HttpServer, type ServerResponse } from 'node:http';
import { isIPv6 } from 'node:net';
import { hostHeaderValidation, originValidation, toNodeHandler } from '@modelcontextprotocol/node';
import {
  McpServer,
  createMcpHandler,
  type McpHttpHandler,
  type ServerExtension,
} from '@modelcontextprotocol/server';
import { serveStdio, type StdioServerHandle } from '@modelcontextprotocol/server/stdio';
import { loadVocab } from '../loader';
import {
  CLI_VERSION,
  UsageError,
  errorMessage,
  type LoadOptions,
  type LoadedDataset,
} from '../types';
import { SERVER_CACHE_HINTS, SERVER_INFO, SERVER_INSTRUCTIONS } from './metadata';
import { registerPrompts } from './prompts';
import { registerResources } from './resources';
import { loadDeepVocabSkills } from './skills';
import { registerTools } from './tools';

const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '::1', '[::1]']);
const LOOPBACK_NAMES = ['localhost', '127.0.0.1', '[::1]'];

function logHttpError(error: Error): void {
  process.stderr.write(`deepvocab mcp http: ${errorMessage(error)}\n`);
}

export interface DeepVocabServerOptions {
  /** Optional pre-loaded MCP Skills extension (SEP-2640) shared across server instances. */
  skills?: ServerExtension;
}

/**
 * Constructs a configured DeepVocab `McpServer` instance on the official MCP TypeScript SDK v2.
 * One factory serves both modern `2026-07-28` and legacy `2025-11-25`..`2024-11-05` clients
 * over both stdio (`serveStdio`) and Streamable HTTP (`createMcpHandler`).
 */
export function createDeepVocabServer(
  getVocab: () => Promise<LoadedDataset>,
  options: DeepVocabServerOptions = {},
): McpServer {
  const server = new McpServer(SERVER_INFO, {
    instructions: SERVER_INSTRUCTIONS,
    cacheHints: SERVER_CACHE_HINTS,
    extensions: options.skills ? [options.skills] : undefined,
    logger: {
      warn: (...args: unknown[]) => {
        process.stderr.write(`deepvocab mcp: ${args.map(String).join(' ')}\n`);
      },
    },
  });

  registerTools(server, getVocab);
  registerResources(server, getVocab);
  registerPrompts(server, getVocab);
  return server;
}

function createVocabLoader(opts: LoadOptions): () => Promise<LoadedDataset> {
  let vocabPromise: Promise<LoadedDataset> | null = null;
  return () => {
    vocabPromise ??= loadVocab(opts).catch((error: unknown) => {
      vocabPromise = null;
      throw error;
    });
    return vocabPromise;
  };
}

function createSkillsLoader(
  getVocab: () => Promise<LoadedDataset>,
): () => Promise<ServerExtension> {
  let skillsPromise: Promise<ServerExtension> | null = null;
  return () => {
    skillsPromise ??= loadDeepVocabSkills(getVocab).catch((error: unknown) => {
      skillsPromise = null;
      throw error;
    });
    return skillsPromise;
  };
}

function createServerFactory(
  getVocab: () => Promise<LoadedDataset>,
  providedSkills?: ServerExtension,
): () => Promise<McpServer> {
  const getSkills = providedSkills ? async () => providedSkills : createSkillsLoader(getVocab);
  return async () => createDeepVocabServer(getVocab, { skills: await getSkills() });
}

export interface DeepVocabHttpHandlerOptions extends DeepVocabServerOptions {
  onerror?: (error: Error) => void;
}

/**
 * Web-standard fetch handler (`{ fetch, close, notify, bus }`) for Streamable HTTP.
 * Works directly on Node.js (via `toNodeHandler`), Cloudflare Workers, Deno, Bun, Hono, and Express.
 */
export function createDeepVocabHttpHandler(
  getVocab: () => Promise<LoadedDataset>,
  options: DeepVocabHttpHandlerOptions = {},
): McpHttpHandler {
  return createMcpHandler(createServerFactory(getVocab, options.skills), {
    legacy: 'stateless',
    onerror:
      options.onerror ??
      ((error) => {
        process.stderr.write(`deepvocab mcp: ${errorMessage(error)}\n`);
      }),
  });
}

/**
 * Starts the local stdio MCP server via the official SDK v2 `serveStdio` entry point.
 * Automatically negotiates modern `2026-07-28` and legacy `2025-11-25`..`2024-11-05` clients.
 */
export function runMcpStdio(opts: LoadOptions): StdioServerHandle {
  const getVocab = createVocabLoader(opts);
  const handle = serveStdio(createServerFactory(getVocab), {
    legacy: 'serve',
    onerror: (error) => {
      process.stderr.write(`deepvocab mcp: ${errorMessage(error)}\n`);
    },
  });

  const shutdown = () => {
    void handle.close().finally(() => {
      process.exit(0);
    });
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
  return handle;
}

export interface HttpServerOptions extends LoadOptions {
  host?: string;
  port?: number | string;
  /** Comma-separated names this server answers to besides localhost. Required beyond loopback. */
  'allow-host'?: string;
}

export interface RunningMcpHttpServer {
  server: HttpServer;
  host: string;
  port: number;
  url: string;
  healthUrl: string;
  close: () => Promise<void>;
}

function parsePort(raw: number | string | undefined): number {
  if (raw === undefined) return 3847;
  const n = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isInteger(n) || n < 0 || n > 65_535) {
    throw new UsageError(`--port must be an integer between 0 and 65535 (got "${String(raw)}")`);
  }
  return n;
}

/** `my-box.lan, http://10.0.0.5:3847` to the host names the guards compare with. */
function parseAllowedHosts(raw: string | undefined): string[] {
  return (raw ?? '')
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      // A bare IPv6 address needs its brackets before it can be read as a URL.
      const host = isIPv6(entry) ? `[${entry}]` : entry;
      try {
        const { hostname } = new URL(host.includes('://') ? host : `http://${host}`);
        if (hostname && !hostname.includes('*')) return hostname;
      } catch {
        // Reported below.
      }
      throw new UsageError(`--allow-host needs host names or IP addresses (got "${entry}")`);
    });
}

function sendRpcError(res: ServerResponse, status: number, code: number, message: string): void {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ jsonrpc: '2.0', error: { code, message }, id: null }));
}

/** The path of a request target, or `undefined` for one no URL parser accepts, such as `//`. */
function pathOf(target: string | undefined): string | undefined {
  try {
    return new URL(target ?? '/', 'http://localhost').pathname;
  } catch {
    return undefined;
  }
}

/**
 * Starts a Streamable HTTP MCP server (`POST /mcp`, `GET /health`). Host and Origin validation
 * against DNS rebinding and CSRF covers every route and is always on: a server beyond loopback has to be told which
 * names it answers to, or it does not start.
 */
export async function startMcpHttpServer(opts: HttpServerOptions): Promise<RunningMcpHttpServer> {
  const host = opts.host?.trim() || '127.0.0.1';
  const port = parsePort(opts.port);
  const allowed = parseAllowedHosts(opts['allow-host']);
  if (!LOOPBACK_HOSTS.has(host.toLowerCase()) && allowed.length === 0) {
    throw new UsageError(
      `--host ${host} opens this server to other machines, and it has no login. ` +
        'If you want that, name the hosts it will be called by: --allow-host my-box.lan,192.168.1.20',
    );
  }
  const names = [...LOOPBACK_NAMES, ...allowed];
  const getVocab = createVocabLoader(opts);
  const vocab = await getVocab();
  const skills = await loadDeepVocabSkills(async () => vocab);
  const handler = createDeepVocabHttpHandler(async () => vocab, { skills, onerror: logHttpError });
  const nodeHandler = toNodeHandler(handler, { onerror: logHttpError });

  const validateHost = hostHeaderValidation(names);
  const validateOrigin = originValidation(names);

  const server = createServer((req, res) => {
    if (!validateHost(req, res)) return;
    if (!validateOrigin(req, res)) return;

    const pathname = pathOf(req.url);
    if (pathname === undefined) {
      sendRpcError(res, 400, -32_600, 'Bad request: malformed request target.');
      return;
    }

    if (pathname === '/health' && req.method === 'GET') {
      const body = JSON.stringify({
        status: 'ok',
        name: SERVER_INFO.name,
        version: CLI_VERSION,
        transport: 'streamable-http',
        endpoint: '/mcp',
        terms: vocab.terms.length,
        paths: vocab.paths.length,
      });
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
      res.end(body);
      return;
    }

    if (pathname !== '/mcp' && pathname !== '/') {
      sendRpcError(res, 404, -32_000, `Not found: ${pathname}. Send MCP requests to /mcp.`);
      return;
    }

    nodeHandler(req, res).catch((error: unknown) => {
      logHttpError(error instanceof Error ? error : new Error(String(error)));
      if (res.headersSent) res.destroy();
      else sendRpcError(res, 500, -32_603, 'Internal error');
    });
  });

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => {
      server.off('error', reject);
      resolve();
    });
  });

  const rawAddress = server.address();
  if (!rawAddress || typeof rawAddress === 'string') {
    throw new Error('Failed to bind Streamable HTTP server to a TCP address');
  }
  const displayHost = rawAddress.address.includes(':')
    ? `[${rawAddress.address}]`
    : rawAddress.address;
  const url = `http://${displayHost}:${rawAddress.port}/mcp`;
  const healthUrl = `http://${displayHost}:${rawAddress.port}/health`;

  const close = async () => {
    await handler.close();
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  };

  return { server, host: rawAddress.address, port: rawAddress.port, url, healthUrl, close };
}

export async function runMcpHttp(opts: HttpServerOptions): Promise<void> {
  const running = await startMcpHttpServer(opts);
  process.stderr.write(
    `deepvocab ${CLI_VERSION} MCP Streamable HTTP listening on ${running.url} (health: ${running.healthUrl})\n`,
  );

  const shutdown = () => {
    void running.close().finally(() => {
      process.exit(0);
    });
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}
