import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import {
  detectSystemLocale,
  matchSupportedLocale,
  readPackIds,
  resolveInitialLocale,
  resolveInitialTheme,
  writePackIds,
} from '@/lib/preferences';
import { buildShareUrl, readUrlState, writeUrlState } from '@/lib/url-state';

describe('system preference defaults', () => {
  it('maps regional BCP-47 tags to the 8 supported locales', () => {
    expect(matchSupportedLocale('en-US')).toBe('en');
    expect(matchSupportedLocale('ru-RU')).toBe('ru');
    expect(matchSupportedLocale('zh-Hans-CN')).toBe('zh');
    expect(matchSupportedLocale('zh-TW')).toBe('zh');
    expect(matchSupportedLocale('ja-JP')).toBe('ja');
    expect(matchSupportedLocale('es-419')).toBe('es');
    expect(matchSupportedLocale('ko-KR')).toBe('ko');
    expect(matchSupportedLocale('fr_CA')).toBe('fr');
    expect(matchSupportedLocale('de-AT')).toBe('de');
    expect(matchSupportedLocale('pt-BR')).toBeNull();
    expect(matchSupportedLocale('')).toBeNull();
  });

  it('picks the first supported locale in browser preference order and falls back to en', () => {
    expect(detectSystemLocale(['uk-UA', 'ru-RU', 'en-US'])).toBe('ru');
    expect(detectSystemLocale(['pt-BR', 'es-MX', 'en-US'])).toBe('es');
    expect(detectSystemLocale(['ja-JP', 'en-US'])).toBe('ja');
    expect(detectSystemLocale(['it-IT', 'nl-NL'])).toBe('en');
    expect(detectSystemLocale([])).toBe('en');
  });

  it('enforces locale precedence: URL #lang > saved localStorage > system > en', () => {
    expect(resolveInitialLocale('ja', 'fr', ['ru-RU'])).toBe('ja');
    expect(resolveInitialLocale(undefined, 'de', ['ru-RU'])).toBe('de');
    expect(resolveInitialLocale(undefined, null, ['ko-KR', 'en-US'])).toBe('ko');
    expect(resolveInitialLocale(undefined, 'invalid', ['es-ES'])).toBe('es');
    expect(resolveInitialLocale(undefined, null, ['sv-SE'])).toBe('en');
  });

  it('enforces theme precedence: saved localStorage > OS prefers-color-scheme', () => {
    expect(resolveInitialTheme('light', true)).toBe('light');
    expect(resolveInitialTheme('dark', false)).toBe('dark');
    expect(resolveInitialTheme(null, true)).toBe('dark');
    expect(resolveInitialTheme(null, false)).toBe('light');
    expect(resolveInitialTheme('bogus', true)).toBe('dark');
  });
});

describe('saved prompt packs', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('round-trips term order and clears an existing pack', () => {
    const storage = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    });
    expect(readPackIds()).toEqual([]);
    writePackIds(['rim-light', 'fresnel']);
    expect(readPackIds()).toEqual(['rim-light', 'fresnel']);
    writePackIds([]);
    expect(readPackIds()).toEqual([]);
  });

  it('keeps only distinct valid IDs from existing packIds data', () => {
    vi.stubGlobal('localStorage', {
      getItem: (key: string) =>
        key === 'packIds' ? '["fresnel",null,"missing",4,"rim-light","fresnel"]' : null,
    });
    expect(readPackIds()).toEqual(['fresnel', 'rim-light']);
  });

  it.each(['{invalid', '{}', 'null', '"fresnel"'])('ignores malformed data %s', (raw) => {
    vi.stubGlobal('localStorage', { getItem: () => raw });
    expect(readPackIds()).toEqual([]);
  });

  it('continues to work with storage blocked', () => {
    const blocked = vi.fn().mockImplementation(() => {
      throw new Error('Storage disabled');
    });
    vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked });
    expect(readPackIds()).toEqual([]);
    expect(() => writePackIds(['fresnel'])).not.toThrow();
  });
});

describe('browser url-state helpers outside the browser', () => {
  it('are safe no-ops without window', () => {
    expect(readUrlState()).toEqual({});
    expect(() => writeUrlState({ term: 'fresnel' })).not.toThrow();
    expect(buildShareUrl({ pack: ['a', 'b'] }, 'https://deepvocab.dev/')).toBe(
      'https://deepvocab.dev/atlas/#pack=a,b',
    );
    expect(buildShareUrl({}, 'https://deepvocab.dev/')).toBe('https://deepvocab.dev/atlas/');
  });
});
