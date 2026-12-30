/**
 * The pair of pictures behind every word. Scenes use the shader renders in
 * `3d-fallbacks/` plus a small copy in `wall/`; labs are captured from the site
 * itself, once per theme. `scripts/render-share-cards.mjs --wall` renders `wall/`.
 */
import { getTermPresentation } from '@deepvocab/core/data/presentation';
import type { VocabTerm } from '@deepvocab/core/types';
import type { SpecimenTheme } from '@/components/specimens/types';
import { assetUrl } from '@/lib/assets';

/** Where to look when a scene is cropped: x and y in percent. The middle if absent. */
const FOCUS: Readonly<Record<string, readonly [number, number]>> = {
  'motivated-lighting': [64, 50],
  'volumetric-fog': [62, 60],
  'color-bleeding': [50, 45],
  'edge-wear': [46, 52],
  'microfacet-roughness': [54, 55],
  'kelvin-color-temperature': [50, 50],
  'multi-bounce-gi': [48, 50],
  'gerstner-waves': [58, 50],
  'height-stratified-wear': [62, 50],
  'bokeh-depth-of-field': [52, 50],
  'macro-waviness': [70, 50],
  'subsurface-scattering': [50, 50],
  'tone-mapping': [47, 50],
};

/** Upright subjects, which earn an upright frame. */
const PORTRAITS = new Set([
  'rim-light',
  'color-bleeding',
  'kelvin-color-temperature',
  'subsurface-scattering',
  'tone-mapping',
]);

/** Scenes with a diagram beside them, which only make sense uncropped. */
const DIPTYCHS = new Set([
  'family-of-angles',
  'shift-lens',
  'notan',
  'lost-and-found-edges',
  'counterchange',
]);

/** Scenes that open on their first state alone, with no seam across them. */
const UNSPLIT = new Set([
  ...DIPTYCHS,
  'negative-fill',
  'tangents',
  'primary-secondary-tertiary-forms',
]);

/**
 * Labs that are one picture on both sides, so a seam can cross them. The others
 * hold text or a diagram that moves: cut in the middle they read as a fault, so
 * the whole picture changes at once.
 */
const SEAMED_LABS = new Set([
  'apca-perceptual-contrast',
  'bloom',
  'compression-and-release',
  'concentric-border-radius',
  'dark-cockpit',
  'hitstop',
  'hysteresis',
  'oklch-color-space',
  'tonal-layering',
]);

export const flips = (term: Pick<VocabTerm, 'id' | 'specimenId'>) =>
  getTermPresentation(term).kind === 'lab' && !SEAMED_LABS.has(term.id);
export const isDiptych = (id: string) => DIPTYCHS.has(id);
export const isUnsplit = (id: string) => UNSPLIT.has(id);
export const isPortrait = (id: string) => PORTRAITS.has(id);

export function focusOf(id: string): string {
  const [x, y] = FOCUS[id] ?? [50, 50];
  return `${x}% ${y}%`;
}

export type Side = 'before' | 'after';

export interface PictureSource {
  src: string;
  srcSet?: string;
}

export function pictureOf(
  term: Pick<VocabTerm, 'id' | 'specimenId'>,
  side: Side,
  theme: SpecimenTheme,
): PictureSource {
  if (getTermPresentation(term).kind === 'lab') {
    return { src: assetUrl(`wall/${term.id}${theme === 'dark' ? '-dark' : ''}-${side}.webp`) };
  }
  // the larger one is 1280 pixels wide or more; for the browser's choice that is enough to know
  const full = assetUrl(`3d-fallbacks/${term.id}-${side}.webp`);
  return { src: full, srcSet: `${assetUrl(`wall/${term.id}-${side}.webp`)} 640w, ${full} 1280w` };
}
