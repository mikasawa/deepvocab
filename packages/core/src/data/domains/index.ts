/**
 * Domain registry. To add a domain: create `src/data/domains/<id>.ts` exporting a
 * `DomainDefinition`, import it here and append it to `DOMAINS`. No UI changes.
 */
import { AUDIO_DOMAIN } from './audio';
import { DESIGN_DOMAIN } from './design';
import { GAMEFEEL_DOMAIN } from './gamefeel';
import { GRAPHICS_DOMAIN } from './graphics';
import { MOTION_DOMAIN } from './motion';
import type { DomainDefinition, DomainId, VocabTerm } from '../../types/vocab';

export const DOMAINS: readonly DomainDefinition[] = [
  GRAPHICS_DOMAIN,
  GAMEFEEL_DOMAIN,
  DESIGN_DOMAIN,
  MOTION_DOMAIN,
  AUDIO_DOMAIN,
];

export const ALL_TERMS: readonly VocabTerm[] = DOMAINS.flatMap((d) => d.terms);

export const TERM_BY_ID: ReadonlyMap<string, VocabTerm> = new Map(ALL_TERMS.map((t) => [t.id, t]));

export const DOMAIN_BY_ID: ReadonlyMap<DomainId, DomainDefinition> = new Map(
  DOMAINS.map((d) => [d.id, d]),
);

/** Resolves `relatedIds` in authored order, silently skipping unknown IDs. */
export function getRelatedTerms(term: VocabTerm): VocabTerm[] {
  return term.relatedIds.flatMap((id) => {
    const related = TERM_BY_ID.get(id);
    return related && related.id !== term.id ? [related] : [];
  });
}
