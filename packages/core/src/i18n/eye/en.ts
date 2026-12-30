/**
 * Copy for the eye test (`/eye/`). Each locale keeps its own small module: the
 * game loads only this file, and the full locale pack mounts it as `ui.eye`.
 */
import type { EyeTrialId } from '../../data/eye-trials';
import type { Plural } from '../../lib/i18n';

export interface EyeTrialCopy {
  /** Native name of the term; English repeats the canonical term. */
  name: string;
  /** The single parameter that differs. */
  param: string;
  /** What the difference was. Never mentions a side: sides are random. */
  note: string;
}

export interface EyeCopy {
  title: string;
  description: string;
  question: string;
  intro: string;
  /** The first round when its scene is a stored picture: no promise that every round gets closer. */
  introStored: string;
  introFriend: string;
  keys: string;
  progress: string;
  optionA: string;
  optionB: string;
  hit: string;
  miss: string;
  better: string;
  yourPick: string;
  drag: string;
  next: string;
  finish: string;
  friendHit: string;
  friendMiss: string;
  loading: string;
  stored: string;
  failed: string;
  retry: string;
  language: string;
  theme: string;
  /** The atlas' link to this page. */
  nav: string;
  result: {
    perfect: string;
    sharp: Plural;
    coin: string;
    below: string;
    win: string;
    lose: string;
    draw: string;
    missed: string;
    seen: string;
    open: string;
    challenge: string;
    copied: string;
    copyFailed: string;
    save: string;
    again: string;
    share: string;
    cardAlt: string;
    cardMissed: Plural;
    cardPerfect: string;
  };
  /** Neutral words set inside the specimens. They must not hint at the answer. */
  sample: { heading: string; text: string; platform: string; coach: string; seat: string };
  trials: Record<EyeTrialId, EyeTrialCopy>;
}

export const EN_EYE: EyeCopy = {
  title: 'Can you see it? A ten-round eye test',
  description:
    'Two pictures, one is better made. Pick it. Ten rounds, then send a friend the same ten.',
  question: 'Which one is better made?',
  intro: 'Ten rounds. Each one is closer than the last.',
  introStored: 'Ten rounds.',
  introFriend: 'Your friend got {score} of 10. You get the same ten rounds.',
  keys: 'Arrow keys choose, Enter goes on',
  progress: 'Round {n} of 10',
  optionA: 'First picture',
  optionB: 'Second picture',
  hit: 'You saw it.',
  miss: 'You missed it.',
  better: 'Better made',
  yourPick: 'Your pick',
  drag: 'Drag to compare',
  next: 'Next',
  finish: 'See your result',
  friendHit: 'Your friend saw this one.',
  friendMiss: 'Your friend missed this one.',
  loading: 'Rendering both…',
  stored:
    'No 3D in this browser right now, so this scene is a stored picture. In stored ones the difference does not shrink.',
  failed: 'These two pictures did not load.',
  retry: 'Try again',
  language: 'Language',
  theme: 'Toggle theme',
  nav: 'Eye test',
  result: {
    perfect: 'Nothing got past you.',
    sharp: { one: '{count} got past you.', other: '{count} got past you.' },
    coin: 'A coin would have done as well.',
    below: 'A coin would have done better.',
    win: 'You beat your friend, {mine} to {theirs}.',
    lose: 'Your friend is still ahead, {theirs} to {mine}.',
    draw: 'You and your friend are level at {mine}.',
    missed: 'What you missed',
    seen: 'What you saw',
    open: 'Get the prompts for these words',
    challenge: 'Challenge a friend',
    copied: 'Link copied',
    copyFailed: 'Copy failed',
    save: 'Save image',
    again: 'Ten new rounds',
    share: 'I got {score} of 10 on this eye test. Same ten rounds, your turn:',
    cardAlt: 'Eye chart reading “Can you see?”, {score} of 10 letters in focus',
    cardMissed: { one: 'The blurred one got past me.', other: 'The blurred ones got past me.' },
    cardPerfect: 'Nothing got past me.',
  },
  sample: {
    heading: 'The reading room',
    text: 'At the end of the pier, a small reading room faces the sea. Each morning the librarian writes the time of the next tide on a slate beside the door. By noon the light has crossed the long oak table.',
    platform: 'Platform',
    coach: 'Coach',
    seat: 'Seat',
  },
  trials: {
    'motivated-lighting': {
      name: 'Motivated Lighting',
      param: 'Light from the lamp',
      note: 'The lamp is on, so the lamp should light the desk. In the weaker one the light comes from nowhere.',
    },
    'subsurface-scattering': {
      name: 'Subsurface Scattering',
      param: 'How deep light travels',
      note: 'A flame inside thin stone should glow through it. The weaker bowl stops the light at its surface, like painted plaster.',
    },
    'gerstner-waves': {
      name: 'Gerstner Waves',
      param: 'Crossing waves',
      note: 'A real sea is many waves crossing, with sharp crests. The weaker one is a single smooth ripple, repeated.',
    },
    'rim-light': {
      name: 'Rim Light',
      param: 'Light from behind',
      note: 'A thin light from behind cuts the head out of the dark. Without it the outline sinks into the background.',
    },
    'multi-bounce-gi': {
      name: 'Multi-Bounce GI',
      param: 'Bounced light',
      note: 'Sunlight bounces off every wall, so shadows in a bright room are never black. The weaker room is missing that light.',
    },
    gtao: {
      name: 'GTAO Ambient Occlusion',
      param: 'Shade in the corners',
      note: 'Corners and gaps get less light. Without that soft shade the objects look pasted onto the scene.',
    },
    'modular-assets': {
      name: 'Modular Assets',
      param: 'Off the grid by',
      note: 'Every block should snap to one grid. In the weaker one the pieces drift, so the roofline breaks and gaps open.',
    },
    'parallax-occlusion-mapping': {
      name: 'Parallax Occlusion',
      param: 'Relief depth',
      note: 'Stones that stick out hide the gaps behind them. The weaker one is close to a photo of stones on a flat board.',
    },
    fresnel: {
      name: 'Fresnel Effect',
      param: 'Mirror at a low angle',
      note: 'Water turns into a mirror where you look along it. The weaker water reflects almost the same from every angle.',
    },
    'contact-shadows': {
      name: 'Contact Shadows',
      param: 'Gap before the shadow',
      note: 'Where a cup meets the table, the shadow starts at once. The weaker cup has a lit ring around its foot, so it floats.',
    },
    'specular-occlusion': {
      name: 'Specular Occlusion',
      param: 'Reflections blocked in the slots',
      note: 'A deep slot cannot see the sky, so it cannot reflect it. In the weaker one the slots shine as if they were flat.',
    },
    'bevel-edges': {
      name: 'Bevel & Chamfer Edges',
      param: 'Edge radius',
      note: 'No real edge is perfectly sharp. A small rounding catches a line of light and makes the block feel solid.',
    },
    'microfacet-roughness': {
      name: 'Microfacet Roughness',
      param: 'Difference in shine',
      note: 'Leather, paint and chrome each shine in their own way. On the weaker camera every part has nearly the same gloss.',
    },
    pcss: {
      name: 'PCSS Soft Shadows',
      param: 'Blur at the foot',
      note: 'A shadow is sharp where it starts and softens with distance. The weaker one is already blurred at the foot.',
    },
    'bokeh-depth-of-field': {
      name: 'Depth of Field & Bokeh',
      param: 'Focus missed by',
      note: 'Both backgrounds are soft, but only one has the lens itself in focus. The engraved marks give it away.',
    },
    'visual-hierarchy': {
      name: 'Visual Hierarchy',
      param: 'Largest to smallest text',
      note: 'One thing should win at first glance. When the sizes are this close, everything asks for attention at once.',
    },
    'tonal-layering': {
      name: 'Tonal Layering',
      param: 'Lighter than the page by',
      note: 'On a dark screen a raised surface gets lighter. The weaker menu is the tone of the page, so nothing lifts it.',
    },
    'apca-perceptual-contrast': {
      name: 'APCA Perceptual Contrast',
      param: 'Text contrast',
      note: 'Soft grey text looks refined and reads badly. For body text, APCA asks for a contrast of about Lc 75 or more.',
    },
    'oklch-color-space': {
      name: 'OKLCH Color Space',
      param: 'Uneven lightness',
      note: 'With equal numbers in HSL, yellow comes out far lighter than blue. OKLCH evens them out, so the white numbers read on every line.',
    },
    'concentric-border-radius': {
      name: 'Concentric Border Radius',
      param: 'Inner radius off by',
      note: 'Inner radius is outer radius minus the gap. Get it wrong and the frame changes thickness in every corner.',
    },
    'optical-alignment': {
      name: 'Optical Alignment',
      param: 'Nudge toward the tip',
      note: 'A triangle’s weight sits near its flat side. It has to move toward the tip before the eye calls it centred.',
    },
    'tabular-numerals': {
      name: 'Tabular Numerals',
      param: 'Digits differ in width by',
      note: 'When a 1 is as wide as an 8, every column stays straight. Otherwise the amounts drift and are hard to compare.',
    },
    'spring-damper': {
      name: 'Spring-Damper Physics',
      param: 'Damping',
      note: 'A needle should reach its value and rest. With too little damping it keeps swinging long after it has arrived.',
    },
    hysteresis: {
      name: 'Hysteresis',
      param: 'Dead zone',
      note: 'The window edge trembles near one limit. With a dead zone the sidebar switches once. Without it, it flickers.',
    },
    'interruptible-transitions': {
      name: 'Interruptible Transitions',
      param: 'Speed kept on a turn',
      note: 'A movement reversed halfway should carry its speed into the turn. The weaker one stops dead and starts again.',
    },
  },
};
