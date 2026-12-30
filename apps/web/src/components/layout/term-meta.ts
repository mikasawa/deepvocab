/**
 * Small, pure presentation helpers shared by the wall, the word page and the
 * drawers. No React here.
 */
import { DOMAIN_BY_ID, TERM_BY_ID } from '@deepvocab/core/data/domains';
import { FAULTS } from '@deepvocab/core/data/faults';
import { termComplaint } from '@deepvocab/core/data/share';
import { tDomain, tFault, tTerm, type LocalePack } from '@deepvocab/core/i18n/types';
import { splitHighlight } from '@deepvocab/core/lib/shared';
import type { Locale, VocabTerm } from '@deepvocab/core/types';

export function resolveTerms(ids: readonly string[]) {
  return ids.flatMap((id) => TERM_BY_ID.get(id) ?? []);
}

function domainName(domainId: string, pack: LocalePack): string {
  const domain = DOMAIN_BY_ID.get(domainId);
  return domain ? tDomain(domain, pack).shortName : domainId;
}

/** Name of a discipline: the curated label, else the domain's short name. */
export function groupName(domainId: string, pack: LocalePack): string {
  return pack.ui.wall.groups[domainId] ?? domainName(domainId, pack);
}

/** Image-generator prompt, only when the dataset authored one. */
export function imagePromptOf(term: VocabTerm): string | undefined {
  const text = term.imagePrompt?.trim();
  return text ? text : undefined;
}

/**
 * Splits `text` around the canonical trigger phrase so the UI can underline it:
 * the (localized) `triggerHighlight` first, then the English base trigger, then
 * the canonical English term name.
 */
export function splitTrigger(term: VocabTerm, text: string): [string, string, string] | undefined {
  const base = TERM_BY_ID.get(term.id);
  for (const candidate of [term.triggerHighlight, base?.triggerHighlight, term.term]) {
    const parts = splitHighlight(text, candidate);
    if (parts[1]) return parts;
  }
  return undefined;
}

/** Native quotation marks around something people say. */
const QUOTES: Partial<Record<Locale, readonly [string, string]>> = {
  ru: ['«', '»'],
  fr: ['«\u00a0', '\u00a0»'],
  es: ['«', '»'],
  de: ['„', '“'],
  ja: ['「', '」'],
};

export function quote(locale: Locale, text: string): string {
  const [open, close] = QUOTES[locale] ?? ['“', '”'];
  return open + text + close;
}

/** What people say when they lack this word: the complaint its before picture shows. */
export function complaintOf(term: VocabTerm, pack: LocalePack): string {
  const base = TERM_BY_ID.get(term.id) ?? term;
  const english = termComplaint(base);
  const local = tTerm(base, pack).insteadOf;
  const own = local[base.insteadOf.indexOf(english)];
  if (own) return own;
  const fault = FAULTS.find(({ phrase }) => phrase === english);
  return fault ? tFault(fault, pack).phrase : (local[0] ?? english);
}

/** The complaints most people start from, in the active language. */
export function commonComplaints(pack: LocalePack): string[] {
  return FAULTS.map((fault) => tFault(fault, pack).phrase);
}
