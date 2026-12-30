/**
 * The complaints people actually type, each paired with a hand-picked cluster
 * of four terms and the Fix-it Recipe that solves it. Canonical English;
 * translated phrases live in `src/i18n/locales/*`.
 */
import type { Fault } from '../types/vocab';

export const FAULTS: readonly Fault[] = [
  {
    id: 'plastic',
    phrase: 'looks plastic',
    termIds: ['fresnel', 'microfacet-roughness', 'contact-shadows', 'bevel-edges'],
    recommendedPathId: 'fix-plastic-3d',
  },
  {
    id: 'floaty',
    phrase: 'feels floaty',
    termIds: ['coyote-time', 'hitstop', 'spring-damper', 'interruptible-transitions'],
    recommendedPathId: 'tactile-game-motion-audio',
  },
  {
    id: 'flat',
    phrase: 'too flat',
    termIds: ['multi-bounce-gi', 'rim-light', 'gtao', 'contact-shadows'],
    recommendedPathId: 'cinematic-lighting-stack',
  },
  {
    id: 'fake-light',
    phrase: 'lighting feels fake',
    termIds: ['motivated-lighting', 'kelvin-color-temperature', 'color-bleeding', 'pcss'],
    recommendedPathId: 'cinematic-lighting-stack',
  },
  {
    id: 'sterile',
    phrase: 'looks too CG',
    termIds: ['height-stratified-wear', 'macro-waviness', 'volumetric-fog', 'bokeh-depth-of-field'],
    recommendedPathId: 'atmosphere-optics-camera',
  },
  {
    id: 'dead-buttons',
    phrase: 'buttons feel dead',
    termIds: ['fitts-law', 'spring-damper', 'optical-alignment', 'concentric-border-radius'],
    recommendedPathId: 'studio-native-ui',
  },
  {
    id: 'cluttered',
    phrase: 'looks cluttered',
    termIds: ['visual-hierarchy', 'tonal-layering', 'typographic-measure', 'optical-alignment'],
    recommendedPathId: 'studio-native-ui',
  },
  {
    id: 'dark-mode',
    phrase: 'dark mode looks flat',
    termIds: [
      'dark-mode-halation',
      'apca-perceptual-contrast',
      'tonal-layering',
      'oklch-color-space',
    ],
    recommendedPathId: 'fix-dark-mode-craft',
  },
  {
    id: 'muddy',
    phrase: 'sounds muddy',
    termIds: ['sidechain-ducking', 'audio-occlusion', 'hysteresis', 'hitstop'],
    recommendedPathId: 'tactile-game-motion-audio',
  },
  {
    id: 'flicker',
    phrase: 'UI flickers',
    termIds: ['hysteresis', 'interruptible-transitions', 'tabular-numerals', 'spring-damper'],
    recommendedPathId: 'tactile-game-motion-audio',
  },
];

export const FAULT_BY_ID: ReadonlyMap<string, Fault> = new Map(FAULTS.map((f) => [f.id, f]));
