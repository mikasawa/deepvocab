import type { MouseEvent } from 'react';

/** True for a plain left click; everything else belongs to the browser (new tab, download …). */
export function isPlainClick(event: MouseEvent): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}
