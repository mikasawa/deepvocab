/**
 * Shareable addresses: one static page and one preview card per term and per
 * Fix-it Recipe. Everything a link preview says is assembled here from the live
 * dataset, so the app, the static page generator and the card renderer agree.
 */
import { oneLine, routeCoreTermIds } from '../lib/shared';
import type { FaultId, GuidedPath, PathId, TermId, VocabTerm } from '../types/vocab';

export const SITE_NAME = 'DeepVocab';

/**
 * The complaint that matches what the "before" half of the card shows. Each one
 * is quoted from the term's own `insteadOf` list or from a curated fault phrase
 * that lists the term (verified in Vitest).
 */
export const TERM_COMPLAINTS: Readonly<Record<TermId, string>> = {
  'motivated-lighting': 'where is that light coming from',
  'rim-light': 'the figure disappears into the background',
  'volumetric-fog': 'looks too CG',
  gobos: 'the light is too clean and boring',
  'color-bleeding': 'objects look pasted in',
  'contact-shadows': 'the mug floats above the table',
  'bevel-edges': 'the edges look computer generated',
  'microfacet-roughness': 'looks like plastic',
  'specular-occlusion': 'metal glows in cracks',
  'edge-wear': 'the prop looks factory new',
  'height-stratified-wear': 'the dirt looks pasted on evenly',
  'macro-waviness': 'walls look like flat polygons',
  fresnel: 'looks plastic',
  'tone-mapping': 'highlights are clipped',
  'subsurface-scattering': 'wax looks like chalk',
  'bokeh-depth-of-field': 'looks too CG',
  bloom: 'bright lamps have no glow',
  pcss: 'shadows look airbrushed',
  gtao: 'the grooves have no depth',
  'multi-bounce-gi': 'corners turn into black holes',
  'kelvin-color-temperature': 'all the lights are the same white',
  'parallax-occlusion-mapping': 'bricks look like wallpaper',
  'gerstner-waves': 'waves look like rolling tubes',
  'modular-assets': 'pieces do not line up',
  'negative-fill': 'the face has no shape',
  'family-of-angles': 'the metal looks flat and gray',
  'shift-lens': "the building looks like it's falling over",
  'primary-secondary-tertiary-forms': 'lots of detail but it still looks cheap',
  notan: 'it looks like mush as a thumbnail',
  'lost-and-found-edges': 'it looks cut out and pasted on',
  tangents: 'it looks like the lamp is growing out of her head',
  counterchange: 'the subject disappears halfway up',
  hitstop: 'hits feel weak',
  'coyote-time': 'jump fails at the edge',
  'compression-and-release': "the big hall doesn't feel big",
  weenie: 'I keep getting lost',
  softlock: 'I got stuck and had to start over',
  'shuffle-bag': 'the random is rigged',
  'concentric-border-radius': 'inner corners look wrong',
  'tonal-layering': 'too many borders',
  'dark-mode-halation': 'cards disappear in dark mode',
  'tabular-numerals': 'numbers in the table look messy',
  'fitts-law': 'I keep missing the button',
  'optical-alignment': 'the play icon is not in the middle',
  'visual-hierarchy': 'everything looks equally important',
  'typographic-measure': 'I keep losing my line',
  'apca-perceptual-contrast': 'passes contrast but still hard to read',
  'oklch-color-space': 'palette looks uneven',
  mece: 'the categories feel random',
  'information-scent': 'I had to click everything to find it',
  'small-multiples': 'it is a spaghetti chart',
  'poka-yoke': 'we added a warning and they still do it',
  'natural-mapping': 'I always turn on the wrong one',
  'dark-cockpit': 'the dashboard is a Christmas tree',
  'make-illegal-states-unrepresentable': 'it shows a spinner and an error at once',
  'state-architecture': "it stopped and I didn't notice",
  'spring-damper': 'UI feels robotic',
  'interruptible-transitions': 'the animation glitches if I click fast',
  hysteresis: 'hover flickers',
  twinning: 'the character moves like a robot',
  'moving-hold': 'it looks dead when it stops',
  'sidechain-ducking': 'music drowns out dialogue',
  'audio-occlusion': 'sound behind wall feels fake',
  worldizing: 'the music sounds pasted on top',
};

/** The curated fault each recipe answers (its `recommendedPathId` points back). */
export const RECIPE_FAULTS: Readonly<Record<PathId, FaultId>> = {
  'fix-plastic-3d': 'plastic',
  'cinematic-lighting-stack': 'fake-light',
  'atmosphere-optics-camera': 'sterile',
  'studio-native-ui': 'cluttered',
  'fix-dark-mode-craft': 'dark-mode',
  'tactile-game-motion-audio': 'floaty',
};

export type SharePage = { kind: 'term'; id: string } | { kind: 'recipe'; id: string };

const SEGMENTS = { term: 't', recipe: 'fix' } as const;
const PAGE_RE = /^(t|fix)\/([a-z0-9-]{1,64})(?:\/(?:index\.html)?)?$/;

/** Site-relative address without a leading slash, e.g. `t/contact-shadows/`. */
export function sharePath(page: SharePage): string {
  return `${SEGMENTS[page.kind]}/${page.id}/`;
}

/** Reads a site-relative address back. The caller checks that the id exists. */
export function parseSharePath(relativePath: string): SharePage | undefined {
  const match = PAGE_RE.exec(relativePath.replace(/^\/+/, '').toLowerCase());
  const id = match?.[2];
  if (!id) return undefined;
  return { kind: match[1] === SEGMENTS.term ? 'term' : 'recipe', id };
}

/** Site-relative preview image, e.g. `share/t-contact-shadows.jpg`. */
export function shareImagePath(page: SharePage): string {
  return `share/${SEGMENTS[page.kind]}-${page.id}.jpg`;
}

export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 } as const;

export function termComplaint(term: Pick<VocabTerm, 'id' | 'insteadOf'>): string {
  const curated = Object.entries(TERM_COMPLAINTS).find(([id]) => id === term.id)?.[1];
  return curated ?? term.insteadOf[0] ?? '';
}

export function termPageTitle(term: Pick<VocabTerm, 'term'>): string {
  return `${term.term}: before and after — ${SITE_NAME}`;
}

export function termPageDescription(
  term: Pick<VocabTerm, 'id' | 'term' | 'summary' | 'insteadOf'>,
): string {
  return `Instead of “${termComplaint(term)}”, ask for ${term.term}. ${oneLine(term.summary)}`;
}

export function recipePageTitle(path: Pick<GuidedPath, 'title'>): string {
  return `${path.title} — ${SITE_NAME}`;
}

export function recipePageDescription(path: Pick<GuidedPath, 'subtitle'>): string {
  return oneLine(path.subtitle);
}

export function recipeTermCount(path: Pick<GuidedPath, 'termIds' | 'coreTermIds'>): number {
  return routeCoreTermIds(path).length;
}
