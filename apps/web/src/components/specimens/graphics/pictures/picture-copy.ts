import type { Studio3DSpecimenId } from '@deepvocab/core/types';

export interface PictureCopy {
  /** Name of each end state. */
  before: string;
  after: string;
  /** What you drag. */
  slider: string;
  /** What is measured, or the second slider. */
  second: string;
}

/** English labels; the locale packs carry the same four as `SpecimenCopy`. */
export const PICTURE_COPY = {
  'studio3d-negative-fill': {
    before: 'White walls fill the shadow',
    after: 'A black flag soaks the bounce up',
    slider: 'Flag to cheek',
    second: 'Shadow cheek below lit cheek, in stops',
  },
  'studio3d-family-of-angles': {
    before: 'The lamp misses the zone',
    after: 'The lamp fills the zone',
    slider: 'Softbox angle',
    second: 'Blade that mirrors the softbox',
  },
  'studio3d-lost-and-found-edges': {
    before: 'Lit from the camera',
    after: 'Lit from the side',
    slider: 'Lamp around the head',
    second: 'Outline that melts away',
  },
  'studio3d-notan': {
    before: 'Midday, sun behind you',
    after: 'Low sun ahead',
    slider: 'Sun',
    second: 'Separate dark and light shapes',
  },
  'studio3d-tangents': {
    before: 'The lamp sits on her head',
    after: 'The lamp stands behind her',
    slider: 'Camera to the side',
    second: 'Outlines that only just touch',
  },
  'studio3d-counterchange': {
    before: 'White all the way up',
    after: 'Light below, dark above',
    slider: 'Edge of the cloud shadow',
    second: 'Tower lost against its background',
  },
  'studio3d-forms': {
    before: 'Big shape plus fine detail',
    after: 'Medium shapes added',
    slider: 'Medium shapes',
    second: 'Fine detail',
  },
  'studio3d-shift-lens': {
    before: 'Camera tilted up',
    after: 'Camera level, lens shifted up',
    slider: 'From tilt to shift',
    second: 'Lean of the walls',
  },
} as const satisfies Partial<Record<Studio3DSpecimenId, PictureCopy>>;

export type PictureSpecimenId = keyof typeof PICTURE_COPY;
