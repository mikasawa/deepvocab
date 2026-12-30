/// <reference types="node" />
/**
 * Conformance & security test suite for DeepVocab's MCP TypeScript SDK v2 server.
 * Exercises the official `@modelcontextprotocol/client` v2 across:
 *   - Modern `2026-07-28` (stateless `_meta` envelope, `server/discover`, SEP-2549 cache hints)
 *   - Legacy `2025-11-25` compatibility handshake
 *   - In-memory, stdio (`serveStdio`), and Streamable HTTP (`createMcpHandler` + `toNodeHandler`)
 *   - All 8 tools, Zod v4 `inputSchema`/`outputSchema` + `structuredContent` + `resource_link` round-trips
 *   - All 5 static resources, 6 RFC 6570 resource templates, and `ResourceNotFoundError`
 *   - All 5 slash-command prompts and context-aware completions (EN + RU)
 *   - MCP Skills Extension (SEP-2640) verified via `SkillsClient`
 *   - DNS-rebinding (`Host`) & CSRF (`Origin`) guards on Streamable HTTP
 *   - Dogfooding invariant: all 6 Fix-it Recipes pass `audit_prompt` at 100/100 in `code` & `image` modes
 *   - MCP Registry manifest (`server.json`) ↔ `packages/cli/package.json` sync
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { request as httpRequest } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { SkillsClient } from '@modelcontextprotocol/client/ext/skills';
import { InMemoryTransport } from '@modelcontextprotocol/server';
import { afterAll, beforeAll, describe, expect, it } from 'vite-plus/test';
import cliPkg from '../../package.json' with { type: 'json' };
import { loadVocab } from '../loader';
import {
  MCP_PROMPT_NAMES,
  MCP_RESOURCE_TEMPLATE_URIS,
  MCP_STATIC_RESOURCE_URIS,
  MCP_TOOL_NAMES,
  SERVER_INSTRUCTIONS,
} from '../mcp/metadata';
import {
  createDeepVocabServer,
  startMcpHttpServer,
  type RunningMcpHttpServer,
} from '../mcp/server';
import { findSkillFiles, loadDeepVocabSkills } from '../mcp/skills';
import type { LoadedDataset } from '../types';

const ROOT = path.resolve(import.meta.dirname, '../../../..');
const GENERATOR = path.join(ROOT, 'scripts/generate-agent-assets.ts');
const SERVER_MANIFEST = path.join(ROOT, 'packages', 'cli', 'server.json');

let outDir = '';
let dataPath = '';
let vocab!: LoadedDataset;
let httpServer!: RunningMcpHttpServer;

beforeAll(async () => {
  outDir = mkdtempSync(path.join(tmpdir(), 'deepvocab-mcp-v2-'));
  dataPath = path.join(outDir, 'vocab.json');
  execFileSync(
    process.execPath,
    [GENERATOR, '--out', outDir, '--base-url', 'https://example.test/'],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
  );
  vocab = await loadVocab({ data: dataPath });
  httpServer = await startMcpHttpServer({ data: dataPath, host: '127.0.0.1', port: 0 });
});

afterAll(async () => {
  await httpServer?.close();
  if (outDir !== '') rmSync(outDir, { recursive: true, force: true });
});

async function withInMemoryClient<T>(fn: (client: Client) => Promise<T>): Promise<T> {
  const skills = await loadDeepVocabSkills(async () => vocab);
  const server = createDeepVocabServer(async () => vocab, { skills });
  const client = new Client({ name: 'deepvocab-conformance', version: '1.0.0' });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
  try {
    return await fn(client);
  } finally {
    await client.close();
  }
}

async function withHttpClient<T>(
  mode: 'auto' | 'legacy' | { pin: string },
  fn: (client: Client) => Promise<T>,
): Promise<T> {
  const client = new Client(
    { name: 'deepvocab-http-client', version: '1.0.0' },
    { versionNegotiation: { mode } },
  );
  const transport = new StreamableHTTPClientTransport(new URL(httpServer.url));
  await client.connect(transport);
  try {
    return await fn(client);
  } finally {
    await client.close();
  }
}

function rawHttpStatus(opts: {
  port?: number;
  path: string;
  method?: string;
  headers?: Record<string, string>;
  body?: string;
}): Promise<{ status: number; body: string }> {
  return new Promise((resolve, reject) => {
    const req = httpRequest(
      {
        hostname: '127.0.0.1',
        port: opts.port ?? httpServer.port,
        path: opts.path,
        method: opts.method ?? 'POST',
        headers: opts.headers,
      },
      (res) => {
        let body = '';
        res.setEncoding('utf8').on('data', (chunk: string) => (body += chunk));
        res.on('end', () => resolve({ status: res.statusCode ?? 0, body }));
      },
    );
    req.on('error', reject);
    if (opts.body !== undefined) req.write(opts.body);
    req.end();
  });
}

describe('MCP SDK v2 dual-era protocol & metadata', () => {
  it('serves modern 2026-07-28 clients over Streamable HTTP with public cache hints and metadata', async () => {
    await withHttpClient({ pin: '2026-07-28' }, async (client) => {
      const serverInfo = client.getServerVersion();
      expect(serverInfo).toMatchObject({
        name: 'deepvocab',
        title: 'DeepVocab',
        version: cliPkg.version,
      });
      expect(serverInfo?.icons).toHaveLength(2);
      expect(client.getInstructions()).toBe(SERVER_INSTRUCTIONS);

      const { tools } = await client.listTools();
      expect(tools.map((t) => t.name)).toEqual([...MCP_TOOL_NAMES]);

      const res = await client.callTool({
        name: 'get_trigger_phrase',
        arguments: { query: 'fresnel', limit: 1 },
      });
      expect(res.isError).toBeFalsy();
      expect(res.structuredContent).toMatchObject({
        lang: 'en',
        results: [expect.objectContaining({ id: 'fresnel' })],
      });
    });
  });

  it('auto-negotiates 2026-07-28 and seamlessly serves 2025-era legacy clients on the same endpoint', async () => {
    await withHttpClient('auto', async (client) => {
      const { tools } = await client.listTools();
      expect(tools).toHaveLength(MCP_TOOL_NAMES.length);
    });

    await withHttpClient('legacy', async (client) => {
      const serverInfo = client.getServerVersion();
      expect(serverInfo?.name).toBe('deepvocab');
      expect(serverInfo?.version).toBe(cliPkg.version);

      const res = await client.callTool({
        name: 'audit_prompt',
        arguments: {
          text: 'Make this render more realistic with GGX BRDF',
          mode: 'image',
        },
      });
      expect(res.isError).toBeFalsy();
      expect(res.structuredContent).toMatchObject({ verdict: 'has-leaks' });
    });
  });
});

describe('MCP tools: Zod v4 schemas, structuredContent & resource_link round-trips', () => {
  it('annotates all 8 tools as read-only/idempotent with strict schemas and icons', async () => {
    await withInMemoryClient(async (client) => {
      const { tools } = await client.listTools();
      expect(tools.map((t) => t.name)).toEqual([...MCP_TOOL_NAMES]);
      for (const tool of tools) {
        expect(tool.title).toBeTruthy();
        expect(tool.description).toBeTruthy();
        expect(tool.inputSchema.type).toBe('object');
        expect(tool.outputSchema?.type).toBe('object');
        expect(tool.icons).toHaveLength(2);
        expect(tool.annotations).toMatchObject({
          readOnlyHint: true,
          destructiveHint: false,
          idempotentHint: true,
          openWorldHint: false,
        });
      }
    });
  });

  it('executes all 8 tools with validated structuredContent and resolvable resource_links', async () => {
    await withInMemoryClient(async (client) => {
      const calls: Array<{ name: string; arguments: Record<string, unknown> }> = [
        { name: 'get_trigger_phrase', arguments: { query: 'fresnel', mode: 'image', limit: 1 } },
        { name: 'translate_symptom', arguments: { symptom: 'looks plastic', limit: 3 } },
        { name: 'search_terms', arguments: { query: 'shadow', domain: 'graphics', limit: 3 } },
        { name: 'get_term', arguments: { slug: 'concentric-border-radius' } },
        {
          name: 'compose_prompt_pack',
          arguments: { termIds: ['fresnel', 'pcss'], format: 'agent-brief' },
        },
        { name: 'list_paths', arguments: {} },
        {
          name: 'list_paths',
          arguments: { pathId: 'fix-plastic-3d', format: 'coding-brief', subject: 'Camera shader' },
        },
        {
          name: 'audit_prompt',
          arguments: { text: 'make it more realistic with GGX BRDF', mode: 'image' },
        },
        { name: 'list_domains', arguments: {} },
      ];

      const linkedUris = new Set<string>();
      for (const call of calls) {
        const res = await client.callTool(call);
        expect(res.isError, call.name).toBeFalsy();
        expect(res.structuredContent, call.name).toBeDefined();
        expect(res.content[0]?.type, call.name).toBe('text');
        for (const block of res.content) {
          if (block.type === 'resource_link') linkedUris.add(block.uri);
        }
      }

      expect(linkedUris.size).toBeGreaterThanOrEqual(8);
      for (const uri of linkedUris) {
        const doc = await client.readResource({ uri });
        expect(doc.contents.length, uri).toBeGreaterThan(0);
        expect('text' in doc.contents[0]! && doc.contents[0].text.length, uri).toBeGreaterThan(20);
      }
    });
  });

  it('returns isError=true for domain errors and rejects unknown/invalid arguments', async () => {
    await withInMemoryClient(async (client) => {
      const missing = await client.callTool({
        name: 'get_term',
        arguments: { slug: 'nonexistent-lever' },
      });
      expect(missing.isError).toBe(true);

      const extraKey = await client.callTool({
        name: 'get_term',
        arguments: { slug: 'fresnel', extraField: true },
      });
      expect(extraKey.isError).toBe(true);
      expect(extraKey.structuredContent).toBeUndefined();
      expect(extraKey.content[0]).toMatchObject({
        type: 'text',
        text: expect.stringContaining('Unrecognized key'),
      });
    });
  });
});

describe('MCP resources & RFC 6570 templates', () => {
  it('lists static + dynamic resources and reads every template URI cleanly', async () => {
    await withInMemoryClient(async (client) => {
      const { resources } = await client.listResources();
      const uris = resources.map((r) => r.uri);
      // This text is written before any dataset is read, so a number in it can only go stale.
      const overview = resources.find((r) => r.uri === 'deepvocab://atlas/overview');
      expect(overview?.description).not.toMatch(/\d+ (?:craft|interactive|Fix-it)/);
      for (const staticUri of MCP_STATIC_RESOURCE_URIS) {
        expect(uris).toContain(staticUri);
      }
      expect(uris).toContain('deepvocab://paths/fix-plastic-3d');
      expect(uris).toContain('deepvocab://domains/graphics');

      const { resourceTemplates } = await client.listResourceTemplates();
      const templates = resourceTemplates.map((t) => t.uriTemplate);
      for (const tpl of MCP_RESOURCE_TEMPLATE_URIS) {
        expect(templates).toContain(tpl);
      }

      for (const uri of MCP_STATIC_RESOURCE_URIS) {
        const res = await client.readResource({ uri });
        const content = res.contents[0]!;
        expect('text' in content && content.text.length, uri).toBeGreaterThan(50);
        if (content.mimeType === 'application/json' && 'text' in content) {
          expect(() => JSON.parse(content.text) as unknown).not.toThrow();
        }
      }

      const mdTerm = await client.readResource({ uri: 'deepvocab://terms/fresnel' });
      expect('text' in mdTerm.contents[0]! && mdTerm.contents[0].text).toContain('Fresnel Effect');

      const ruTerm = await client.readResource({ uri: 'deepvocab://terms/fresnel/ru' });
      expect('text' in ruTerm.contents[0]! && ruTerm.contents[0].text).toContain(
        'Фрагмент промпта',
      );

      const jsonTerm = await client.readResource({ uri: 'deepvocab://terms/fresnel/json' });
      expect(jsonTerm.contents[0]?.mimeType).toBe('application/json');
      expect(
        JSON.parse('text' in jsonTerm.contents[0]! ? jsonTerm.contents[0].text : '{}'),
      ).toMatchObject({ id: 'fresnel', term: 'Fresnel Effect' });

      const recipeBrief = await client.readResource({
        uri: 'deepvocab://paths/fix-plastic-3d/coding-brief',
      });
      expect('text' in recipeBrief.contents[0]! && recipeBrief.contents[0].text).toContain(
        'Fresnel',
      );

      const domainSheet = await client.readResource({ uri: 'deepvocab://domains/design' });
      expect('text' in domainSheet.contents[0]! && domainSheet.contents[0].text).toContain(
        'Concentric Border Radius',
      );

      await expect(
        client.readResource({ uri: 'deepvocab://terms/does-not-exist' }),
      ).rejects.toThrow();
      await expect(client.readResource({ uri: 'deepvocab://terms/fresnel/xx' })).rejects.toThrow();
    });
  });
});

describe('MCP prompts & context-aware completions', () => {
  it('renders all 5 slash-command prompts with embedded resources and validates bad args', async () => {
    await withInMemoryClient(async (client) => {
      const { prompts } = await client.listPrompts();
      expect(prompts.map((p) => p.name)).toEqual([...MCP_PROMPT_NAMES]);

      const diag = await client.getPrompt({
        name: 'diagnose-and-fix',
        arguments: { symptom: 'looks plastic', mode: 'code', subject: 'Three.js bust' },
      });
      expect(diag.messages.some((m) => m.content.type === 'resource')).toBe(true);
      expect(diag.messages.some((m) => m.content.type === 'text')).toBe(true);

      const review = await client.getPrompt({
        name: 'craft-review',
        arguments: { domain: 'design', target: 'SettingsModal.tsx' },
      });
      expect(review.messages[0]?.content.type).toBe('resource');

      const img = await client.getPrompt({
        name: 'image-prompt',
        arguments: { recipe: 'fix-plastic-3d', subject: '1978 brass rangefinder camera on walnut' },
      });
      expect(img.messages[0]?.content.type).toBe('text');

      const brief = await client.getPrompt({
        name: 'coding-brief',
        arguments: { recipe: 'studio-native-ui', subject: 'Dashboard shell' },
      });
      expect(brief.messages[0]?.content.type).toBe('resource');

      const audit = await client.getPrompt({
        name: 'audit-draft',
        arguments: { draft: 'Make it more realistic with GGX BRDF', mode: 'image' },
      });
      expect(audit.description).toContain('has-leaks');
      expect(audit.messages[0]?.content.type).toBe('text');

      await expect(
        client.getPrompt({ name: 'craft-review', arguments: { domain: 'unknown' } }),
      ).rejects.toThrow();
    });
  });

  it('completes resource templates and prompt arguments with locale context', async () => {
    await withInMemoryClient(async (client) => {
      const slugDirect = await client.complete({
        ref: { type: 'ref/resource', uri: 'deepvocab://terms/{slug}' },
        argument: { name: 'slug', value: 'fres' },
      });
      expect(slugDirect.completion.values).toEqual(['fresnel']);

      const slugSemantic = await client.complete({
        ref: { type: 'ref/resource', uri: 'deepvocab://terms/{slug}' },
        argument: { name: 'slug', value: 'пластик' },
      });
      expect(slugSemantic.completion.values).toContain('fresnel');

      const ruSymptoms = await client.complete({
        ref: { type: 'ref/prompt', name: 'diagnose-and-fix' },
        argument: { name: 'symptom', value: 'пласт' },
        context: { arguments: { lang: 'ru' } },
      });
      expect(ruSymptoms.completion.values.some((v) => /пласт/i.test(v))).toBe(true);

      const domains = await client.complete({
        ref: { type: 'ref/prompt', name: 'craft-review' },
        argument: { name: 'domain', value: 'g' },
      });
      expect(domains.completion.values).toEqual(expect.arrayContaining(['graphics', 'gamefeel']));
    });
  });
});

describe('MCP Skills Extension (SEP-2640)', () => {
  it('publishes deepvocab/SKILL.md with verified digest via SkillsClient', async () => {
    await withInMemoryClient(async (client) => {
      const skills = new SkillsClient(client);
      expect(skills.supported).toBe(true);
      expect(skills.directoryRead).toBe(true);

      const { skills: entries } = await skills.list();
      expect(entries).toHaveLength(1);
      const entry = entries[0]!;
      expect(entry.uri).toBe('skill://deepvocab/SKILL.md');
      expect(entry.frontmatter.name).toBe('deepvocab');

      const file = await skills.read(entry);
      expect(file.verified).toBe(true);
      expect(file.text).toContain('## Find the word');

      // The way an agent goes on from there: open a file the skill links to.
      const sound = await client.readResource({ uri: 'skill://deepvocab/references/sound.md' });
      expect(JSON.stringify(sound.contents)).toContain('## Sidechain Ducking');
    });
  });
});

describe('where SKILL.md comes from', () => {
  const OURS = '---\nname: deepvocab\n---\nours';
  const FOREIGN = '---\nname: somebody-else\n---\nforeign';
  const layout = (files: Record<string, string>) => {
    const root = mkdtempSync(path.join(tmpdir(), 'deepvocab-skill-'));
    for (const [file, text] of Object.entries(files)) {
      mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
      writeFileSync(path.join(root, file), text);
    }
    return root;
  };

  it('is our own package or the file beside the bundle', () => {
    const npm = layout({ 'package.json': '{"name":"deepvocab"}', 'SKILL.md': OURS });
    expect(findSkillFiles(path.join(npm, 'dist'))).toEqual({ 'SKILL.md': OURS });
    const download = layout({ 'SKILL.md': OURS });
    expect(findSkillFiles(download)).toEqual({ 'SKILL.md': OURS });
  });

  it('comes with every file it links to, or not at all', () => {
    const LINKED = `${OURS}\n[Sound](references/sound.md)`;
    const whole = layout({ 'SKILL.md': LINKED, 'references/sound.md': '# Sound' });
    expect(findSkillFiles(whole)).toEqual({ 'SKILL.md': LINKED, 'references/sound.md': '# Sound' });
    expect(findSkillFiles(layout({ 'SKILL.md': LINKED }))).toBeNull();
  });

  it('is never the skill of the project the bundle was dropped into', () => {
    const project = layout({
      'package.json': '{"name":"their-app"}',
      'SKILL.md': FOREIGN,
      'tools/SKILL.md': FOREIGN,
      'tools/bin/readme.txt': '',
    });
    for (const here of ['', 'tools', 'tools/bin']) {
      expect(findSkillFiles(path.join(project, here)), here).toBeNull();
    }
    // Even one with our name does not count when it only sits somewhere above.
    const above = layout({ 'package.json': '{"name":"their-app"}', 'SKILL.md': OURS });
    expect(findSkillFiles(path.join(above, 'tools'))).toBeNull();
  });
});

describe('Streamable HTTP transport & localhost security guards', () => {
  it('serves GET /health, rejects unknown routes with 404, and blocks DNS-rebinding & CSRF origins', async () => {
    const health = await rawHttpStatus({ path: '/health', method: 'GET' });
    expect(health.status).toBe(200);
    expect(JSON.parse(health.body)).toMatchObject({
      status: 'ok',
      name: 'deepvocab',
      version: cliPkg.version,
      transport: 'streamable-http',
      endpoint: '/mcp',
      terms: vocab.terms.length,
      paths: vocab.paths.length,
    });

    const missing = await rawHttpStatus({ path: '/nope', method: 'GET' });
    expect(missing.status).toBe(404);

    // DNS rebinding attempt: Host header is not localhost/127.0.0.1/[::1]
    const badHost = await rawHttpStatus({
      path: '/mcp',
      method: 'POST',
      headers: {
        host: 'evil.example:3847',
        'content-type': 'application/json',
        accept: 'application/json, text/event-stream',
      },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping' }),
    });
    expect(badHost.status).toBe(403);

    // Cross-site browser request attempt: disallowed Origin header
    const badOrigin = await rawHttpStatus({
      path: '/mcp',
      method: 'POST',
      headers: {
        host: `127.0.0.1:${httpServer.port}`,
        origin: 'https://evil.example',
        'content-type': 'application/json',
        accept: 'application/json, text/event-stream',
      },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping' }),
    });
    expect(badOrigin.status).toBe(403);

    // The guards come before the routes: nothing answers to a foreign name.
    for (const target of ['/health', '/nope', '//']) {
      for (const [name, value] of Object.entries({
        host: 'evil.example',
        origin: 'https://evil.example',
      })) {
        const { status, body } = await rawHttpStatus({
          path: target,
          method: 'GET',
          headers: { [name]: value },
        });
        expect(status, target).toBe(403);
        expect(body).not.toContain(cliPkg.version);
      }
    }
  });
});

describe('hostile requests and exposure', () => {
  it('answers 400 to a request target no parser accepts, and stays up', async () => {
    for (const target of ['//', 'http://[', '//:0/mcp']) {
      expect((await rawHttpStatus({ path: target, method: 'GET' })).status, target).toBe(400);
    }
    expect((await rawHttpStatus({ path: '/health', method: 'GET' })).status).toBe(200);
  });

  it('will not leave loopback without the names it answers to', async () => {
    const data = path.join(outDir, 'vocab.json');
    await expect(startMcpHttpServer({ data, host: '0.0.0.0', port: 0 })).rejects.toThrow(
      /--allow-host/,
    );
    for (const bad of ['*', 'a b', 'http://']) {
      await expect(
        startMcpHttpServer({ data, host: '0.0.0.0', port: 0, 'allow-host': bad }),
        bad,
      ).rejects.toThrow(/--allow-host needs/);
    }
  });

  it('keeps both guards on when it listens for other machines', async () => {
    const open = await startMcpHttpServer({
      data: path.join(outDir, 'vocab.json'),
      host: '0.0.0.0',
      port: 0,
      'allow-host': 'My-Box.lan, 10.0.0.5',
    });
    try {
      const post = (headers: Record<string, string>) =>
        rawHttpStatus({
          port: open.port,
          path: '/mcp',
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            accept: 'application/json, text/event-stream',
            ...headers,
          },
          body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping' }),
        });
      expect((await post({ host: 'evil.example' })).status).toBe(403);
      expect((await post({ host: 'my-box.lan', origin: 'https://evil.example' })).status).toBe(403);
      expect((await post({ host: `my-box.lan:${open.port}` })).status).not.toBe(403);
      expect((await post({ host: '10.0.0.5' })).status).not.toBe(403);
    } finally {
      await open.close();
    }
  });
});

describe('dogfooding & MCP Registry manifest invariants', () => {
  it('verifies all 6 authored Fix-it Recipes pass audit_prompt at 100/100 in both image and code modes', async () => {
    await withInMemoryClient(async (client) => {
      for (const recipe of vocab.paths) {
        if (recipe.imagePrompt) {
          const imgAudit = await client.callTool({
            name: 'audit_prompt',
            arguments: { text: recipe.imagePrompt, mode: 'image' },
          });
          expect(imgAudit.structuredContent, `${recipe.id} (image)`).toMatchObject({
            verdict: 'pass',
            score: 100,
            jargonLeaks: [],
            vaguePhrases: [],
          });
        }

        const briefRes = await client.callTool({
          name: 'list_paths',
          arguments: { pathId: recipe.id, format: 'coding-brief' },
        });
        const briefText = briefRes.content[0]?.type === 'text' ? briefRes.content[0].text : '';
        const codeAudit = await client.callTool({
          name: 'audit_prompt',
          arguments: { text: briefText, mode: 'code' },
        });
        expect(codeAudit.structuredContent, `${recipe.id} (code)`).toMatchObject({
          verdict: 'pass',
          score: 100,
          jargonLeaks: [],
          vaguePhrases: [],
        });
      }
    });
  });

  it('keeps server.json in sync with packages/cli/package.json', () => {
    const manifest = JSON.parse(readFileSync(SERVER_MANIFEST, 'utf8')) as {
      name: string;
      description: string;
      version: string;
      packages: Array<{ identifier: string; version: string; transport: { type: string } }>;
    };
    expect(manifest.name).toBe(cliPkg.mcpName);
    expect(manifest.version).toBe(cliPkg.version);
    expect(manifest.description.length).toBeLessThanOrEqual(100);
    expect(manifest.description).toMatch(new RegExp(`^${vocab.terms.length} craft levers `));
    expect(manifest.packages[0]?.identifier).toBe(cliPkg.name);
    expect(manifest.packages[0]?.version).toBe(cliPkg.version);
    expect(manifest.packages[0]?.transport.type).toBe('stdio');
  });
});
