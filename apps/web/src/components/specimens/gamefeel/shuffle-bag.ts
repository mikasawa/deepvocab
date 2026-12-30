/** Independent draws against a shuffle bag, and how long each keeps you waiting. */
import { stream } from '../shared/time-kit';

/** Seven kinds of catch; kind 0 is the fish everybody waits for. */
export const KINDS = 7;

/** `copies` of each kind in the bag; 0 means no bag, each draw is independent. */
export function deal(copies: number, length: number, seed: number): Uint8Array {
  const random = stream(seed);
  const out = new Uint8Array(length);
  if (copies < 1) {
    for (let i = 0; i < length; i++) out[i] = Math.floor(random() * KINDS);
    return out;
  }
  const bag = new Uint8Array(copies * KINDS);
  for (let at = 0; at < length; at += bag.length) {
    for (let i = 0; i < bag.length; i++) bag[i] = i % KINDS;
    // Fisher–Yates, then empty the whole bag before refilling it.
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      const keep = bag[i] ?? 0;
      bag[i] = bag[j] ?? 0;
      bag[j] = keep;
    }
    out.set(bag.subarray(0, Math.min(bag.length, length - at)), at);
  }
  return out;
}

/** For each draw, how many other things have come since the last fish. */
export function waits(catches: Uint8Array): Uint16Array {
  const out = new Uint16Array(catches.length);
  let run = 0;
  for (let i = 0; i < catches.length; i++) {
    run = catches[i] === 0 ? 0 : run + 1;
    out[i] = run;
  }
  return out;
}
