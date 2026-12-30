import type { PartialLocalePack } from '../i18n/types';
import type {
  CategoryDefinition,
  DomainDefinition,
  Fault,
  GuidedPath,
  SpecimenMeta,
  VocabTerm,
} from '../types/vocab';

/**
 * Small synthetic dataset. Base data is canonical English; Russian copy lives
 * in `FIXTURE_RU`, a sparse locale pack — exactly like the shipped dataset.
 */
export function makeTerm(
  overrides: Partial<VocabTerm> & Pick<VocabTerm, 'id' | 'term'>,
): VocabTerm {
  return {
    domainId: 'graphics',
    categoryId: 'materials',
    level: 'core',
    summary: `${overrides.term} summary.`,
    explanation: `${overrides.term} explanation.`,
    naiveVsCraft: { naive: 'Naive look.', craft: 'Crafted look.' },
    insteadOf: ['make it better'],
    promptFragment: `Apply ${overrides.term}.`,
    pitfall: 'Overdoing it.',
    relatedIds: [],
    specimenId: 'fresnel-brdf',
    ...overrides,
  };
}

const category = (id: string, domainId: string, order: number): CategoryDefinition => ({
  id,
  domainId,
  name: id,
  description: `${id} description`,
  order,
});

export const fresnel = makeTerm({
  id: 'fresnel',
  term: 'Fresnel',
  aliases: ['Fresnel Effect', 'Schlick Fresnel'],
  categoryId: 'materials',
  summary: 'Surfaces reflect more light at grazing angles.',
  explanation:
    'Every dielectric gains reflectance toward the silhouette; without it materials read as plastic.',
  insteadOf: ['looks plastic', 'materials look fake'],
  relatedIds: ['microfacet-roughness'],
  specimenId: 'fresnel-brdf',
  tags: ['pbr', 'reflections'],
});

export const roughness = makeTerm({
  id: 'microfacet-roughness',
  term: 'Microfacet Roughness',
  aliases: ['GGX Roughness'],
  categoryId: 'materials',
  level: 'intermediate',
  summary: 'Roughness spreads highlights by scattering microfacet normals.',
  insteadOf: ['too shiny', 'looks plastic'],
  relatedIds: ['fresnel'],
  specimenId: 'studio3d-microfacet-roughness',
  tags: ['pbr'],
});

export const contactShadows = makeTerm({
  id: 'contact-shadows',
  term: 'Contact Shadows',
  aliases: ['Screen-Space Contact Shadows'],
  categoryId: 'shadows',
  summary: 'Thin dark shadows where objects touch the ground.',
  insteadOf: ['objects float', 'feels floaty'],
  relatedIds: ['fresnel'],
  specimenId: 'studio3d-contact-shadows',
  tags: ['shadows'],
});

export const coyote = makeTerm({
  id: 'coyote-time',
  term: 'Coyote Time',
  domainId: 'gamefeel',
  categoryId: 'input',
  summary: 'A short grace window to jump after leaving a ledge.',
  explanation: 'Players perceive late jumps as on time; a compact window of a few frames.',
  insteadOf: ['jumps feel unfair', 'feels floaty'],
  relatedIds: ['contact-shadows'],
  specimenId: 'coyote-buffer',
});

export const spring = makeTerm({
  id: 'spring-damper',
  term: 'Spring-Damper',
  aliases: ['Spring Physics'],
  domainId: 'motion',
  categoryId: 'physics',
  summary: 'Motion driven by stiffness, damping and mass.',
  insteadOf: ['animation feels robotic'],
  relatedIds: ['coyote-time'],
  specimenId: 'spring-damper',
  tags: ['physics', 'easing'],
});

export const graphicsDomain: DomainDefinition = {
  id: 'graphics',
  name: '3D Graphics & Real-Time Rendering',
  shortName: 'Graphics',
  tagline: 'Light, shadow, surface.',
  accentToken: '--accent-graphics',
  categories: [category('materials', 'graphics', 1), category('shadows', 'graphics', 2)],
  terms: [fresnel, roughness, contactShadows],
};

export const gamefeelDomain: DomainDefinition = {
  id: 'gamefeel',
  name: 'Game Feel & World Craft',
  shortName: 'Game Feel',
  tagline: 'Input that feels fair.',
  accentToken: '--accent-gamefeel',
  categories: [category('input', 'gamefeel', 1)],
  terms: [coyote],
};

export const motionDomain: DomainDefinition = {
  id: 'motion',
  name: 'Motion & Interaction Physics',
  shortName: 'Motion',
  tagline: 'Physics, not durations.',
  accentToken: '--accent-motion',
  categories: [category('physics', 'motion', 1)],
  terms: [spring],
};

export const FIXTURE_DOMAINS: DomainDefinition[] = [graphicsDomain, gamefeelDomain, motionDomain];
export const FIXTURE_TERMS: VocabTerm[] = FIXTURE_DOMAINS.flatMap((d) => d.terms);

export const FIXTURE_SPECIMENS: SpecimenMeta[] = FIXTURE_TERMS.map((t) => ({
  id: t.specimenId,
  termId: t.id,
  domainId: t.domainId,
  title: t.term,
  subtitle: `${t.term} lab.`,
  physicsNote: `${t.term} math.`,
}));

export const FIXTURE_PATHS: GuidedPath[] = [
  {
    id: 'stop-the-plastic-look',
    title: 'Stop the plastic look',
    subtitle: 'Three terms that fix fake materials.',
    domainIds: ['graphics'],
    estimatedMinutes: 6,
    termIds: ['fresnel', 'microfacet-roughness', 'contact-shadows'],
    symptom: 'Everything looks like cheap plastic.',
    verification: 'Edges brighten at grazing angles and the object sits on the floor.',
    coreTermIds: ['fresnel', 'microfacet-roughness'],
    steps: [
      { termId: 'fresnel', why: 'Edges first.', lookFor: 'Grazing rim.' },
      { termId: 'contact-shadows', why: 'Ground it.', lookFor: 'Contact line.', optional: true },
    ],
    coverSpecimenId: 'fresnel-brdf',
  },
];

export const FIXTURE_FAULTS: Fault[] = [
  {
    id: 'plastic',
    phrase: 'looks plastic',
    termIds: ['fresnel', 'microfacet-roughness'],
    recommendedPathId: 'stop-the-plastic-look',
  },
];

/** Fields every fixture term shares in RU (mirrors `makeTerm` defaults). */
const ruDefaults = (term: string) => ({
  explanation: `${term} — объяснение.`,
  naiveVsCraft: { naive: 'Наивно.', craft: 'Мастерски.' },
  promptFragment: `Примени ${term}.`,
  pitfall: 'Перебор.',
});

/** Russian overlay for the fixture dataset (content only; UI falls back to English). */
export const FIXTURE_RU: PartialLocalePack = {
  locale: 'ru',
  ui: {},
  domains: {
    graphics: {
      name: '3D-графика и рендеринг в реальном времени',
      shortName: 'Графика',
      tagline: 'Свет, тень, поверхность.',
      categories: { materials: { name: 'Материалы' } },
    },
    gamefeel: { name: 'Game feel и мир' },
    motion: { name: 'Моушн и физика взаимодействия' },
  },
  terms: {
    fresnel: {
      label: 'Эффект Френеля',
      summary: 'Поверхности отражают больше света под скользящим углом.',
      explanation:
        'Любой диэлектрик сильнее отражает к силуэту; без этого материалы выглядят пластиком.',
      naiveVsCraft: { naive: 'Наивно.', craft: 'Мастерски.' },
      insteadOf: ['выглядит пластиково', 'материалы выглядят фальшиво'],
      promptFragment: 'Примени Fresnel.',
      pitfall: 'Перебор.',
    },
    'microfacet-roughness': {
      ...ruDefaults('Microfacet Roughness'),
      summary: 'Шероховатость рассеивает блик через нормали микрограней.',
      insteadOf: ['слишком блестит', 'выглядит как пластик'],
    },
    'contact-shadows': {
      ...ruDefaults('Contact Shadows'),
      summary: 'Тонкие тёмные тени в месте касания объектов.',
      insteadOf: ['объекты висят в воздухе', 'ощущается ватно'],
    },
    'coyote-time': {
      ...ruDefaults('Coyote Time'),
      summary: 'Короткое окно прыжка после схода с края.',
      explanation: 'Игрок считает поздний прыжок своевременным; ёмкое окно в несколько кадров.',
      insteadOf: ['прыжок нечестный', 'ощущается ватно'],
    },
    'spring-damper': {
      ...ruDefaults('Spring-Damper'),
      summary: 'Движение, заданное жёсткостью, демпфированием и массой.',
      insteadOf: ['анимация роботизированная'],
    },
  },
  specimens: {},
  paths: {},
  faults: { plastic: { phrase: 'выглядит как пластик' } },
};

/** Deep clone so tests can corrupt a copy without touching shared fixtures. */
export function cloneDomains(): DomainDefinition[] {
  return structuredClone(FIXTURE_DOMAINS);
}
