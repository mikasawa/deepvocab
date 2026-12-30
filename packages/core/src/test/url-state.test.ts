import { describe, expect, it } from 'vite-plus/test';
import { URL_LIMITS, decodeUrlState, encodeUrlState, type UrlState } from '../lib/url-state';

describe('encodeUrlState / decodeUrlState', () => {
  const full: UrlState = {
    domain: 'graphics',
    category: 'shadows-occlusion',
    term: 'contact-shadows',
    q: 'выглядит пластиково & cheap?',
    lab: 'fresnel-brdf',
    path: 'stop-the-plastic-look',
    pack: ['fresnel', 'contact-shadows', 'spring-damper'],
    lang: 'ru',
  };

  it('round-trips every field', () => {
    expect(decodeUrlState(encodeUrlState(full))).toEqual(full);
    expect(decodeUrlState(`#${encodeUrlState(full)}`)).toEqual(full);
  });

  it('produces a stable, readable string with comma-separated packs', () => {
    expect(encodeUrlState({ lang: 'en', pack: ['a', 'b'], domain: 'motion' })).toBe(
      'domain=motion&pack=a,b&lang=en',
    );
    expect(encodeUrlState({ q: 'looks plastic' })).toBe('q=looks+plastic');
    expect(encodeUrlState({})).toBe('');
  });

  it('round-trips the whole-lab view', () => {
    expect(decodeUrlState(encodeUrlState({ lab: 'all' }))).toEqual({ lab: 'all' });
  });

  it('accepts full URLs, hashes, `#/?` prefixes and bare query strings', () => {
    expect(decodeUrlState('https://deepvocab.dev/#term=fresnel')).toEqual({ term: 'fresnel' });
    expect(decodeUrlState('https://deepvocab.dev/?term=fresnel')).toEqual({ term: 'fresnel' });
    expect(decodeUrlState('#/?domain=audio')).toEqual({ domain: 'audio' });
    expect(decodeUrlState('?lang=en')).toEqual({ lang: 'en' });
    expect(decodeUrlState('domain=design')).toEqual({ domain: 'design' });
  });

  it('drops encoder-side invalid values instead of emitting them', () => {
    const bogus = { term: 'Not A Slug!', lang: 'pt', lab: 'nope' } as unknown as UrlState;
    expect(encodeUrlState(bogus)).toBe('');
  });
});

describe('decodeUrlState · malformed and hostile input', () => {
  it.each([null, undefined, '', '   ', '#', '?', '#&&&', '#=x', '#%'])('%p → {}', (input) => {
    expect(decodeUrlState(input)).toEqual({});
  });

  it('survives broken percent-encoding', () => {
    expect(() => decodeUrlState('#q=%E0%A4%A&term=%ZZ')).not.toThrow();
    expect(decodeUrlState('#q=%E0%A4%A&term=%ZZ').term).toBeUndefined();
  });

  it('rejects invalid slugs, locales and specimen ids', () => {
    expect(
      decodeUrlState('#domain=../etc&term=<script>&lang=pt&lab=warp-drive&path=-bad-'),
    ).toEqual({});
  });

  it('normalizes case and whitespace on slugs', () => {
    expect(decodeUrlState('#term=%20Fresnel%20&lang=RU')).toEqual({ term: 'fresnel', lang: 'ru' });
    expect(decodeUrlState('#lang=ZH')).toEqual({ lang: 'zh' });
    expect(decodeUrlState('#lang=zh-Hans')).toEqual({});
  });

  it('sanitizes the query: control chars, whitespace, length cap', () => {
    const long = 'a'.repeat(URL_LIMITS.query + 50);
    expect(decodeUrlState(`#q=${long}`).q).toHaveLength(URL_LIMITS.query);
    expect(decodeUrlState('#q=%00looks%0A%0A%20plastic%7F').q).toBe('looks plastic');
    expect(decodeUrlState('#q=%20%20')).toEqual({});
  });

  it('never cuts an emoji in half at the length cap', () => {
    const letters = 'a'.repeat(URL_LIMITS.query - 1);
    for (const tail of ['😀', '😀😀', 'é😀', '👩‍👩‍👧‍👦']) {
      const { q } = decodeUrlState(`#q=${letters}${tail}`);
      const encoded = encodeUrlState({ q });
      expect(decodeUrlState(encoded).q).toBe(q);
    }
    expect(decodeUrlState(`#q=${letters}😀`).q).toBe(letters);
    expect(encodeUrlState({ q: `${letters}😀` })).toBe(`q=${letters}`);
  });

  it('writes back whatever it reads, for any value of any key', () => {
    const nasty = [
      '\ud83d',
      '\ude00 plastic',
      'x '.repeat(150),
      '%ED%A0%BD',
      '%F0%9F%98',
      '%00%FF%FE',
      '\u202e\u0000\ufeff',
      'constructor',
      '__proto__',
      '%25%25%2525',
      '😀'.repeat(150),
      '&&==##??',
    ];
    const keys = ['view', 'domain', 'category', 'term', 'q', 'lab', 'path', 'pack', 'lang'];
    for (const value of nasty) {
      for (const key of keys) {
        const state = decodeUrlState(`#${key}=${value}`);
        expect(decodeUrlState(encodeUrlState(state)), `${key}=${value}`).toEqual(state);
      }
      expect(() => encodeUrlState({ q: value })).not.toThrow();
    }
  });

  it('cleans packs: dedupes, drops junk, caps size', () => {
    expect(decodeUrlState('#pack=fresnel,,FRESNEL,<x>,contact-shadows,').pack).toEqual([
      'fresnel',
      'contact-shadows',
    ]);
    const many = Array.from({ length: 100 }, (_, i) => `t${i}`).join(',');
    expect(decodeUrlState(`#pack=${many}`).pack).toHaveLength(URL_LIMITS.pack);
    expect(decodeUrlState('#pack=,,,')).toEqual({});
  });

  it('ignores unknown keys', () => {
    expect(decodeUrlState('#utm_source=x&term=fresnel&__proto__=1')).toEqual({ term: 'fresnel' });
  });
});
