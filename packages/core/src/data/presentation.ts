/**
 * Presentation classifier: every term pairs with either a real-time WebGL2 PBR
 * `3d` studio scene or a real-math interactive `lab`.
 */
import {
  isStudio3DSpecimen,
  type PresentationKind,
  type TermPresentation,
  type VocabTerm,
} from '../types/vocab';

export function getTermPresentation(term: Pick<VocabTerm, 'specimenId'>): TermPresentation {
  const { specimenId } = term;
  return isStudio3DSpecimen(specimenId) ? { kind: '3d', specimenId } : { kind: 'lab', specimenId };
}

/** Presentation counts for any subset of terms (rail footer, crumbs, docs). */
export function countPresentations(
  terms: readonly Pick<VocabTerm, 'specimenId'>[],
): Record<PresentationKind, number> {
  const counts: Record<PresentationKind, number> = { '3d': 0, lab: 0 };
  for (const t of terms) counts[getTermPresentation(t).kind] += 1;
  return counts;
}
