/**
 * AI A/B pairs: the same model given the same brief twice, once with the craft
 * lines and once without. Files live in `apps/web/public/ab-proofs/`.
 *
 * `addedLine` and `plainLine` are the words the model was sent. These pairs are
 * the ones worth looking at, not the whole result: `AB_RECORD` has every pair
 * that was scored, with the ties and the losses.
 */
import { splitHighlight } from '../lib/shared.ts';

export type AbProofKind = 'interactive' | 'image';

export interface AbScore {
  before: number;
  after: number;
  delta: number;
}

export interface AbProof {
  id: string;
  /** Terms this proof demonstrates; the first is the one the drawer opens. */
  terms: readonly [string, ...string[]];
  title: string;
  kind: AbProofKind;
  generator: string;
  /** Interactive proofs only: the independent model that scored both blind. */
  judge?: string;
  score?: AbScore;
  /** One-line rubric readout, e.g. `Concentric geometry 21 → 33 / 35`. */
  metric?: string;
  /** Image pairs: the exact prompt both runs shared. Apps: the brief, shortened. */
  basePrompt: string;
  /** Image pairs: the vague sentence the plain run had where the other had `addedLine`. */
  plainLine?: string;
  addedLine: string;
  /** Verbatim slice of `addedLine` to underline as the DeepVocab trigger. */
  highlight: string;
  verdict?: string;
}

const AB_PROOF_DIR = 'ab-proofs/';
/** Native size of every live proof app and every WebP capture. */
export const AB_FRAME = { width: 1280, height: 720 } as const;

export const AB_PROOFS: readonly AbProof[] = [
  {
    id: 'concentric',
    terms: ['concentric-border-radius'],
    title: 'Concentric Border Radius',
    kind: 'interactive',
    generator: 'Claude',
    judge: 'GPT',
    score: { before: 72, after: 90, delta: 18 },
    metric: 'Concentric geometry 21 → 33 / 35',
    basePrompt:
      'Light-mode SaaS workspace panel with nested KPI cards, 24h/7d/30d switcher, filter input and sparkline.',
    addedLine:
      'Enforce concentric border radius (innerRadius = max(0, outerRadius - padding)) across every nested container, preview frame, sub-card, input, pill, and button so all corner curves stay optically parallel. Replace heavy card-in-card borders and muddy drop shadows with 3-step tonal layering (subtle 3–6% luminance steps across canvas, container, and inset surfaces) plus translucent 1px hairline borders.',
    highlight: 'concentric border radius',
    verdict:
      'Derives exact 32 → 20 → 12 → 9 px concentric corners from padding; Control repeats flat radii so corners visibly bulge.',
  },
  {
    id: 'tonal',
    terms: ['tonal-layering'],
    title: 'Tonal Layering',
    kind: 'interactive',
    generator: 'Claude',
    judge: 'GPT',
    score: { before: 83, after: 89, delta: 6 },
    metric: 'Tonal hierarchy 31 → 38 / 40',
    basePrompt:
      'Light-mode SaaS billing workspace with plan cards, recessed search bar, invoice table and floating breakdown popover.',
    addedLine:
      'Build depth with tonal layering: a 3–4 step neutral OKLCH surface ramp (base → card → inset → popover, ΔL ≈ 0.02–0.04 per step) plus 1 px low-alpha hairlines instead of heavy borders, drop shadows and card-in-card boxes.',
    highlight: 'tonal layering',
    verdict:
      'Establishes four calibrated OKLCH lightness planes (0.946 → 0.952 → 0.984 → 1.000) with restrained hairlines; Control repeats white on white with heavier shadows.',
  },
  {
    id: 'dark',
    terms: ['dark-mode-halation'],
    title: 'Dark Mode Elevation',
    kind: 'interactive',
    generator: 'Claude',
    judge: 'GPT',
    score: { before: 84, after: 93, delta: 9 },
    metric: 'Elevation craft 34 → 38 / 40',
    basePrompt:
      'Dark-mode API observability console with metric cards, timeframe toggle, deployment table and open rollout popover.',
    addedLine:
      'Build dark mode elevation from deep ink, not #000: off-white copy (~L 0.92), surfaces that step lighter as they rise, and a 1 px top-edge specular rim on raised layers instead of invisible drop shadows.',
    highlight: 'dark mode elevation',
    verdict:
      'Deliberate OKLCH elevation (0.150 → 0.192 → 0.258) with progressively stronger 1 px top rims (5.5% → 8.5% → 12%) instead of heavy dark shadows.',
  },
  {
    id: 'tabular',
    terms: ['tabular-numerals', 'fitts-law'],
    title: 'Tabular Numerals & Fitts’s Law',
    kind: 'interactive',
    generator: 'Claude',
    judge: 'GPT',
    score: { before: 68, after: 95, delta: 27 },
    metric: 'Typography & target safety +27 pts',
    basePrompt:
      'Live financial telemetry dashboard with ticking balance, 6-row metrics table, refresh/export/delete toolbar.',
    addedLine:
      'Apply tabular numerals (font-variant-numeric: tabular-nums) and right-aligned decimal columns across every live counter, delta, and table metric so ticking figures never jitter horizontally. Use optical display typography: tight negative tracking (-0.03em), tight leading (1.06), and text-wrap: balance on display headings, paired with generous 1.55 leading and calm 58ch measure on descriptive body copy. Honor Fitts’s Law with 44×44px invisible expanded hit areas on compact icon buttons and clear spatial isolation between frequent primary actions and the destructive “Delete Snapshot” control.',
    highlight: 'tabular numerals',
    verdict:
      'Zero decimal-point jitter on live ticks, right-aligned figures, generous ≥ 44 px buttons and isolated Delete prevent misclicks.',
  },
  {
    id: 'motion',
    terms: ['spring-damper', 'interruptible-transitions'],
    title: 'Spring-Damper & Interruptible Motion',
    kind: 'interactive',
    generator: 'Claude',
    judge: 'GPT',
    score: { before: 77, after: 92, delta: 15 },
    metric: 'Spring physics 22 → 32 / 35',
    basePrompt:
      'Interactive project inspector drawer with 3-tab switcher, drag-to-fling handle and 220 ms rapid-toggle stress test.',
    addedLine:
      'Drive motion with spring-damper physics (response 0.3–0.5s, ζ 0.75–1.0) seeded by live velocity instead of fixed duration timers. Make UI transitions use interruptible motion with velocity-preserving spring physics instead of fixed non-interruptible timers.',
    highlight: 'spring-damper physics',
    verdict:
      'Unifies drawer, tab indicator, panel slide and progress bars under one 600 Hz velocity-preserving spring solver; Control falls back to fixed CSS keyframes and instant jumps.',
  },
  {
    id: 'bloom',
    terms: ['bloom'],
    title: 'HDR Bloom',
    kind: 'interactive',
    generator: 'GPT',
    judge: 'Claude',
    score: { before: 66, after: 86, delta: 20 },
    metric: 'HDR bloom fidelity 14 → 35 / 40',
    basePrompt:
      'Dark night audio studio console with glowing vacuum tube, pilot LEDs, VU meter and a matte white calibration card beside it.',
    addedLine:
      'Use energy-conserving multi-mip physically plausible bloom (low blend 0.03–0.06, no hard threshold) so only true HDR sources glow.',
    highlight: 'physically plausible bloom',
    // Cut, never reworded: this is shown as the judge's verdict. The rest said that the control fakes
    // its glow with an 8-bit blur "multiplying energy 3.36×". That number is the sum of its four layer
    // opacities, not an energy: the 8-bit canvas clips, and the slider scales the glow. Score unchanged.
    verdict:
      'Builds true linear-HDR radiance (up to 65×) + 7-level energy-conserving mip pyramid […]',
  },
  {
    id: 'lighting',
    terms: ['motivated-lighting'],
    title: 'Motivated Lighting',
    kind: 'image',
    generator: 'Gemini Image',
    basePrompt:
      'Photorealistic interior photograph of a wooden watchmaker workbench at night with a brass bench lamp switched on, vintage mechanical gears, loupe, and coffee cup on the workbench.',
    plainLine: 'Make the lighting cinematic and atmospheric.',
    addedLine:
      'Use motivated lighting — every highlight and shadow comes from a visible light source in the scene, with zero flat fill.',
    highlight: 'motivated lighting',
  },
  {
    id: 'gobos',
    terms: ['gobos'],
    title: 'Gobos',
    kind: 'image',
    generator: 'Gemini Image',
    basePrompt:
      'Architectural photograph of a quiet minimalist concrete gallery hallway in late afternoon sun with a wooden bench along the wall.',
    plainLine: 'Make the lighting more interesting and atmospheric.',
    addedLine:
      'Project subtle gobo shadows (foliage, blinds, or architectural frames) across flat surfaces to break up uniform light.',
    highlight: 'gobo shadows',
  },
  {
    id: 'modular',
    terms: ['modular-assets'],
    title: 'Modular Assets',
    kind: 'image',
    generator: 'Gemini Image',
    basePrompt:
      'Isometric 3D game environment render of a sci-fi industrial spaceport corridor with walkways, walls, doorways, and pillars.',
    plainLine: 'Make it look detailed like a AAA game.',
    addedLine:
      'Build the environment from global modular assets — repeating architectural pieces snapped to one grid with subtle variation and zero visible seams.',
    highlight: 'global modular assets',
  },
];

export const AB_PROOF_BY_TERM: ReadonlyMap<string, AbProof> = new Map(
  AB_PROOFS.flatMap((proof) => proof.terms.map((termId) => [termId, proof] as const)),
);

export type AbSide = 'before' | 'after';

export function abAsset(proof: AbProof, side: AbSide, ext: 'webp' | 'html', base = '/'): string {
  const prefix = base.endsWith('/') ? base : `${base}/`;
  return `${prefix}${AB_PROOF_DIR}${proof.id}-${side}.${ext}`;
}

/** Splits `addedLine` around `highlight` (case-insensitive) for the orange underline. */
export function splitAbLine(proof: AbProof): [string, string, string] {
  return splitHighlight(proof.addedLine, proof.highlight);
}

/** One scored pair: two builds of one brief, judged by another vendor's model without the key. */
export interface AbRecordEntry {
  subject: string;
  /** What the second build had and the first did not. */
  given: 'whole-skill' | 'craft-lines';
  generator: 'Claude' | 'GPT';
  judge: 'Claude' | 'GPT';
  before: number;
  after: number;
  /** The pair in `AB_PROOFS`, when it is on the site. */
  proof?: string;
}

/**
 * Every pair we had scored, in the order they ran on 17 December 2026. Nothing
 * is left out. Each pair ran once, and the rubrics gave points for the craft the
 * line asks for, so a win says the words were understood and acted on, not that
 * the whole app is better.
 */
export const AB_RECORD: readonly AbRecordEntry[] = [
  {
    subject: '3D studio scene',
    given: 'whole-skill',
    generator: 'GPT',
    judge: 'Claude',
    before: 72,
    after: 80,
  },
  {
    subject: 'Platformer feel',
    given: 'whole-skill',
    generator: 'GPT',
    judge: 'Claude',
    before: 81,
    after: 83,
  },
  {
    subject: 'Level kit',
    given: 'whole-skill',
    generator: 'GPT',
    judge: 'Claude',
    before: 75,
    after: 83,
  },
  {
    subject: 'Game audio mix',
    given: 'whole-skill',
    generator: 'GPT',
    judge: 'Claude',
    before: 82,
    after: 77,
  },
  {
    subject: 'Inbox drawer motion',
    given: 'craft-lines',
    generator: 'GPT',
    judge: 'Claude',
    before: 87,
    after: 84,
  },
  {
    subject: 'Ducking and occlusion',
    given: 'craft-lines',
    generator: 'GPT',
    judge: 'Claude',
    before: 84,
    after: 74,
  },
  {
    subject: 'Media player card',
    given: 'craft-lines',
    generator: 'GPT',
    judge: 'Claude',
    before: 86,
    after: 86,
  },
  {
    subject: 'Workspace panel',
    given: 'craft-lines',
    generator: 'Claude',
    judge: 'GPT',
    before: 72,
    after: 90,
    proof: 'concentric',
  },
  {
    subject: 'Issue tracker',
    given: 'craft-lines',
    generator: 'Claude',
    judge: 'GPT',
    before: 77,
    after: 89,
  },
  {
    subject: 'Treasury dashboard',
    given: 'craft-lines',
    generator: 'Claude',
    judge: 'GPT',
    before: 68,
    after: 95,
    proof: 'tabular',
  },
  {
    subject: 'Billing workspace',
    given: 'craft-lines',
    generator: 'Claude',
    judge: 'GPT',
    before: 83,
    after: 89,
    proof: 'tonal',
  },
  {
    subject: 'Observability console',
    given: 'craft-lines',
    generator: 'Claude',
    judge: 'GPT',
    before: 84,
    after: 93,
    proof: 'dark',
  },
  {
    subject: 'Project inspector',
    given: 'craft-lines',
    generator: 'Claude',
    judge: 'GPT',
    before: 77,
    after: 92,
    proof: 'motion',
  },
  {
    subject: 'Night audio console',
    given: 'craft-lines',
    generator: 'GPT',
    judge: 'Claude',
    before: 66,
    after: 86,
    proof: 'bloom',
  },
];

const tally = (pairs: readonly AbRecordEntry[]) => ({
  total: pairs.length,
  wins: pairs.filter(({ before, after }) => after > before).length,
  ties: pairs.filter(({ before, after }) => after === before).length,
  losses: pairs.filter(({ before, after }) => after < before).length,
});

const skill = tally(AB_RECORD.filter(({ given }) => given === 'whole-skill'));
/** The pairs that answer “does a phrase help?”: a few craft lines against none. */
export const AB_LINE_STATS = tally(AB_RECORD.filter(({ given }) => given === 'craft-lines'));

/** A whole file and a few lines are two different things to give a model, so they count apart. */
export const AB_SPLIT_STATS = {
  skillTotal: skill.total,
  skillWins: skill.wins,
  skillLosses: skill.losses,
  lineTotal: AB_LINE_STATS.total,
  lineWins: AB_LINE_STATS.wins,
  lineTies: AB_LINE_STATS.ties,
  lineLosses: AB_LINE_STATS.losses,
} as const;
