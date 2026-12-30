/**
 * The twelve words, the prompt they make, and the address that holds a
 * picture. Nothing here touches the page, so all of it is covered by tests.
 */
import { HOME_WORD_IDS, type HomeWordId } from '@deepvocab/core/i18n/home/en';
import { HOME_VIEW, limitView, type View } from './scene/camera';

export interface HomeWord {
  id: HomeWordId;
  /** In the line about it. */
  name: string;
  /** In the prompt: the term's own `triggerHighlight` in the dataset. */
  phrase: string;
}

const DETAILS: Readonly<Record<HomeWordId, Omit<HomeWord, 'id'>>> = {
  'motivated-lighting': {
    name: 'Motivated lighting',
    phrase: 'motivated lighting',
  },
  'kelvin-color-temperature': {
    name: 'Kelvin color temperature',
    phrase: 'Kelvin color temperature',
  },
  'subsurface-scattering': {
    name: 'Subsurface scattering',
    phrase: 'subsurface scattering',
  },
  'contact-shadows': {
    name: 'Contact shadows',
    phrase: 'contact shadows',
  },
  fresnel: {
    name: 'Fresnel reflections',
    phrase: 'Fresnel reflections',
  },
  'parallax-occlusion-mapping': {
    name: 'Parallax occlusion',
    phrase: 'parallax occlusion depth',
  },
  'microfacet-roughness': {
    name: 'Microfacet roughness',
    phrase: 'microfacet roughness',
  },
  'rim-light': {
    name: 'Rim light',
    phrase: 'rim light',
  },
  'volumetric-fog': {
    name: 'Volumetric fog',
    phrase: 'volumetric fog',
  },
  'bokeh-depth-of-field': {
    name: 'Bokeh',
    phrase: 'bokeh depth of field',
  },
  bloom: {
    name: 'Bloom',
    phrase: 'physically plausible bloom',
  },
  'tone-mapping': {
    name: 'Tone mapping',
    phrase: 'filmic tone mapping',
  },
};

/** In the order the show plays them, which is also their order in the shaders (`WORD_SLOTS`). */
export const WORDS: readonly HomeWord[] = HOME_WORD_IDS.map((id) => ({ id, ...DETAILS[id] }));

/**
 * True of every picture the page can show, because it is also written under the saved ones:
 * whether it is night, and whether the lamp is lit, is up to the words and the visitor.
 */
export const SUBJECT = 'A snail crossing a wet street, a lamp behind the window in its shell';

/** What people type first. They say how good the picture should be, not what is in it. */
export const EMPTY_WORDS = ['cinematic', 'masterpiece', '8k'] as const;
/**
 * Stored pictures exist in one order only, so one that has all of these words may
 * have others too. This is the first that leaves none of them out.
 */
export const storedFor = (said: readonly number[]): number[] =>
  WORDS.slice(0, Math.max(-1, ...said) + 1).map((_, i) => i);

/**
 * What is on after a word was pressed while only stored pictures can be shown. A word
 * that was on really goes off, and the ones after it in the order go with it.
 */
export const storedAfter = (said: readonly number[], pressed: number): number[] =>
  WORDS.slice(0, said.includes(pressed) ? pressed : pressed + 1).map((_, i) => i);

export const promptFor = (said: readonly number[]): string =>
  `${[SUBJECT, ...said.flatMap((i) => WORDS[i]?.phrase ?? [])].join(', ')}.`;

export interface HomeState {
  /** Indexes into `WORDS`, in that order. */
  said: number[];
  view: View;
  /** The lamp behind the window was put out by hand. */
  dark?: boolean | undefined;
}

/** What stands for a picture without words. */
const PLAIN = 'plain';
/** Stands among the words when the lamp was put out. */
const LAMP_OFF = 'lamp-off';

/** `#fresnel+bloom@-42,8`, `#all` or `#plain`: the words, then the camera in hundredths of a radian if it was moved. `+lamp-off` follows the words when the lamp is out. */
export function encodeHome({ said, view, dark }: HomeState): string {
  const everything = said.length === WORDS.length;
  const words = everything ? 'all' : said.flatMap((i) => WORDS[i]?.id ?? []).join('+') || PLAIN;
  const moved =
    Math.abs(view.az - HOME_VIEW.az) > 0.006 || Math.abs(view.el - HOME_VIEW.el) > 0.006;
  const camera = moved ? `@${Math.round(view.az * 100)},${Math.round(view.el * 100)}` : '';
  return `#${words}${dark ? `+${LAMP_OFF}` : ''}${camera}`;
}

/** Reads an address back. Undefined when it says nothing about the picture. */
export function decodeHome(hash: string): HomeState | undefined {
  let text = hash.replace(/^#/, '');
  try {
    text = decodeURIComponent(text);
  } catch {
    return undefined;
  }
  const [words = '', camera] = text.split('@');
  const parts = words.split(/[+ ]/);
  const all = parts[0] === 'all' ? WORDS.map(({ id }) => id) : parts;
  const said = WORDS.flatMap(({ id }, i) => (all.some((one) => one === id) ? [i] : []));
  const [az, el] =
    /^(-?\d{1,3}),(-?\d{1,3})$/
      .exec(camera ?? '')
      ?.slice(1)
      .map(Number) ?? [];
  if (!said.length && az === undefined && words !== PLAIN) return undefined;
  return {
    said,
    view:
      az === undefined || el === undefined
        ? { ...HOME_VIEW }
        : limitView({ az: az / 100, el: el / 100 }),
    // without the word there is no lamplight to put out
    dark: (said.includes(0) && parts.includes(LAMP_OFF)) || undefined,
  };
}

/** Hash or query keys that belong to the atlas, which lived at this address before. */
const ATLAS_KEYS = /(?:^|[&?#])(?:term|lab|path|view|pack|q|domain|category)=/;
export const isAtlasAddress = (address: string): boolean => ATLAS_KEYS.test(address);
