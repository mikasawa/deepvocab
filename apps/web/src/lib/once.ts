/**
 * Starting a 3D scene can bring the browser's graphics process down on some
 * machines, and then every window blinks. That may happen once, not on every
 * visit: a start is noted before it begins, and the note goes away when the
 * scene has run for a while or the page is left in good order.
 *
 * A note is the time and who wrote it. Several tabs share these notes, so a tab
 * takes back only its own, and a start that is known to have failed stays.
 */
export const HOME_SCENE = 'home-scene';
const FELL = 'fell';
/** After this long a new browser or driver may have fixed it. */
const FORGET = 30 * 24 * 3600 * 1000;
/** A note without an ending: the browser itself went down, or a phone closed the tab. */
const ABANDONED = 24 * 3600 * 1000;
/** A note younger than this may belong to another tab that is starting right now. */
const UNDER_WAY = 20_000;

type Notes = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
const notes = (): Notes | undefined => {
  try {
    return localStorage;
  } catch {
    return undefined;
  }
};

/** Did the last start of this scene on this machine end badly? */
export function fellBefore(scene: string, now = Date.now(), store = notes()): boolean {
  try {
    const [at, who] = (store?.getItem(scene) ?? '').split(' ');
    const age = now - Number(at);
    if (!Number(at)) return false;
    return who === FELL ? age < FORGET : age > UNDER_WAY && age < ABANDONED;
  } catch {
    return false;
  }
}
/** Notes a start and returns the note, which is what takes it back later. */
export function noteStart(scene: string, now = Date.now(), store = notes()): string {
  const own = `${now} ${Math.random().toString(36).slice(2)}`;
  try {
    store?.setItem(scene, own);
  } catch {
    /* without storage every visit is the first one */
  }
  return own;
}
export function clearStart(scene: string, own: string, store = notes()): void {
  try {
    if (store?.getItem(scene) === own) store.removeItem(scene);
  } catch {
    /* nothing was written either */
  }
}
/** The start went wrong for certain. No other tab takes this back. */
export function noteFall(scene: string, now = Date.now(), store = notes()): void {
  try {
    store?.setItem(scene, `${now} ${FELL}`);
  } catch {
    /* without storage every visit is the first one */
  }
}

/** The longest a compiler may take before its scene no longer counts as starting. */
export const COMPILING = 180_000;

/**
 * Notes a start and watches over it until the scene has run for `proven` milliseconds.
 * `failed` makes the note final, and says whether the start was still being watched.
 */
export function watchStart(scene: string, proven = 3000): { passed(): void; failed(): boolean } {
  const own = noteStart(scene);
  let open = true;
  const end = (good: boolean): boolean => {
    if (!open) return false;
    open = false;
    clearTimeout(timer);
    removeEventListener('pagehide', passed);
    if (good) clearStart(scene, own);
    else noteFall(scene);
    return true;
  };
  const passed = () => void end(true);
  const timer = setTimeout(passed, proven);
  addEventListener('pagehide', passed);
  return { passed, failed: () => end(false) };
}
