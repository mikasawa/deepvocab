export const loadSpecimens = () => import('@/components/specimens/visual-stage');

/** The specimens are the heavy part of the atlas; a pointer near a picture starts the download. */
export function prefetchSpecimens(): void {
  loadSpecimens().catch(() => undefined);
}
