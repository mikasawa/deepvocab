import { describe, expect, it } from 'vite-plus/test';
import { DOMAINS } from '../data/domains';
import { FAULTS } from '../data/faults';
import { GUIDED_PATHS } from '../data/paths';
import { SPECIMEN_CATALOG } from '../data/specimens';
import type { PartialLocalePack } from '../i18n/types';
import {
  formatDatasetErrors,
  validateDataset,
  validateLocalePack,
  type DatasetErrorCode,
} from '../lib/validate-dataset';
import { SPECIMEN_IDS, type DomainDefinition, type SpecimenId } from '../types/vocab';
import {
  FIXTURE_DOMAINS,
  FIXTURE_FAULTS,
  FIXTURE_PATHS,
  FIXTURE_RU,
  FIXTURE_SPECIMENS,
  cloneDomains,
} from './fixtures';

const codes = (domains: DomainDefinition[], paths = FIXTURE_PATHS) =>
  validateDataset(domains, paths).map((e) => e.code);

function mutate(fn: (domains: DomainDefinition[]) => void): DatasetErrorCode[] {
  const domains = cloneDomains();
  fn(domains);
  return codes(domains);
}

const graphics = (d: DomainDefinition[]) => d[0] as DomainDefinition;
const firstTerm = (d: DomainDefinition[]) =>
  graphics(d).terms[0] as DomainDefinition['terms'][number];

describe('validateDataset · fixtures', () => {
  it('accepts a clean dataset', () => {
    expect(
      validateDataset(FIXTURE_DOMAINS, FIXTURE_PATHS, FIXTURE_SPECIMENS, FIXTURE_FAULTS),
    ).toEqual([]);
  });

  it('catches duplicate term ids across domains', () => {
    expect(
      mutate((d) => {
        const clone = structuredClone(firstTerm(d));
        clone.domainId = 'motion';
        clone.categoryId = 'physics';
        d[2]?.terms.push(clone);
      }),
    ).toContain('duplicate-term-id');
  });

  it('catches duplicate domain ids', () => {
    expect(mutate((d) => d.push(structuredClone(graphics(d))))).toContain('duplicate-domain-id');
  });

  it('catches dangling related ids', () => {
    expect(mutate((d) => firstTerm(d).relatedIds.push('does-not-exist'))).toContain(
      'dangling-related',
    );
  });

  it('catches self-links', () => {
    expect(mutate((d) => firstTerm(d).relatedIds.push(firstTerm(d).id))).toContain('self-related');
  });

  it('catches empty English text, including whitespace-only strings', () => {
    const errors = (() => {
      const d = cloneDomains();
      firstTerm(d).summary = '   ';
      firstTerm(d).insteadOf[0] = '';
      return validateDataset(d);
    })();
    expect(errors.filter((e) => e.code === 'empty-text').map((e) => e.path)).toEqual([
      'graphics.terms[fresnel].summary',
      'graphics.terms[fresnel].insteadOf[0]',
    ]);
  });

  it('requires a trigger highlight to appear verbatim in the prompt fragment', () => {
    expect(mutate((d) => (firstTerm(d).triggerHighlight = 'Schlick Fresnel'))).toContain(
      'trigger-not-in-prompt',
    );
    expect(mutate((d) => (firstTerm(d).triggerHighlight = 'apply FRESNEL'))).not.toContain(
      'trigger-not-in-prompt',
    );
  });

  it('requires every term to own exactly one specimen', () => {
    expect(mutate((d) => (firstTerm(d).specimenId = '' as SpecimenId))).toContain(
      'missing-specimen',
    );
    expect(mutate((d) => (graphics(d).terms[1]!.specimenId = firstTerm(d).specimenId))).toContain(
      'shared-specimen',
    );
  });

  it('catches invalid categoryId', () => {
    expect(mutate((d) => (firstTerm(d).categoryId = 'nope'))).toContain('invalid-category');
  });

  it('catches empty insteadOf and relatedIds', () => {
    const result = mutate((d) => {
      firstTerm(d).insteadOf = [];
      firstTerm(d).relatedIds = [];
    });
    expect(result).toEqual(expect.arrayContaining(['empty-insteadof', 'empty-related']));
  });

  it('catches invalid specimen ids, domain mismatches and bad slugs', () => {
    const result = mutate((d) => {
      firstTerm(d).specimenId = 'warp-drive' as SpecimenId;
      firstTerm(d).domainId = 'audio';
      graphics(d).categories[0]!.domainId = 'audio';
      graphics(d).terms[1]!.id = 'Bad Slug';
    });
    expect(result).toEqual(
      expect.arrayContaining([
        'invalid-specimen',
        'term-domain-mismatch',
        'category-domain-mismatch',
        'invalid-slug',
      ]),
    );
  });

  it('catches guided paths pointing at missing terms or domains', () => {
    const result = codes(cloneDomains(), [
      { ...FIXTURE_PATHS[0]!, termIds: ['fresnel', 'ghost'], domainIds: ['nowhere'] },
      { ...FIXTURE_PATHS[0]!, termIds: [] },
    ]);
    expect(result).toEqual(
      expect.arrayContaining([
        'path-dangling-term',
        'path-invalid-domain',
        'path-empty',
        'duplicate-path-id',
      ]),
    );
  });

  it('catches core terms outside the route, duplicate terms, optional/core drift, and bad covers', () => {
    const base = FIXTURE_PATHS[0]!;
    const result = codes(cloneDomains(), [
      {
        ...base,
        termIds: ['fresnel', 'fresnel'],
        coreTermIds: ['fresnel', 'contact-shadows'],
        steps: [
          { termId: 'fresnel', why: 'x', lookFor: 'y', optional: true },
          { termId: 'ghost', why: 'x', lookFor: 'y' },
        ],
        coverSpecimenId: 'warp-drive' as SpecimenId,
      },
    ]);
    expect(result).toEqual(
      expect.arrayContaining([
        'path-duplicate-term',
        'path-optional-mismatch',
        'path-term-outside-route',
        'path-dangling-term',
        'path-invalid-cover',
      ]),
    );
  });

  it('catches duplicate fault ids and faults pointing at missing terms or recipes', () => {
    const errors = validateDataset(
      FIXTURE_DOMAINS,
      FIXTURE_PATHS,
      [],
      [
        { id: 'plastic', phrase: 'looks plastic', termIds: ['ghost'], recommendedPathId: 'nope' },
        { id: 'plastic', phrase: ' ', termIds: ['fresnel'] },
      ],
    );
    expect(errors.map((e) => e.code)).toEqual([
      'fault-dangling-term',
      'fault-dangling-path',
      'duplicate-fault-id',
      'empty-text',
    ]);
  });

  it('formats a readable report', () => {
    const report = formatDatasetErrors(
      validateDataset([{ ...FIXTURE_DOMAINS[1]!, terms: [] }, FIXTURE_DOMAINS[1]!]),
    );
    expect(report).toContain('[duplicate-domain-id] gamefeel:');
  });
});

describe('specimen catalog', () => {
  it('flags specimens whose term does not use them', () => {
    const swapped = FIXTURE_SPECIMENS.map((s, i) =>
      i === 0 ? { ...s, termId: 'microfacet-roughness' } : s,
    );
    expect(validateDataset(FIXTURE_DOMAINS, [], swapped).map((e) => `${e.code} ${e.path}`)).toEqual(
      ['specimen-term-mismatch specimens[fresnel-brdf].termId'],
    );
  });

  it('declares every SpecimenId exactly once with English copy', () => {
    expect(SPECIMEN_CATALOG.map((s) => s.id).toSorted()).toEqual([...SPECIMEN_IDS].toSorted());
    expect(validateDataset([], [], SPECIMEN_CATALOG)).toEqual([]);
  });

  it('flags specimens whose term is missing regardless of domainId typos', () => {
    const errors = validateDataset(FIXTURE_DOMAINS, [], SPECIMEN_CATALOG);
    const missing = errors.filter((e) => e.code === 'specimen-term-missing').map((e) => e.path);
    expect(missing).toContain('specimens[pcss-contact-shadows].termId');
    expect(missing).toContain('specimens[audio-occlusion].termId');
    expect(missing).not.toContain('specimens[fresnel-brdf].termId');
  });
});

const checkPack = (pack: PartialLocalePack) =>
  validateLocalePack(pack, FIXTURE_DOMAINS, FIXTURE_PATHS, FIXTURE_SPECIMENS, FIXTURE_FAULTS);

describe('validateLocalePack', () => {
  it('accepts a pack that only uses known keys', () => {
    expect(checkPack(FIXTURE_RU)).toEqual([]);
  });

  it('flags content keys the dataset does not have', () => {
    const pack = {
      ...FIXTURE_RU,
      terms: { ...FIXTURE_RU.terms, pcss: { summary: 'x' } },
      faults: { ...FIXTURE_RU.faults, muddy: { phrase: 'x' } },
    };
    expect(checkPack(pack).map((e) => e.path)).toEqual(['ru.terms.pcss', 'ru.faults.muddy']);
  });

  it('flags UI placeholder drift, unknown UI/plural keys and mismatched value types', () => {
    const errors = checkPack({
      ...FIXTURE_RU,
      ui: {
        pack: { overloadWarning: 'Больше терминов.', title: { nested: 'wrong-type' } },
        eye: { result: { sharp: { one: 'один', other: '{n} слов', bogusPlural: '{count}' } } },
        bogus: 'x',
      },
    } as unknown as PartialLocalePack);
    expect(errors.map((e) => `${e.code} ${e.path}`)).toEqual([
      'placeholder-mismatch ru.ui.pack.overloadWarning',
      'invalid-locale-type ru.ui.pack.title',
      'placeholder-mismatch ru.ui.eye.result.sharp.other',
      'unknown-locale-key ru.ui.eye.result.sharp.bogusPlural',
      'unknown-locale-key ru.ui.bogus',
    ]);
  });
});

describe('live dataset', () => {
  it('passes every integrity rule', () => {
    expect(DOMAINS.length).toBeGreaterThan(0);
    const errors = validateDataset(DOMAINS, GUIDED_PATHS, SPECIMEN_CATALOG, FAULTS);
    expect(errors, formatDatasetErrors(errors)).toEqual([]);
  });
});
