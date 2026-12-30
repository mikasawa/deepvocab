import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vite-plus/test';
import { ALL_TERMS, DOMAINS } from '@deepvocab/core/data/domains';
import { SHELF_COPY } from '@deepvocab/core/i18n/shelf';
import { LOCALES } from '@deepvocab/core/types';
import { pictureOf } from '@/components/picture/pictures';
import { shelfHtml } from '@/shelf/html';
import { namesIn } from '@/shelf/names';

const asset = (path: string) =>
  fileURLToPath(new URL(`../../public/${path.replace(/^\/+/, '')}`, import.meta.url));

describe('the shelf', () => {
  it('links every word once, in the order of the dictionary, under the base path', () => {
    const links = [...shelfHtml('/sub/').matchAll(/href="([^"]+)" data-term="([^"]+)"/g)];
    expect(links.map(([, , id]) => id)).toEqual(
      DOMAINS.flatMap(({ terms }) => terms.map(({ id }) => id)),
    );
    for (const [, href, id] of links) expect(href).toBe(`/sub/t/${id}/`);
  });

  it.each(LOCALES)('names every group, word and complaint in %s', async (locale) => {
    const names = await namesIn(locale);
    for (const { id } of ALL_TERMS) {
      expect(names.under[id], id).toBeTruthy();
    }
    for (const { id } of DOMAINS) expect(names.groups[id], id).toBeTruthy();
    const copy = SHELF_COPY[locale];
    expect(Object.keys(copy)).toEqual(Object.keys(SHELF_COPY.en));
    expect(Object.values(copy).every(Boolean)).toBe(true);
    if (locale !== 'en') expect(copy.home).not.toBe(SHELF_COPY.en.home);
  });

  it('has a picture of both sides of every word, in both themes', () => {
    const missing = ALL_TERMS.flatMap((term) =>
      (['light', 'dark'] as const).flatMap((theme) =>
        (['before', 'after'] as const)
          .map((side) => pictureOf(term, side, theme).src)
          .filter((src) => !existsSync(asset(src))),
      ),
    );
    expect(missing).toEqual([]);
  });
});
