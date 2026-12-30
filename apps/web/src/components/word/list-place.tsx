import { useEffect } from 'react';
import { startAtTop } from '@/components/layout/use-scroll-memory';
import { readUrlState } from '@/lib/url-state';

/** `#domain=audio` in an old link: the discipline to start at. Read before the address is tidied. */
let { domain: start } = readUrlState();

/** A phone with no word open: the shelf is the whole page. */
export function ListPlace() {
  useEffect(() => {
    if (!start) return;
    startAtTop();
    document.querySelector(`[data-group='${CSS.escape(start)}']`)?.scrollIntoView();
    start = undefined;
  }, []);
  return null;
}
