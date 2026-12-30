import type { VocabTerm } from '@deepvocab/core/types';
import type { SpecimenTheme } from '@/components/specimens/types';
import { focusOf, pictureOf, type Side } from './pictures';

/** One side of a word's pair. A small copy that is not there yet falls back to the full render. */
export function Picture({
  term,
  side,
  theme,
  sizes,
  eager = false,
}: {
  term: Pick<VocabTerm, 'id' | 'specimenId'>;
  side: Side;
  theme: SpecimenTheme;
  sizes?: string;
  eager?: boolean;
}) {
  const { src, srcSet } = pictureOf(term, side, theme);
  return (
    <img
      key={src}
      className={side}
      alt=""
      draggable={false}
      decoding="async"
      loading={eager ? 'eager' : 'lazy'}
      sizes={srcSet && sizes}
      srcSet={srcSet}
      src={src}
      style={{ objectPosition: focusOf(term.id) }}
      onError={(event) => event.currentTarget.removeAttribute('srcset')}
    />
  );
}
