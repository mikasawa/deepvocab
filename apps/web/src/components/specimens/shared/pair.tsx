import { EN_PACK, getCachedLocalePack } from '@deepvocab/core/i18n/loader';
import type { Locale } from '@deepvocab/core/types';

interface PairProps {
  locale: Locale;
  /** The halves stand one above the other instead of side by side. */
  stacked?: boolean;
}

/** Names the two halves of a stage: what is wrong comes first, put right second. */
export function Pair({ locale, stacked }: PairProps) {
  const { before, after } = (getCachedLocalePack(locale) ?? EN_PACK).ui.scene;
  return (
    <>
      <span className="pl-tag pl-tb" style={stacked ? { bottom: 'calc(50% + 12px)' } : undefined}>
        {before}
      </span>
      <span className={stacked ? 'pl-tag pl-tb' : 'pl-tag pl-ta'}>{after}</span>
    </>
  );
}
