/** A wall between a loudspeaker and an ear: how much of it is in the way, and what gets through. */
import { loop, openSpeakers, type Sound } from './sound';
import { renderTune, TUNE_SECONDS } from './tune';

/** Corner of the low-pass filter, from no wall at all to a wall that covers everything. */
export const cutoff = (block: number) => 18000 * (260 / 18000) ** block;

/** What a second-order low-pass lets through at `f`, 1 being all of it. */
export const passes = (f: number, corner: number) => 1 / Math.sqrt(1 + (f / corner) ** 4);

export const BASS = 90;
export const TREBLE = 4000;

/** Loudness of the low and the high notes at each moment of the tune, 0 to 1. */
interface Bands {
  low: (seconds: number) => number;
  high: (seconds: number) => number;
}

const FRAMES = 40;
let made: Bands | undefined;

export function bands(): Bands {
  if (made) return made;
  const rate = 12000;
  const [left] = renderTune(rate);
  const size = rate / FRAMES;
  const count = Math.floor(left.length / size);
  const [lows, highs] = [new Float32Array(count), new Float32Array(count)];
  const [a, b] = [150, 1800].map((f) => 1 - Math.exp((-2 * Math.PI * f) / rate));
  let [low, body] = [0, 0];
  for (let i = 0; i < count * size; i++) {
    const v = left[i] ?? 0;
    low += (a ?? 0) * (v - low);
    body += (b ?? 0) * (v - body);
    const n = Math.floor(i / size);
    lows[n] = (lows[n] ?? 0) + low * low;
    highs[n] = (highs[n] ?? 0) + (v - body) ** 2;
  }
  const reader = (sums: Float32Array) => {
    const top = Math.max(...sums);
    return (seconds: number) => {
      const turn = ((seconds % TUNE_SECONDS) + TUNE_SECONDS) % TUNE_SECONDS;
      return Math.sqrt((sums[Math.floor(turn * FRAMES) % count] ?? 0) / top);
    };
  };
  made = { low: reader(lows), high: reader(highs) };
  return made;
}

export interface Neighbour extends Sound {
  /** `block` is how much of the wall is in the way; `muffle` is whether it takes the high notes. */
  wall: (block: number, muffle: boolean) => void;
}

export async function neighbour(block: number, muffle: boolean): Promise<Neighbour> {
  const { context, master, close } = await openSpeakers(0.8);
  const filter = new BiquadFilterNode(context, { type: 'lowpass', Q: -3 });
  const level = new GainNode(context);
  const source = loop(context, renderTune(context.sampleRate));
  source.connect(filter).connect(level).connect(master);
  const set = (seconds: number, amount: number, dull: boolean) => {
    const now = context.currentTime;
    filter.frequency.setTargetAtTime(cutoff(dull ? amount : 0), now, seconds);
    // The low notes keep most of their strength, so it is duller rather than quieter.
    level.gain.setTargetAtTime(1 - amount * (dull ? 0.1 : 0.35), now, seconds);
  };
  set(0.001, block, muffle);
  const begin = context.currentTime + 0.05;
  source.start(begin);
  return {
    clock: () => Math.max(0, context.currentTime - begin),
    wall: (amount, dull) => set(0.05, amount, dull),
    stop: close,
  };
}
