import { describe, expect, it } from 'vite-plus/test';
import {
  getVagueSuggestions,
  isVagueComplaintQuery,
  matchCuratedFault,
  matchCuratedFaults,
  normalizeText,
  searchTerms,
} from '../lib/search';
import type { PartialLocalePack } from '../i18n/types';
import { FIXTURE_FAULTS, FIXTURE_RU, FIXTURE_TERMS, makeTerm } from './fixtures';

const RU = { packs: [FIXTURE_RU] };

const ids = (results: ReturnType<typeof searchTerms>) => results.map((r) => r.term.id);

describe('normalizeText', () => {
  it('folds case, diacritics, ё → е, punctuation and whitespace', () => {
    expect(normalizeText('  Ёлка,  Café!!  ')).toBe('елка cafe');
    expect(normalizeText('Screen-Space   Contact_Shadows')).toBe('screen space contact shadows');
    expect(normalizeText('ЁМКОЕ')).toBe(normalizeText('емкое'));
  });
});

describe('searchTerms · EN', () => {
  it('returns nothing for an empty or punctuation-only query', () => {
    expect(searchTerms(FIXTURE_TERMS, '', 'en')).toEqual([]);
    expect(searchTerms(FIXTURE_TERMS, '  ?!  ', 'en')).toEqual([]);
  });

  it('ranks an exact term match first', () => {
    const results = searchTerms(FIXTURE_TERMS, 'fresnel', 'en');
    expect(results[0]?.term.id).toBe('fresnel');
    expect(results[0]?.reason).toBe('exact-term');
  });

  it('matches term prefixes and multi-token word prefixes', () => {
    expect(searchTerms(FIXTURE_TERMS, 'fres', 'en')[0]?.term.id).toBe('fresnel');
    expect(searchTerms(FIXTURE_TERMS, 'shad cont', 'en')[0]?.term.id).toBe('contact-shadows');
  });

  it('matches aliases', () => {
    const [top] = searchTerms(FIXTURE_TERMS, 'ggx roughness', 'en');
    expect(top?.term.id).toBe('microfacet-roughness');
    expect(top?.reason).toBe('alias');
  });

  it('maps vague symptoms to terms and reports the matched phrase', () => {
    const results = searchTerms(FIXTURE_TERMS, 'looks plastic', 'en');
    expect(ids(results).slice(0, 2).toSorted()).toEqual(['fresnel', 'microfacet-roughness']);
    expect(results[0]?.reason).toBe('vague-symptom');
    expect(results[0]?.matchedVaguePhrase).toBe('looks plastic');
  });

  it('finds the symptom inside a longer complaint sentence', () => {
    const [top] = searchTerms(FIXTURE_TERMS, 'my whole scene looks plastic and cheap', 'en');
    expect(top?.reason).toBe('vague-symptom');
    expect(['fresnel', 'microfacet-roughness']).toContain(top?.term.id);
  });

  it('falls back to tag, summary and explanation matches', () => {
    expect(searchTerms(FIXTURE_TERMS, 'pbr', 'en')[0]?.reason).toBe('tag');
    expect(searchTerms(FIXTURE_TERMS, 'grazing angles', 'en')[0]?.reason).toBe('summary');
    expect(searchTerms(FIXTURE_TERMS, 'silhouette', 'en')[0]?.reason).toBe('explanation');
  });

  it('applies ranking precedence: exact > prefix > alias > vague > tag/summary > explanation', () => {
    const terms = [
      makeTerm({ id: 'by-explanation', term: 'Alpha', explanation: 'bloom here' }),
      makeTerm({ id: 'by-summary', term: 'Beta', summary: 'bloom glow' }),
      makeTerm({ id: 'by-vague', term: 'Gamma', insteadOf: ['bloom'] }),
      makeTerm({ id: 'by-alias', term: 'Delta', aliases: ['Bloom'] }),
      makeTerm({ id: 'by-prefix', term: 'Bloom Threshold' }),
      makeTerm({ id: 'by-exact', term: 'Bloom' }),
    ];
    expect(ids(searchTerms(terms, 'bloom', 'en'))).toEqual([
      'by-exact',
      'by-prefix',
      'by-alias',
      'by-vague',
      'by-summary',
      'by-explanation',
    ]);
  });

  it('filters by one or several domains and honours limit', () => {
    const graphicsOnly = searchTerms(FIXTURE_TERMS, 'feels floaty', 'en', { domainId: 'graphics' });
    expect(ids(graphicsOnly)).toEqual(['contact-shadows']);
    const both = searchTerms(FIXTURE_TERMS, 'feels floaty', 'en', {
      domainId: ['graphics', 'gamefeel'],
    });
    expect(ids(both).toSorted()).toEqual(['contact-shadows', 'coyote-time']);
    expect(searchTerms(FIXTURE_TERMS, 'feels floaty', 'en', { limit: 1 })).toHaveLength(1);
  });
});

describe('searchTerms · RU', () => {
  it('matches RU vague phrases and returns the RU phrase', () => {
    const [top] = searchTerms(FIXTURE_TERMS, 'выглядит пластиково', 'ru', RU);
    expect(top?.term.id).toBe('fresnel');
    expect(top?.reason).toBe('vague-symptom');
    expect(top?.matchedVaguePhrase).toBe('выглядит пластиково');
  });

  it('tolerates inflection ("пластиковый" ~ "пластиково")', () => {
    const results = searchTerms(FIXTURE_TERMS, 'пластиковый', 'ru', RU);
    expect(ids(results)).toContain('fresnel');
  });

  it('normalizes ё/е in both directions', () => {
    expect(ids(searchTerms(FIXTURE_TERMS, 'емкое окно', 'ru', RU))).toContain('coyote-time');
    expect(ids(searchTerms(FIXTURE_TERMS, 'тЁмные тени', 'ru', RU))).toContain('contact-shadows');
  });

  it('finds canonical English term names from the RU locale', () => {
    expect(searchTerms(FIXTURE_TERMS, 'Coyote Time', 'ru', RU)[0]?.term.id).toBe('coyote-time');
  });

  it('without a loaded pack, RU queries find nothing localized but English still works', () => {
    expect(searchTerms(FIXTURE_TERMS, 'выглядит пластиково', 'ru')).toEqual([]);
    expect(searchTerms(FIXTURE_TERMS, 'looks plastic', 'ru')[0]?.reason).toBe('vague-symptom');
  });

  it('matches the localized display label like an alias', () => {
    const [top] = searchTerms(FIXTURE_TERMS, 'эффект френеля', 'ru', RU);
    expect(top?.term.id).toBe('fresnel');
    expect(top?.reason).toBe('alias');
  });

  it('cross-locale matches rank below same-locale matches', () => {
    const enInRu = searchTerms(FIXTURE_TERMS, 'looks plastic', 'ru', RU)[0];
    const enInEn = searchTerms(FIXTURE_TERMS, 'looks plastic', 'en')[0];
    expect(enInRu?.reason).toBe('vague-symptom');
    expect(enInRu?.score ?? 0).toBeLessThan(enInEn?.score ?? 0);
  });
});

describe('getVagueSuggestions', () => {
  it('dedupes by normalized phrase and ranks most-connected first', () => {
    const suggestions = getVagueSuggestions(FIXTURE_TERMS, 'en');
    const top = suggestions.slice(0, 2).map((s) => s.phrase);
    expect(top.toSorted()).toEqual(['feels floaty', 'looks plastic']);
    expect(suggestions.find((s) => s.phrase === 'looks plastic')?.termIds).toEqual([
      'fresnel',
      'microfacet-roughness',
    ]);
    expect(new Set(suggestions.map((s) => normalizeText(s.phrase))).size).toBe(suggestions.length);
  });

  it('returns RU phrases and respects limit / domain', () => {
    const ru = getVagueSuggestions(FIXTURE_TERMS, 'ru', { limit: 3, pack: FIXTURE_RU });
    expect(ru).toHaveLength(3);
    expect(ru.every((s) => /[а-яё]/i.test(s.phrase))).toBe(true);
    const motion = getVagueSuggestions(FIXTURE_TERMS, 'en', { domainId: 'motion' });
    expect(motion.map((s) => s.phrase)).toEqual(['animation feels robotic']);
  });
});

describe('isVagueComplaintQuery', () => {
  it('is true for complaints and false for term lookups', () => {
    const complaint = 'feels floaty';
    expect(isVagueComplaintQuery(complaint, searchTerms(FIXTURE_TERMS, complaint, 'en'))).toBe(
      true,
    );
    const lookup = 'fresnel';
    expect(isVagueComplaintQuery(lookup, searchTerms(FIXTURE_TERMS, lookup, 'en'))).toBe(false);
    expect(isVagueComplaintQuery('', [])).toBe(false);
    expect(isVagueComplaintQuery('zzz', searchTerms(FIXTURE_TERMS, 'zzz', 'en'))).toBe(false);
  });
});

describe('matchCuratedFault / matchCuratedFaults', () => {
  it('matches exact and long-sentence complaints across locales and returns fault terms when passed to searchTerms', () => {
    expect(matchCuratedFault(FIXTURE_FAULTS, 'looks plastic')?.fault.id).toBe('plastic');
    expect(matchCuratedFault(FIXTURE_FAULTS, 'my whole render looks so plastic')?.fault.id).toBe(
      'plastic',
    );
    expect(
      matchCuratedFault(FIXTURE_FAULTS, 'сцена выглядит слишком пластиково', [FIXTURE_RU])?.fault
        .id,
    ).toBe('plastic');
    expect(matchCuratedFault(FIXTURE_FAULTS, 'zzzzzzzzzz', [FIXTURE_RU])).toBeNull();
  });

  it('handles long Russian and English multi-clause complaints against the live corpus', async () => {
    const [{ ALL_TERMS }, { FAULTS }, { localePack: ru }] = await Promise.all([
      import('../data/domains'),
      import('../data/faults'),
      import('../i18n/locales/ru'),
    ]);

    expect(
      searchTerms(
        ALL_TERMS,
        'repetitive gray boxes and impossible to iterate or edit cleanly',
        'en',
        { faults: FAULTS },
      )[0]?.term.id,
    ).toBe('modular-assets');
    expect(
      searchTerms(ALL_TERMS, 'floaty, unresponsive near platform edges', 'en', {
        faults: FAULTS,
      })[0]?.term.id,
    ).toBe('coyote-time');
    expect(
      searchTerms(ALL_TERMS, 'sound behind walls feels completely fake', 'en', {
        faults: FAULTS,
      })[0]?.term.id,
    ).toBe('audio-occlusion');
    expect(
      searchTerms(ALL_TERMS, 'pasted-in', 'en')
        .slice(0, 3)
        .map((r) => r.term.id),
    ).toContain('contact-shadows');
    expect(searchTerms(ALL_TERMS, 'wall looks empty', 'en')[0]?.term.id).toBe('gobos');

    expect(
      searchTerms(ALL_TERMS, 'звук за стеной звучит фальшиво', 'ru', {
        packs: [ru],
        faults: FAULTS,
      })
        .slice(0, 3)
        .map((r) => r.term.id),
    ).toContain('audio-occlusion');

    // Long Russian complaints with stopwords & inflections must yield both recipe and craft terms.
    const cgWallsQuery = 'стены выглядят слишком компьютерно и плоско';
    expect(matchCuratedFaults(FAULTS, cgWallsQuery, [ru]).map((m) => m.fault.id)).toEqual(
      expect.arrayContaining(['sterile', 'flat']),
    );
    const cgWallsHits = searchTerms(ALL_TERMS, cgWallsQuery, 'ru', { packs: [ru], faults: FAULTS });
    expect(cgWallsHits.length).toBeGreaterThanOrEqual(4);
    expect(ids(cgWallsHits).slice(0, 5)).toEqual(
      expect.arrayContaining(['macro-waviness', 'height-stratified-wear']),
    );

    const deadUiQuery = 'кнопки в интерфейсе мёртвые и всё перегружено';
    expect(matchCuratedFault(FAULTS, deadUiQuery, [ru])?.fault.recommendedPathId).toBe(
      'studio-native-ui',
    );
    const deadUiHits = searchTerms(ALL_TERMS, deadUiQuery, 'ru', { packs: [ru], faults: FAULTS });
    expect(deadUiHits.length).toBeGreaterThanOrEqual(4);
    expect(ids(deadUiHits)).toEqual(
      expect.arrayContaining(['fitts-law', 'spring-damper', 'visual-hierarchy']),
    );

    expect(searchTerms(ALL_TERMS, 'zzzzzzzzzzzz', 'ru', { packs: [ru], faults: FAULTS })).toEqual(
      [],
    );
  });
});

describe('searchTerms · CJK', () => {
  const ja: PartialLocalePack = {
    locale: 'ja',
    ui: {},
    domains: {},
    terms: { fresnel: { label: 'フレネル効果', insteadOf: ['プラスチックっぽい'] } },
    specimens: {},
    paths: {},
    faults: {},
  };

  it('matches unsegmented CJK text by substring and inside curated fault sentences', async () => {
    const [top] = searchTerms(FIXTURE_TERMS, '全体がプラスチックっぽい', 'ja', { packs: [ja] });
    expect(top?.term.id).toBe('fresnel');
    expect(top?.reason).toBe('vague-symptom');
    expect(searchTerms(FIXTURE_TERMS, 'フレネル', 'ja', { packs: [ja] })[0]?.term.id).toBe(
      'fresnel',
    );

    const [
      { ALL_TERMS },
      { FAULTS },
      { localePack: zhPack },
      { localePack: jaPack },
      { localePack: esPack },
      { localePack: ruPack },
    ] = await Promise.all([
      import('../data/domains'),
      import('../data/faults'),
      import('../i18n/locales/zh'),
      import('../i18n/locales/ja'),
      import('../i18n/locales/es'),
      import('../i18n/locales/ru'),
    ]);

    expect(matchCuratedFault(FAULTS, '这个模型看着像塑料', [zhPack])?.fault.recommendedPathId).toBe(
      'fix-plastic-3d',
    );
    expect(
      matchCuratedFault(FAULTS, '全体がプラスチックっぽい', [jaPack])?.fault.recommendedPathId,
    ).toBe('fix-plastic-3d');
    expect(
      matchCuratedFault(FAULTS, '画面がのっぺりしてる', [jaPack])?.fault.recommendedPathId,
    ).toBe('cinematic-lighting-stack');
    expect(
      searchTerms(ALL_TERMS, '画面がのっぺりしてる', 'ja', { packs: [jaPack], faults: FAULTS })
        .length,
    ).toBeGreaterThanOrEqual(3);

    // Short negation tokens (`не`) must not prefix-match unrelated words (`неоновый` → bloom).
    const jumpHits = searchTerms(
      ALL_TERMS,
      'персонаж ощущается ватным и прыжки не срабатывают у края',
      'ru',
      { packs: [ruPack], faults: FAULTS },
    );
    expect(ids(jumpHits).slice(0, 3)).not.toContain('bloom');

    // Spanish filler verbs/conjunctions (`parece`, `y`) must not pull in unrelated 3D scenes.
    const esHits = searchTerms(ALL_TERMS, 'la interfaz parece genérica y saturada', 'es', {
      packs: [esPack],
      faults: FAULTS,
    });
    expect(ids(esHits).slice(0, 3)).not.toContain('gerstner-waves');
  });
});
