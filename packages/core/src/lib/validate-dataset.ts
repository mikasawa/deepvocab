/**
 * Reusable dataset integrity validator. Returns structured error records so the
 * test suite, CI and future contributor tooling can all report precisely.
 * `validateLocalePack` checks a translation pack against the English base.
 */
import { EN_UI } from '../i18n/en';
import type { AnyPack } from '../i18n/types';
import { PLACEHOLDER_RE, PLURAL_KEYS, SLUG_RE, isRecord } from './shared';
import {
  SPECIMEN_IDS,
  TERM_LEVELS,
  type DomainDefinition,
  type Fault,
  type GuidedPath,
  type SpecimenMeta,
} from '../types/vocab';

export type DatasetErrorCode =
  | 'duplicate-domain-id'
  | 'duplicate-category-id'
  | 'duplicate-term-id'
  | 'duplicate-specimen-id'
  | 'category-domain-mismatch'
  | 'term-domain-mismatch'
  | 'invalid-category'
  | 'invalid-level'
  | 'invalid-slug'
  | 'empty-term-name'
  | 'empty-text'
  | 'empty-insteadof'
  | 'trigger-not-in-prompt'
  | 'empty-related'
  | 'dangling-related'
  | 'self-related'
  | 'invalid-specimen'
  | 'missing-specimen'
  | 'shared-specimen'
  | 'specimen-term-missing'
  | 'specimen-term-mismatch'
  | 'path-empty'
  | 'path-dangling-term'
  | 'path-term-outside-route'
  | 'path-duplicate-term'
  | 'path-optional-mismatch'
  | 'path-invalid-domain'
  | 'path-invalid-cover'
  | 'duplicate-path-id'
  | 'duplicate-fault-id'
  | 'fault-dangling-term'
  | 'fault-dangling-path'
  | 'unknown-locale-key'
  | 'invalid-locale-type'
  | 'placeholder-mismatch';

export interface DatasetError {
  code: DatasetErrorCode;
  /** Dotted location, e.g. `graphics.terms[fresnel].summary`. */
  path: string;
  message: string;
}

const SPECIMEN_SET: ReadonlySet<string> = new Set(SPECIMEN_IDS);
const LEVEL_SET: ReadonlySet<string> = new Set(TERM_LEVELS);
const PLURAL_KEY_SET: ReadonlySet<string> = new Set(PLURAL_KEYS);

function isBlank(value: unknown): boolean {
  return typeof value !== 'string' || value.trim() === '';
}

export function validateDataset(
  domains: readonly DomainDefinition[],
  paths: readonly GuidedPath[] = [],
  specimens: readonly SpecimenMeta[] = [],
  faults: readonly Fault[] = [],
): DatasetError[] {
  const errors: DatasetError[] = [];
  const push = (code: DatasetErrorCode, path: string, message: string) =>
    errors.push({ code, path, message });

  const checkText = (text: string | undefined, path: string) => {
    if (isBlank(text)) push('empty-text', path, 'Missing or empty English text.');
  };
  const checkSlug = (id: string, path: string) => {
    if (!SLUG_RE.test(id)) push('invalid-slug', path, `"${id}" is not a kebab-case slug.`);
  };

  // Pass 1: collect IDs.
  const domainIds = new Set<string>();
  const termOwner = new Map<string, string>();
  for (const domain of domains) {
    if (domainIds.has(domain.id)) {
      push('duplicate-domain-id', domain.id, `Domain id "${domain.id}" is declared twice.`);
    }
    domainIds.add(domain.id);
    for (const term of domain.terms) {
      const owner = termOwner.get(term.id);
      if (owner !== undefined) {
        push(
          'duplicate-term-id',
          `${domain.id}.terms[${term.id}]`,
          `Term id "${term.id}" already exists in domain "${owner}".`,
        );
      } else {
        termOwner.set(term.id, domain.id);
      }
    }
  }

  // Pass 2: per-domain structure.
  const specimenOwner = new Map<string, string>();
  for (const domain of domains) {
    const d = domain.id;
    checkSlug(d, `${d}.id`);
    checkText(domain.name, `${d}.name`);
    checkText(domain.shortName, `${d}.shortName`);
    checkText(domain.tagline, `${d}.tagline`);

    const categoryIds = new Set<string>();
    for (const category of domain.categories) {
      const cp = `${d}.categories[${category.id}]`;
      checkSlug(category.id, `${cp}.id`);
      if (categoryIds.has(category.id)) {
        push('duplicate-category-id', cp, `Category "${category.id}" is declared twice.`);
      }
      categoryIds.add(category.id);
      if (category.domainId !== d) {
        push(
          'category-domain-mismatch',
          `${cp}.domainId`,
          `Category declares domain "${category.domainId}" but lives in "${d}".`,
        );
      }
      checkText(category.name, `${cp}.name`);
      checkText(category.description, `${cp}.description`);
    }

    for (const term of domain.terms) {
      const tp = `${d}.terms[${term.id}]`;
      checkSlug(term.id, `${tp}.id`);
      if (isBlank(term.term))
        push('empty-term-name', `${tp}.term`, 'Canonical term name is empty.');
      if (term.domainId !== d) {
        push(
          'term-domain-mismatch',
          `${tp}.domainId`,
          `Term declares domain "${term.domainId}" but lives in "${d}".`,
        );
      }
      if (!categoryIds.has(term.categoryId)) {
        push(
          'invalid-category',
          `${tp}.categoryId`,
          `Category "${term.categoryId}" does not exist in domain "${d}".`,
        );
      }
      if (!LEVEL_SET.has(term.level)) {
        push('invalid-level', `${tp}.level`, `Level "${term.level}" is not allowed.`);
      }

      checkText(term.summary, `${tp}.summary`);
      checkText(term.explanation, `${tp}.explanation`);
      checkText(term.naiveVsCraft?.naive, `${tp}.naiveVsCraft.naive`);
      checkText(term.naiveVsCraft?.craft, `${tp}.naiveVsCraft.craft`);
      checkText(term.promptFragment, `${tp}.promptFragment`);
      checkText(term.pitfall, `${tp}.pitfall`);

      if (term.insteadOf.length < 1) {
        push('empty-insteadof', `${tp}.insteadOf`, 'At least one vague phrase is required.');
      }
      term.insteadOf.forEach((phrase, i) => checkText(phrase, `${tp}.insteadOf[${i}]`));

      if (term.relatedIds.length < 1) {
        push('empty-related', `${tp}.relatedIds`, 'At least one related term is required.');
      }
      for (const relatedId of term.relatedIds) {
        if (relatedId === term.id) {
          push('self-related', `${tp}.relatedIds`, 'A term cannot relate to itself.');
        } else if (!termOwner.has(relatedId)) {
          push(
            'dangling-related',
            `${tp}.relatedIds`,
            `Related term "${relatedId}" does not exist.`,
          );
        }
      }

      const trigger = term.triggerHighlight?.trim();
      if (trigger && !term.promptFragment.toLowerCase().includes(trigger.toLowerCase())) {
        push(
          'trigger-not-in-prompt',
          `${tp}.triggerHighlight`,
          `Trigger "${trigger}" does not appear in the prompt fragment.`,
        );
      }

      if (isBlank(term.specimenId)) {
        push('missing-specimen', `${tp}.specimenId`, 'Every term needs an interactive specimen.');
      } else if (!SPECIMEN_SET.has(term.specimenId)) {
        push('invalid-specimen', `${tp}.specimenId`, `Unknown specimen "${term.specimenId}".`);
      } else {
        const holder = specimenOwner.get(term.specimenId);
        if (holder !== undefined) {
          push(
            'shared-specimen',
            `${tp}.specimenId`,
            `Specimen "${term.specimenId}" is already used by "${holder}".`,
          );
        } else {
          specimenOwner.set(term.specimenId, term.id);
        }
      }
    }
  }

  const hasTerms = termOwner.size > 0;
  const specimenIds = new Set<string>();
  for (const specimen of specimens) {
    const sp = `specimens[${specimen.id}]`;
    if (!SPECIMEN_SET.has(specimen.id)) {
      push('invalid-specimen', `${sp}.id`, `Unknown specimen "${specimen.id}".`);
    }
    if (specimenIds.has(specimen.id)) {
      push('duplicate-specimen-id', sp, `Specimen "${specimen.id}" is declared twice.`);
    }
    specimenIds.add(specimen.id);
    checkText(specimen.title, `${sp}.title`);
    checkText(specimen.subtitle, `${sp}.subtitle`);
    checkText(specimen.physicsNote, `${sp}.physicsNote`);
    const owner = termOwner.get(specimen.termId);
    if (hasTerms && owner === undefined) {
      push(
        'specimen-term-missing',
        `${sp}.termId`,
        `Specimen points at term "${specimen.termId}", which does not exist.`,
      );
    } else if (owner !== undefined && owner !== specimen.domainId) {
      push(
        'specimen-term-mismatch',
        `${sp}.domainId`,
        `Specimen declares domain "${specimen.domainId}" but term "${specimen.termId}" lives in "${owner}".`,
      );
    } else if (owner !== undefined && specimenOwner.get(specimen.id) !== specimen.termId) {
      push(
        'specimen-term-mismatch',
        `${sp}.termId`,
        `Specimen points at "${specimen.termId}" but that term does not use it.`,
      );
    }
  }

  const pathIds = new Set<string>();
  for (const path of paths) {
    const pp = `paths[${path.id}]`;
    checkSlug(path.id, `${pp}.id`);
    if (pathIds.has(path.id)) push('duplicate-path-id', pp, `Path "${path.id}" is declared twice.`);
    pathIds.add(path.id);
    checkText(path.title, `${pp}.title`);
    checkText(path.subtitle, `${pp}.subtitle`);
    checkText(path.symptom, `${pp}.symptom`);
    checkText(path.verification, `${pp}.verification`);
    if (path.termIds.length === 0) push('path-empty', `${pp}.termIds`, 'Path has no terms.');
    const routeTerms = new Set<string>();
    for (const termId of path.termIds) {
      if (routeTerms.has(termId)) {
        push('path-duplicate-term', `${pp}.termIds`, `Term "${termId}" is listed twice.`);
      }
      routeTerms.add(termId);
    }
    const coreSet =
      path.coreTermIds && path.coreTermIds.length > 0 ? new Set(path.coreTermIds) : null;
    const refs: [string, readonly string[]][] = [
      ['termIds', path.termIds],
      ['coreTermIds', path.coreTermIds ?? []],
      ['steps', (path.steps ?? []).map((s) => s.termId)],
    ];
    for (const [field, ids] of refs) {
      for (const termId of ids) {
        if (!termOwner.has(termId)) {
          push('path-dangling-term', `${pp}.${field}`, `Term "${termId}" does not exist.`);
        } else if (field !== 'termIds' && !routeTerms.has(termId)) {
          push(
            'path-term-outside-route',
            `${pp}.${field}`,
            `Term "${termId}" is not listed in the route's termIds.`,
          );
        }
      }
    }
    (path.steps ?? []).forEach((step, i) => {
      checkText(step.why, `${pp}.steps[${i}].why`);
      checkText(step.lookFor, `${pp}.steps[${i}].lookFor`);
      if (
        coreSet &&
        routeTerms.has(step.termId) &&
        (step.optional === true) === coreSet.has(step.termId)
      ) {
        push(
          'path-optional-mismatch',
          `${pp}.steps[${i}].optional`,
          `Step "${step.termId}" optional flag disagrees with coreTermIds.`,
        );
      }
    });
    if (path.coverSpecimenId !== undefined && !SPECIMEN_SET.has(path.coverSpecimenId)) {
      push(
        'path-invalid-cover',
        `${pp}.coverSpecimenId`,
        `Unknown specimen "${path.coverSpecimenId}".`,
      );
    }
    for (const domainId of path.domainIds) {
      if (!domainIds.has(domainId)) {
        push('path-invalid-domain', `${pp}.domainIds`, `Domain "${domainId}" does not exist.`);
      }
    }
  }

  const faultIds = new Set<string>();
  for (const fault of faults) {
    const fp = `faults[${fault.id}]`;
    checkSlug(fault.id, `${fp}.id`);
    if (faultIds.has(fault.id)) {
      push('duplicate-fault-id', fp, `Fault "${fault.id}" is declared twice.`);
    }
    faultIds.add(fault.id);
    checkText(fault.phrase, `${fp}.phrase`);
    for (const termId of fault.termIds) {
      if (!termOwner.has(termId)) {
        push('fault-dangling-term', `${fp}.termIds`, `Term "${termId}" does not exist.`);
      }
    }
    if (fault.recommendedPathId !== undefined && !pathIds.has(fault.recommendedPathId)) {
      push(
        'fault-dangling-path',
        `${fp}.recommendedPathId`,
        `Recipe "${fault.recommendedPathId}" does not exist.`,
      );
    }
  }

  return errors;
}

const placeholders = (text: string): string[] =>
  [...text.matchAll(PLACEHOLDER_RE)].map((m) => m[1] ?? '').sort((a, b) => a.localeCompare(b));

/**
 * Checks a locale pack against the English base at runtime: every content key
 * must exist in the dataset and every UI string must keep English `{placeholders}`.
 */
export function validateLocalePack(
  pack: AnyPack,
  domains: readonly DomainDefinition[],
  paths: readonly GuidedPath[],
  specimens: readonly SpecimenMeta[],
  faults: readonly Fault[],
): DatasetError[] {
  const errors: DatasetError[] = [];
  const push = (code: DatasetErrorCode, path: string, message: string) =>
    errors.push({ code, path, message });
  const known: Record<'domains' | 'terms' | 'specimens' | 'paths' | 'faults', Set<string>> = {
    domains: new Set(domains.map((d) => d.id)),
    terms: new Set(domains.flatMap((d) => d.terms.map((t) => t.id))),
    specimens: new Set(specimens.map((s) => s.id)),
    paths: new Set(paths.map((p) => p.id)),
    faults: new Set(faults.map((f) => f.id)),
  };
  for (const section of ['domains', 'terms', 'specimens', 'paths', 'faults'] as const) {
    for (const key of Object.keys(pack[section])) {
      if (!known[section].has(key)) {
        push('unknown-locale-key', `${pack.locale}.${section}.${key}`, `Unknown ${section} key.`);
      }
    }
  }
  const walk = (base: unknown, over: unknown, path: string) => {
    if (over === undefined) return;
    if (typeof base === 'string') {
      if (typeof over !== 'string') {
        push('invalid-locale-type', `${pack.locale}.ui.${path}`, 'Expected a string value.');
        return;
      }
      const want = placeholders(base);
      // Plural forms may drop `{count}` in `one` ("a term"), but never invent new ones.
      const have = placeholders(over);
      const extra = have.filter((p) => !want.includes(p));
      if (
        extra.length ||
        (!/\.(one|two|few|many|zero)$/.test(path) && want.join() !== have.join())
      ) {
        push(
          'placeholder-mismatch',
          `${pack.locale}.ui.${path}`,
          `Expected placeholders {${want.join('}, {')}} but found {${have.join('}, {')}}.`,
        );
      }
      return;
    }
    if (!isRecord(base) || !isRecord(over)) {
      push('invalid-locale-type', `${pack.locale}.ui.${path}`, 'Expected an object.');
      return;
    }
    const baseIsPlural =
      typeof base.other === 'string' && Object.keys(base).every((k) => PLURAL_KEY_SET.has(k));
    for (const [key, value] of Object.entries(over)) {
      const next = path ? `${path}.${key}` : key;
      const ref = baseIsPlural
        ? PLURAL_KEY_SET.has(key)
          ? base.other
          : undefined
        : Object.hasOwn(base, key)
          ? base[key]
          : undefined;
      if (ref === undefined)
        push('unknown-locale-key', `${pack.locale}.ui.${next}`, 'Unknown UI key.');
      else walk(ref, value, next);
    }
  };
  walk(EN_UI, pack.ui, '');
  return errors;
}

/** Human-readable one-error-per-line report for test failures and CI logs. */
export function formatDatasetErrors(errors: readonly DatasetError[]): string {
  return errors.map((e) => `[${e.code}] ${e.path}: ${e.message}`).join('\n');
}
