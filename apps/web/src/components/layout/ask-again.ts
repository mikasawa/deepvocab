import { NARROW } from '@/lib/media';
import type { Shelf } from '@/shelf/shelf';
import type { Atlas } from './use-atlas';
import { startAtTop } from './use-scroll-memory';

/** Takes the visitor to the search field, ready to type. A phone shows it only with the list. */
export function askAgain(app: Atlas, shelf: Shelf) {
  if (matchMedia(NARROW).matches) {
    startAtTop();
    if (!app.index) app.showIndex();
  }
  // after the list has replaced the word
  requestAnimationFrame(() => shelf.ask());
}
