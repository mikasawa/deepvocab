import { describe, expect, it } from 'vite-plus/test';
import {
  formatPromptPack,
  formatRouteCodingBrief,
  formatVisualPrompt,
  getPackHealth,
  groupTermsByDomain,
} from '../lib/prompt-pack';
import { tDomain, tTerm } from '../i18n/types';
import { PROMPT_PACK_FORMATS, type Locale } from '../types/vocab';
import {
  FIXTURE_DOMAINS,
  FIXTURE_PATHS,
  FIXTURE_RU,
  coyote,
  contactShadows,
  fresnel,
  spring,
} from './fixtures';

const packOf = (locale: Locale) => (locale === 'ru' ? FIXTURE_RU : undefined);
const FRESNEL_ONLY_RU = { ...FIXTURE_RU, terms: { fresnel: FIXTURE_RU.terms.fresnel } };

const pack = [spring, fresnel, coyote, contactShadows];

describe('getPackHealth', () => {
  it.each([
    [0, 'empty'],
    [3, 'focused'],
    [4, 'optimal'],
    [6, 'optimal'],
    [12, 'optimal'],
    [13, 'overloaded'],
  ] as const)('%i terms → %s', (count, health) => {
    expect(getPackHealth(count)).toBe(health);
  });
});

describe('groupTermsByDomain', () => {
  it('follows registry domain order and preserves term order inside a group', () => {
    const groups = groupTermsByDomain(pack, FIXTURE_DOMAINS);
    expect(groups.map((g) => g.domainId)).toEqual(['graphics', 'gamefeel', 'motion']);
    expect(groups[0]?.terms.map((t) => t.id)).toEqual(['fresnel', 'contact-shadows']);
    expect(groups[0]?.domainName).toBe('3D Graphics & Real-Time Rendering');
  });

  it('resolves domain names and term copy through a locale pack', () => {
    const groups = groupTermsByDomain(pack, FIXTURE_DOMAINS, FRESNEL_ONLY_RU);
    expect(groups[0]?.domainName).toBe('3D-графика и рендеринг в реальном времени');
    expect(groups[0]?.terms[0]?.promptFragment).toBe('Примени Fresnel.');
    // Missing RU field falls back to English per field.
    expect(groups[0]?.terms[1]?.promptFragment).toBe(contactShadows.promptFragment);
  });

  it('puts unknown domains last under their raw id', () => {
    const groups = groupTermsByDomain(
      [{ ...fresnel, domainId: 'cinema' }],
      FIXTURE_DOMAINS,
      FIXTURE_RU,
    );
    expect(groups).toEqual([
      { domainId: 'cinema', domainName: 'cinema', terms: [expect.anything()] },
    ]);
  });
});

describe('formatPromptPack', () => {
  it('returns an empty string for an empty pack', () => {
    for (const format of PROMPT_PACK_FORMATS) {
      expect(formatPromptPack([], FIXTURE_DOMAINS, format, 'en')).toBe('');
    }
  });

  const locales: Locale[] = ['en', 'ru'];
  for (const locale of locales) {
    for (const format of PROMPT_PACK_FORMATS) {
      it(`${format} · ${locale}: grouped by domain, localized, canonical names kept`, () => {
        const out = formatPromptPack(pack, FIXTURE_DOMAINS, format, locale, {
          pack: packOf(locale),
        });
        const graphicsName = tDomain(FIXTURE_DOMAINS[0]!, packOf(locale)).name;
        const motionName = tDomain(FIXTURE_DOMAINS[2]!, packOf(locale)).name;
        const localFresnel = tTerm(fresnel, packOf(locale));
        // Domain headings in registry order.
        expect(out.indexOf(graphicsName)).toBeGreaterThan(-1);
        expect(out.indexOf(graphicsName)).toBeLessThan(out.indexOf(motionName));
        // Canonical English names in every locale.
        for (const term of pack) {
          expect(out).toContain(format === 'markdown' ? `### ${term.term} ·` : `**${term.term}**`);
        }
        // Locale-specific content.
        if (format === 'review-checklist') {
          expect(out).toContain(`“${localFresnel.insteadOf[0]}”`);
          expect(out).toContain('- [ ] **Fresnel**');
        } else {
          expect(out).toContain(localFresnel.promptFragment);
        }
        expect(out.endsWith('\n')).toBe(true);
        if (locale === 'ru') expect(out).toMatch(/[а-яё]/i);
      });
    }
  }

  it('ignores a pack whose locale does not match', () => {
    const out = formatPromptPack([fresnel], FIXTURE_DOMAINS, 'agent-brief', 'en', {
      pack: FIXTURE_RU,
    });
    expect(out).toContain(fresnel.promptFragment);
    expect(out).not.toMatch(/[а-яё]/i);
  });

  it('collapses duplicate terms and applies Russian plural rules across edge counts', () => {
    const out = formatPromptPack([fresnel, fresnel, coyote], FIXTURE_DOMAINS, 'agent-brief', 'ru');
    expect(out.match(/\*\*Fresnel\*\*/g)).toHaveLength(1);
    expect(out).toContain('2 термина');
    expect(formatPromptPack([fresnel], FIXTURE_DOMAINS, 'agent-brief', 'ru')).toContain('1 термин');
    const five = Array.from({ length: 5 }, (_, i) => ({ ...fresnel, id: `t-${i}` }));
    expect(formatPromptPack(five, FIXTURE_DOMAINS, 'agent-brief', 'ru')).toContain('5 терминов');
    const eleven = Array.from({ length: 11 }, (_, i) => ({ ...fresnel, id: `t-${i}` }));
    expect(formatPromptPack(eleven, FIXTURE_DOMAINS, 'agent-brief', 'ru')).toContain('11 терминов');
    expect(formatPromptPack(pack, FIXTURE_DOMAINS, 'agent-brief', 'en')).toContain('4 terms');
  });

  it('applies title and context options', () => {
    const out = formatPromptPack(pack, FIXTURE_DOMAINS, 'agents-md', 'en', {
      title: 'Render rules',
      context: 'Stylized  forest\nlevel.',
    });
    expect(out.startsWith('## Render rules')).toBe(true);
    expect(out).toContain('Stylized forest level.');
  });

  it('markdown resolves related ids to canonical names', () => {
    const out = formatPromptPack([fresnel], FIXTURE_DOMAINS, 'markdown', 'en');
    expect(out).toContain('**Related:** Microfacet Roughness');
  });
});

describe('route formatters', () => {
  const route = FIXTURE_PATHS[0]!;
  const terms = [fresnel, contactShadows];

  it('builds an observable visual prompt from a route or craft cues, anchored to a subject', () => {
    const withRoute = formatVisualPrompt(terms, 'en', {
      route: { ...route, imagePrompt: 'Crisp grazing reflections and grounded contact shadows.' },
      subject: 'Vintage camera.',
    });
    expect(withRoute).toBe(
      'Vintage camera. Crisp grazing reflections and grounded contact shadows.',
    );
    const out = formatVisualPrompt(terms, 'en', { subject: 'Vintage camera.' });
    expect(out.startsWith('Vintage camera. ')).toBe(true);
    expect(out).toContain(fresnel.naiveVsCraft.craft);
    expect(formatVisualPrompt([], 'en')).toBe('');
    expect(formatVisualPrompt(terms, 'ru', { pack: FIXTURE_RU })).toContain('Мастерски.');
  });

  it('builds an ordered coding brief with subject, pitfalls and verification line', () => {
    const out = formatRouteCodingBrief(
      { ...route, verification: 'Rim brightens at grazing angles.' },
      terms,
      'en',
      {
        subject: 'Product viewer',
        shareUrl: 'https://deepvocab.dev/#path=stop-the-plastic-look',
      },
    );
    expect(out.startsWith('# Stop the plastic look')).toBe(true);
    expect(out).toContain('Target: Product viewer');
    expect(out.indexOf('**Fresnel**')).toBeLessThan(out.indexOf('**Contact Shadows**'));
    expect(out).toContain(fresnel.pitfall);
    expect(out).toContain('Rim brightens at grazing angles.');
    expect(out).toContain('https://deepvocab.dev/#path=stop-the-plastic-look');
    expect(formatRouteCodingBrief(route, [], 'en')).toBe('');
    const ru = formatRouteCodingBrief(route, terms, 'ru', { pack: FRESNEL_ONLY_RU });
    expect(ru).toContain('Примени Fresnel.');
    expect(ru).toContain(contactShadows.promptFragment);
  });
});
