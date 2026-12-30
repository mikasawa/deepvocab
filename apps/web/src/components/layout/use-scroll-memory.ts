import { useLayoutEffect } from 'react';

/** Where the list was left, kept while a word is open. */
let left = 0;

/** The next visit to the list starts at its top. */
export function startAtTop(): void {
  left = 0;
  window.scrollTo(0, 0);
}

/** Puts the visitor back where they stood in the list, whenever it is `there` again. */
export function useScrollMemory(there: boolean) {
  useLayoutEffect(() => {
    if (!there) return undefined;
    window.scrollTo(0, left);
    const remember = () => {
      left = window.scrollY;
    };
    window.addEventListener('scroll', remember, { passive: true });
    return () => window.removeEventListener('scroll', remember);
  }, [there]);
}
