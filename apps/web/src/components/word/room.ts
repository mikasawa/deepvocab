import { isStudio3DSpecimen, type LabSpecimenId, type SpecimenId } from '@deepvocab/core/types';
import type { UiCopy } from '@deepvocab/core/i18n/types';

/**
 * A lab arrives after the page does. On a phone it sets its own height, so the page has to
 * know that height beforehand, or everything under it falls when the lab comes in.
 * The numbers repeat each lab's own CSS; `--row` is a line of controls.
 */
const wide = (share: number) => `calc(var(--wide) * ${share})`;
const SPLIT = wide(0.82);
const ROW = 'var(--row)';
const AUDIO = 'var(--rows)';
const add = (height: string, row: string) => `calc(${height} + ${row})`;

export const PHONE_ROOM: Readonly<Record<LabSpecimenId, string>> = {
  'bloom-hdr': SPLIT,
  'concentric-radius': SPLIT,
  'tonal-layering': SPLIT,
  'dark-elevation': SPLIT,
  'optical-alignment': SPLIT,
  'apca-contrast': SPLIT,
  'oklch-color': SPLIT,
  'dark-cockpit': SPLIT,
  'hysteresis-schmitt': SPLIT,
  'compression-release': add(SPLIT, ROW),
  'interruptible-motion': wide(0.86),
  'type-measure-rhythm': wide(1),
  'squint-hierarchy': wide(1.05),
  'fitts-target': wide(1.16),
  'tabular-numerals': wide(1.4),
  'moving-hold': '226px',
  'twinning-timing': '250px',
  'spring-damper': '256px',
  'coyote-buffer': '360px',
  'hitstop-trauma': add('236px', ROW),
  'softlock-map': add('330px', ROW),
  'mece-floor': add('360px', ROW),
  'poka-yoke-sim': add('470px', ROW),
  'shuffle-bag': add('470px', ROW),
  'natural-mapping': add('480px', ROW),
  'weenie-sightline': add('480px', ROW),
  'small-multiples': add('500px', ROW),
  'information-scent': '570px',
  'illegal-states': '600px',
  'state-architecture': add('var(--sa-room)', ROW),
  'audio-occlusion': add('300px', AUDIO),
  'sidechain-headroom': add('320px', AUDIO),
  'worldizing-room': add('320px', AUDIO),
};

/** These say "Drag the line to compare." and nothing else. */
const COMPARED: ReadonlySet<SpecimenId> = new Set([
  'bloom-hdr',
  'concentric-radius',
  'tonal-layering',
  'dark-elevation',
  'optical-alignment',
  'apca-contrast',
  'oklch-color',
  'hysteresis-schmitt',
  'compression-release',
]);

/** The pictures you draw with a handle: each names its own state first. */
const DRAWN: ReadonlySet<SpecimenId> = new Set([
  'studio3d-negative-fill',
  'studio3d-family-of-angles',
  'studio3d-shift-lens',
  'studio3d-forms',
  'studio3d-notan',
  'studio3d-lost-and-found-edges',
  'studio3d-tangents',
  'studio3d-counterchange',
]);

/** What the specimen is going to say under the prompt, if that is known before it loads. */
export function firstWords(id: SpecimenId, scene: UiCopy['scene']): string | undefined {
  if (isStudio3DSpecimen(id)) return DRAWN.has(id) ? undefined : scene.drag;
  return COMPARED.has(id) ? scene.compare : undefined;
}
