/**
 * The show: the finished picture, the same without its words, what people type
 * first and what that is worth here, and then the twelve words one after another. It stops at any point, because it only ever does what
 * a visitor could have done.
 */
import { EMPTY_WORDS, WORDS } from './words';

export interface Performer {
  /** Takes every word away again. */
  strip(): void;
  /** Text being typed at the end of the prompt. */
  type(text: string): void;
  /** The typed words have nothing to switch on. */
  shrug(): void;
  say(word: number): void;
  finish(): void;
  /** The scene is taking its time. */
  hold(): void;
  /** Resolves when the scene can answer. */
  ready: Promise<unknown>;
}

/**
 * Seconds from the first word to each of the twelve: long enough to read a name and
 * five words about it. The last one is the best frame.
 */
const BEATS = [0, 1.6, 3.1, 4.4, 5.6, 6.7, 7.7, 8.7, 9.6, 10.5, 11.3, 12.1] as const;

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const stop = () => {
      clearTimeout(timer);
      reject(new DOMException('The visitor took over', 'AbortError'));
    };
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', stop);
      resolve();
    }, ms);
    if (signal.aborted) stop();
    else signal.addEventListener('abort', stop, { once: true });
  });

export async function play(on: Performer, signal: AbortSignal): Promise<void> {
  try {
    const joke = EMPTY_WORDS.join(', ');
    await wait(1700, signal);
    on.strip();
    await wait(1300, signal);
    for (let n = 1; n <= joke.length; n++) {
      on.type(joke.slice(0, n));
      await wait(24, signal);
    }
    on.shrug();
    // time to read it; a slow machine spends it compiling
    await wait(1900, signal);
    let late = true;
    void on.ready.then(() => (late = false));
    await wait(0, signal);
    if (late) {
      await Promise.race([wait(1600, signal), on.ready]);
      if (late) on.hold();
      await on.ready;
      if (signal.aborted) return;
    }
    for (let n = joke.length - 3; n > 0; n -= 4) {
      on.type(joke.slice(0, n));
      await wait(18, signal);
    }
    on.type('');
    const start = performance.now();
    for (const [i, beat] of BEATS.entries()) {
      await wait(Math.max(0, start + beat * 1000 - performance.now()), signal);
      if (WORDS[i]) on.say(i);
    }
    await wait(1300, signal);
    on.finish();
  } catch (error) {
    if (!signal.aborted) throw error;
  }
}
