/**
 * Copy for the front page. Each locale keeps its own small module, so the page
 * never downloads a full locale pack. The names of the words and the prompt
 * itself are not here: they stay English everywhere, because that is what works
 * in a prompt.
 */
import type { TermId } from '../../types/vocab';

/** The words the snail obeys, in the order the page plays them. */
export const HOME_WORD_IDS = [
  'motivated-lighting',
  'kelvin-color-temperature',
  'subsurface-scattering',
  'contact-shadows',
  'fresnel',
  'parallax-occlusion-mapping',
  'microfacet-roughness',
  'rim-light',
  'volumetric-fog',
  'bokeh-depth-of-field',
  'bloom',
  'tone-mapping',
] as const satisfies readonly TermId[];
export type HomeWordId = (typeof HOME_WORD_IDS)[number];

export interface HomeCopy {
  title: string;
  description: string;
  heading: string;
  lead: string;
  /** What the picture shows, for people who cannot see it. `night` is for when the flat light is gone. */
  picture: { bare: string; words: string; night: string; hint: string };
  /** `does` is short enough to read while the show runs; `note` says what just happened to the picture. */
  words: Record<HomeWordId, { does: string; note: string }>;
  /** Lines under the picture. */
  now: {
    open: string;
    bare: string;
    empty: string;
    done: string;
    off: string;
    watch: string;
    lampOff: string;
    /** After `stored` or `order`, when the lamp was out in the picture that was asked for. */
    lampStored: string;
    lampOn: string;
    compare: string;
    loading: string;
    stored: string;
    order: string;
    lost: string;
    missing: string;
    retry: string;
  };
  prompt: string;
  more: string;
  copyPrompt: string;
  promptCopied: string;
  compare: string;
  compareEnd: string;
  seam: string;
  without: string;
  with: string;
  save: string;
  saved: string;
  failed: string;
  made: { text: string; stored: string; link: string };
}

export const EN_HOME: HomeCopy = {
  title: 'DeepVocab: say the right word and the picture changes',
  description:
    'See what craft words mean before you put them in an AI prompt. Twelve of them turn a plastic snail into a finished picture, live in your browser.',
  heading: 'See what’s wrong? It has a name.',
  lead: 'A dictionary of exact words for pictures, interfaces, games and sound. Find the word, see what it does, and say it to your AI.',
  picture: {
    bare: 'A snail on a street, a plastic toy under flat light.',
    words: 'A snail on a street in flat daylight. Words in use: {words}.',
    night: 'A snail on a street at night. Words in use: {words}.',
    hint: 'Drag or use the arrow keys to look around.',
  },
  words: {
    'motivated-lighting': {
      does: 'Light has a source you can see',
      note: 'The flat light is gone. What lights the street now is the lamp behind the window.',
    },
    'kelvin-color-temperature': {
      does: 'Warm lamps, cold sky',
      note: 'Lamplight is orange and the night sky is blue. Kelvin is the scale photographers use to say how much.',
    },
    'subsurface-scattering': {
      does: 'Light soaks into skin and shell',
      note: 'Light goes into the shell, spreads and comes out again. Skin, wax and leaves do this. The plain toy leaves it out.',
    },
    'contact-shadows': {
      does: 'Things touch the ground',
      note: 'It gets dark where the foot meets the stone. Without that, the snail seems to float.',
    },
    fresnel: {
      does: 'Wet ground mirrors at a low angle',
      note: 'Look along a wet street and it turns into a mirror. Look straight down and you see stone.',
    },
    'parallax-occlusion-mapping': {
      does: 'Flat surfaces get real depth',
      note: 'Stones and skin folds stand up from a flat surface, and the near stones hide what is behind them.',
    },
    'microfacet-roughness': {
      does: 'Polished here, rough there',
      note: 'Water turns smooth, stone stays rough, skin looks damp. The same shine everywhere is what looked like plastic.',
    },
    'rim-light': {
      does: 'A line of light from behind',
      note: 'A street lamp behind the snail draws a bright edge and lifts it off the background.',
    },
    'volumetric-fog': {
      does: 'Air that catches the light',
      note: 'The air is thick enough to see. Far houses fade, and the lamp lights the haze around it.',
    },
    'bokeh-depth-of-field': {
      does: 'One thing sharp, the rest soft',
      note: 'The camera focuses on the snail, and the lights behind it melt into discs.',
    },
    bloom: {
      does: 'Bright things glow a little',
      note: 'Very bright light spills over its own edge, as it does in a real lens and in your eye. What the glow gains, the bright spot loses.',
    },
    'tone-mapping': {
      does: 'Film contrast, no burnt whites',
      note: 'The light is fitted to your screen the way film does it: deep darks, and detail kept in the lamp.',
    },
  },
  now: {
    open: 'Twelve words made this picture. Here is what each of them does.',
    bare: 'A plastic toy under flat light. None of the words is on.',
    empty:
      'Nothing here to switch on. These words say you want a good picture and leave the AI to guess how.',
    done: 'Press a word to take it out or put it back. Drag the picture to look around.',
    off: 'Switched off. Press it again to see what it does.',
    watch: 'Watch all twelve',
    lampOff: 'The lamp is off. Tap the window to light it.',
    lampStored: 'The lamp was put out, but here it is on.',
    lampOn: 'The lamp is back on.',
    compare: 'Drag the line. On the left is the same scene without your words.',
    loading: 'Getting the live scene ready.',
    stored:
      'This browser cannot run the live scene, so these are stored pictures of it. They only go in this order.',
    order: 'Stored pictures only go in this order, so other words switched with it.',
    lost: 'The graphics driver restarted. The scene will be back in a moment.',
    missing: 'That stored picture did not load.',
    retry: 'Try again',
  },
  prompt: 'Your prompt',
  more: 'More about it',
  copyPrompt: 'Copy prompt',
  promptCopied: 'Prompt copied',
  compare: 'Compare',
  compareEnd: 'End compare',
  seam: 'Position of the comparison line',
  without: 'Without your words',
  with: 'With your words',
  save: 'Save picture',
  saved: 'Picture saved',
  failed: 'The browser did not allow it',
  made: {
    text: 'The snail, the street and every texture are computed in your browser from formulas.',
    stored: 'These are stored pictures of a scene that other browsers compute live from formulas.',
    link: 'Source code',
  },
};
