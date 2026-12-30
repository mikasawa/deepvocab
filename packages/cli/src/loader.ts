import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type {
  DomainDefinition,
  Fault,
  GuidedPath,
  Locale,
  SpecimenMeta,
  VocabTerm,
} from '@deepvocab/core/types';
import { LOCALES } from '@deepvocab/core/types';
import type { PartialLocalePack } from '@deepvocab/core/i18n/types';
import { ROUTE_PROMPT_BUDGET } from '@deepvocab/core/lib/prompt-pack';
import { isRecord } from '@deepvocab/core/lib/shared';
import {
  CACHE_TTL_MS,
  DEFAULT_URL,
  errorMessage,
  type LoadOptions,
  type LoadedDataset,
  type RawVocabV2,
} from './types';

function isRawVocab(value: unknown): value is RawVocabV2 {
  return (
    isRecord(value) &&
    value.version === 2 &&
    Array.isArray(value.terms) &&
    Array.isArray(value.domains) &&
    Array.isArray(value.paths) &&
    Array.isArray(value.specimens)
  );
}

function optString(value: string | null | undefined): string | undefined {
  return typeof value === 'string' && value.trim() !== '' ? value : undefined;
}

function hydrateDataset(raw: RawVocabV2): LoadedDataset {
  const baseUrl = (raw.baseUrl ?? DEFAULT_URL).replace(/\/+$/, '');
  const termUrls = new Map<string, string>();
  const pathUrls = new Map<string, string>();

  const terms: VocabTerm[] = raw.terms.map((t) => {
    if (t.url) termUrls.set(t.id, t.url);
    return {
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
      imagePrompt: optString(t.imagePrompt),
      triggerHighlight: optString(t.triggerHighlight),
      pitfall: t.pitfall,
      relatedIds: t.relatedIds,
      specimenId: t.specimenId,
      tags: t.tags ?? [],
    };
  });

  const domains: DomainDefinition[] = raw.domains.map((d) => {
    const domainTerms = terms.filter((t) => t.domainId === d.id);
    const categories = d.categories.map((c) => ({
      id: c.id,
      domainId: d.id,
      name: c.name,
      description: c.description,
      order: c.order,
    }));
    return {
      id: d.id,
      name: d.name,
      shortName: d.shortName,
      tagline: d.tagline,
      accentToken: `--accent-${d.id}`,
      categories,
      terms: domainTerms,
    };
  });

  const specimens: SpecimenMeta[] = raw.specimens.map((s) => ({
    id: s.id,
    termId: s.termId,
    domainId: s.domainId,
    title: s.title,
    subtitle: s.subtitle,
    physicsNote: s.physicsNote,
  }));

  const paths: GuidedPath[] = raw.paths.map((p) => {
    if (p.url) pathUrls.set(p.id, p.url);
    return {
      id: p.id,
      featured: p.featured === true,
      title: p.title,
      subtitle: p.subtitle,
      symptom: optString(p.symptom),
      beforeLabel: optString(p.beforeLabel),
      afterLabel: optString(p.afterLabel),
      domainIds: p.domainIds,
      estimatedMinutes: p.estimatedMinutes,
      termIds: p.termIds,
      coreTermIds: p.coreTermIds ?? undefined,
      coverSpecimenId: p.coverSpecimenId ?? undefined,
      steps: p.steps?.map((s) => ({
        termId: s.termId,
        why: s.why,
        lookFor: s.lookFor,
        optional: s.optional === true,
      })),
      imagePrompt: optString(p.imagePrompt),
      verification: optString(p.verification),
    };
  });

  const faults: Fault[] = (raw.faults ?? []).map((f) => ({
    id: f.id,
    phrase: f.phrase,
    termIds: f.termIds,
    recommendedPathId: optString(f.recommendedPathId),
  }));

  const rawLocales = isRecord(raw.locales) ? raw.locales : {};
  const packs: PartialLocalePack[] = [];
  const packByLocale = new Map<Locale, PartialLocalePack>();
  for (const code of LOCALES) {
    if (code === 'en') continue;
    const overlay = rawLocales[code];
    if (!isRecord(overlay)) continue;
    const pack: PartialLocalePack = {
      locale: code,
      ui: {},
      domains: isRecord(overlay.domains) ? overlay.domains : {},
      terms: isRecord(overlay.terms) ? overlay.terms : {},
      specimens: isRecord(overlay.specimens) ? overlay.specimens : {},
      paths: isRecord(overlay.paths) ? overlay.paths : {},
      faults: isRecord(overlay.faults) ? overlay.faults : {},
    };
    packs.push(pack);
    packByLocale.set(code, pack);
  }

  const rawBudget = raw.presentation?.routePromptBudget;
  const routeBudget: readonly [number, number] =
    Array.isArray(rawBudget) && rawBudget.length === 2 ? rawBudget : ROUTE_PROMPT_BUDGET;

  return {
    baseUrl,
    counts: raw.counts ?? { terms: terms.length, domains: domains.length },
    routeBudget,
    domains,
    specimens,
    paths,
    faults,
    terms,
    packs,
    packByLocale,
    termUrls,
    pathUrls,
  };
}

function readVocabFile(file: string): LoadedDataset {
  const parsed: unknown = JSON.parse(readFileSync(file, 'utf8'));
  if (!isRawVocab(parsed)) throw new Error(`${file} is not a DeepVocab v2 dataset`);
  return hydrateDataset(parsed);
}

/** True for our own npm package, installed or in this repository. */
export function isOwnPackage(dir: string): boolean {
  try {
    const manifest: unknown = JSON.parse(readFileSync(path.join(dir, 'package.json'), 'utf8'));
    return isRecord(manifest) && manifest.name === 'deepvocab';
  } catch {
    return false;
  }
}

/**
 * Our dataset for a script in `here`: right beside the bundle, where the README puts it, or one
 * level up inside our npm package. Any other `vocab.json` above belongs to someone else.
 */
export function findVocabFile(here: string): string | undefined {
  const parent = path.dirname(here);
  return [here, ...(isOwnPackage(parent) ? [parent] : [])]
    .map((dir) => path.join(dir, 'vocab.json'))
    .find((file) => existsSync(file));
}

function cacheFile(baseUrl: string): string {
  const base = process.env.XDG_CACHE_HOME || path.join(homedir(), '.cache');
  const source = baseUrl === DEFAULT_URL ? '' : createHash('sha256').update(baseUrl).digest('hex');
  return path.join(base, 'deepvocab', source, 'vocab.json');
}

async function fetchVocab(base: string): Promise<{ vocab: LoadedDataset; text: string }> {
  const url = `${base}/vocab.json`;
  const response = await fetch(url, { headers: { accept: 'application/json' } });
  if (!response.ok) throw new Error(`GET ${url} → HTTP ${response.status}`);
  const text = await response.text();
  const parsed: unknown = JSON.parse(text);
  if (!isRawVocab(parsed)) throw new Error(`${url} is not a DeepVocab v2 dataset`);
  return { vocab: hydrateDataset(parsed), text };
}

export async function loadVocab(opts: LoadOptions = {}): Promise<LoadedDataset> {
  const explicitFile = opts.data || process.env.DEEPVOCAB_DATA;
  if (explicitFile) return readVocabFile(path.resolve(explicitFile));

  const explicitUrl = opts.url || process.env.DEEPVOCAB_URL;
  if (!explicitUrl && !opts.refresh) {
    const local = findVocabFile(path.dirname(fileURLToPath(import.meta.url)));
    if (local) return readVocabFile(local);
  }

  const base = (explicitUrl || DEFAULT_URL).replace(/\/+$/, '');
  const cache = cacheFile(base);
  const cached = existsSync(cache) ? statSync(cache) : null;
  if (cached && !opts.refresh && Date.now() - cached.mtimeMs < CACHE_TTL_MS) {
    try {
      return readVocabFile(cache);
    } catch {
      // Corrupt cache: fall through to a fresh download.
    }
  }

  try {
    const { vocab, text } = await fetchVocab(base);
    try {
      mkdirSync(path.dirname(cache), { recursive: true });
      writeFileSync(cache, text);
    } catch {
      // Read-only home: still usable, just not cached.
    }
    return vocab;
  } catch (error) {
    if (cached) {
      try {
        const stale = readVocabFile(cache);
        process.stderr.write(
          `deepvocab: refresh failed (${errorMessage(error)}); using stale cache\n`,
        );
        return stale;
      } catch {
        // Stale cache is corrupt too; surface the network error below.
      }
    }
    throw new Error(
      `could not load vocab.json (${errorMessage(error)}). Pass --data <file> or set DEEPVOCAB_DATA.`,
      { cause: error },
    );
  }
}
