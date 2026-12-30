/**
 * English UI chrome — the canonical shape every locale pack's `ui` must match.
 *
 * Interpolation: `{name}` placeholders, filled by `interpolate()`.
 */
import { EN_EYE } from './eye/en';

const BASE_UI = {
  meta: { appName: 'DeepVocab', title: 'DeepVocab: the words for what looks wrong' },
  nav: {
    source: 'Source code',
  },
  wall: {
    groups: {
      graphics: 'Light & 3D',
      gamefeel: 'Game Feel',
      design: 'UI & Type',
      motion: 'Motion',
      audio: 'Audio',
    } as Record<string, string>,
  },
  word: {
    specimen: 'Live specimen',
    copy: 'Copy prompt',
    copied: 'Prompt copied',
    copyCode: 'Copy for code',
    copyImage: 'Copy for a picture',
    addPack: 'Add to pack',
    inPack: 'In your pack',
    proof: 'See it in a blind A/B test',
    proofImages: 'Compare two AI pictures',
    live: 'Back to the specimen',
    related: 'Where to go next',
    how: 'How it works',
    pitfall: 'When not to use it',
    math: 'The math inside',
    aliases: 'Also called',
    walk: 'Other words',
    previous: 'Previous word',
    next: 'Next word',
  },
  scene: {
    before: 'Before',
    after: 'After',
    reset: 'Reset view',
    drag: 'Drag the line to compare. Drag the picture to look around.',
    compare: 'Drag the line to compare.',
    handle: 'Drag the handle.',
    orbit: 'Drag or use the arrow keys to look around',
    retry: 'Try 3D again',
    stored: 'This browser cannot run the live scene, so these are stored pictures of it',
  },
  pack: {
    title: 'Prompt Pack',
    lead: 'The words you collected, as one precise brief.',
    copy: 'Copy pack',
    share: 'Copy share link',
    clear: 'Clear',
    remove: 'Remove',
    empty: 'Nothing here yet. Add words from their pages, or take a recipe.',
    shared: 'These words came with the link. Your own pack is kept.',
    overloadWarning:
      'More than {max} terms. Three to six is a good start: cut the ones that do not change the result.',
    recipes: 'Open the recipes',
  },
  routes: {
    title: 'Recipes',
    lead: 'Some complaints take several words. A recipe gives them in the order that works.',
    verify: 'How to check it',
    back: 'All recipes',
  },
  common: {
    close: 'Close',
    copied: 'Copied ✓',
    failed: 'The browser did not allow it',
  },
};

const EN_AB_UI = {
  title: 'Blind A/B tests',
  split: 'Compare',
  plainTag: 'Plain prompt',
  deepTag: 'With the craft words',
  without: 'Without',
  with: 'With',
  score: 'Blind score: {before} without the words, {after} with them',
  basePrompt: 'What both were told',
  verdict: 'What {judge} said',
  openPlain: 'Open the one without the words',
  openDeep: 'Open the one with the words',
  loading: 'Loading live app…',
  compare: 'Plain prompt on the left, craft words on the right. Use the left and right arrow keys.',
  explain:
    'One model built each brief twice, with and without the craft words. Another model scored both without knowing which was which. Of {total} pairs, {wins} came out better with the words, {ties} tied and {losses} came out worse.',
  plainLine: 'What the plain one was told instead',
  record: 'Every scored pair',
  recordNote:
    'Each pair ran once, and the points were for the craft the words ask for. So a higher score means the words were understood, not that the whole app is better. These are two different tests. In {skillTotal} pairs the model had the whole skill file: {skillWins} better, {skillLosses} worse. In the other {lineTotal} it had one to three craft lines: {lineWins} better, {lineTies} tied, {lineLosses} worse.',
  recordSkill: 'With the whole skill file',
  recordLines: 'With one to three craft lines',
};
export type AbCopy = typeof EN_AB_UI;

export const EN_UI = { ...BASE_UI, ab: EN_AB_UI, eye: EN_EYE };
export type UiCopy = typeof EN_UI;
