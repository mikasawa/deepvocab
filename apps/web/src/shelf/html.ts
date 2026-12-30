/**
 * The shelf as it is written into every page at build time, in English: the
 * list is there before any script, and it stays put from page to page.
 */
import { DOMAINS } from '@deepvocab/core/data/domains';
import { EN_PACK } from '@deepvocab/core/i18n/loader';
import { SHELF_COPY, type ShelfCopy } from '@deepvocab/core/i18n/shelf';
import { complaintOf, groupName, quote } from '../components/layout/term-meta';
import { MAKER } from '../lib/assets';

const ENTITIES: Readonly<Record<string, string>> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
};
export const escapeHtml = (text: string) => text.replace(/[&<>"]/g, (c) => ENTITIES[c] ?? c);

const EN = SHELF_COPY.en;
const text = (key: keyof ShelfCopy) => `data-shelf="${key}">${escapeHtml(EN[key])}`;

const TERMS = DOMAINS.flatMap(({ terms }) => terms);
const said = (id: string) => {
  const term = TERMS.find((one) => one.id === id);
  if (!term) throw new Error(`Shelf: no word "${id}"`);
  return { term, phrase: escapeHtml(quote('en', complaintOf(term, EN_PACK))) };
};

const groups = (base: string) =>
  DOMAINS.map(
    ({ id, terms }) => `<section data-group="${id}">
          <h2><span>${escapeHtml(groupName(id, EN_PACK))}</span></h2>
          <ul>
            ${terms
              .map(
                (term) =>
                  `<li><a href="${base}t/${term.id}/" data-term="${term.id}"><b lang="en">${escapeHtml(term.term)}</b><span>${said(term.id).phrase}</span></a></li>`,
              )
              .join('\n            ')}
          </ul>
        </section>`,
  ).join('\n        ');

export const shelfHtml = (base: string) => `<header class="shelf" id="shelf">
      <a class="skip" href="#content" ${text('skip')}</a>
      <div class="shelf-head">
        <p class="named">
          <a class="brand" href="${base}"><i class="brand-mark" aria-hidden="true"></i>DeepVocab</a>
          <a class="by" lang="en" href="${MAKER.url}" target="_blank" rel="noopener">by ${MAKER.name}</a>
        </p>
        <div class="prefs">
          <select id="language" aria-label="${escapeHtml(EN.language)}"></select>
          <button type="button" id="theme" aria-label="${escapeHtml(EN.theme)}" aria-pressed="false"><i aria-hidden="true"></i></button>
        </div>
      </div>
      <form class="shelf-ask" role="search" onsubmit="return false">
        <input id="search" type="text" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" aria-keyshortcuts="/" aria-label="${escapeHtml(EN.question)}" placeholder="${escapeHtml(EN.question)}" />
        <kbd aria-hidden="true">/</kbd>
        <button type="button" id="search-clear" aria-label="${escapeHtml(EN.clear)}" hidden><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /></svg></button>
      </form>
      <nav class="shelf-ways">
        <a href="${base}" data-way="snail"><b ${text('home')}</b></a>
        <a href="${base}atlas/#view=routes" data-way="recipes"><b ${text('recipes')}</b></a>
        <a href="${base}eye/" data-way="eye"><b ${text('eye')}</b></a>
        <a href="${base}atlas/" data-way="pack" hidden><b ${text('pack')}</b> <span id="pack-count"></span></a>
      </nav>
      <nav class="shelf-list" id="words-list" aria-label="${escapeHtml(EN.words)}">
        <a class="shelf-recipe" data-way="recipe" hidden></a>
        <p class="shelf-none" role="status" hidden></p>
        ${groups(base)}
      </nav>
    </header>`;
