/**
 * Worldizing in three stages: what a small speaker can reproduce, what the room
 * does with it, and how far away you are. The room is a shoebox: early reflections
 * are image sources, the tail behind them is noise that dies at the Eyring rate.
 */
import { stream } from '../shared/time-kit';

const SOUND_SPEED = 343;

/** Metres from the left wall, from the back wall, and above the floor. */
export type Spot = readonly [number, number, number];

export interface Place {
  /** Width, depth and height in metres. */
  size: Spot;
  /** Share of sound energy the surfaces swallow at each bounce, low and high notes. */
  absorb: readonly [number, number];
  radio: Spot;
}

/** A furnished living room as wide as the picture of it. */
export const livingRoom = (width: number): Place => ({
  size: [width, 4.2, 2.5],
  absorb: [0.24, 0.42],
  radio: [width > 4 ? 0.95 : 0.62, 0.75, 0.86],
});

type Point = readonly [number, number];

export interface Path {
  /** Corners of the path seen from the front, from the radio to the ear. */
  points: Point[];
  metres: number;
  /** Loudness against the direct sound at one metre. */
  gain: number;
  bounces: number;
}

/** Folds an unfolded coordinate back into the room. */
const fold = (v: number, size: number) => {
  const m = ((v % (2 * size)) + 2 * size) % (2 * size);
  return m > size ? 2 * size - m : m;
};

/** Every path off the floor, the ceiling and the side walls with at most two bounces. */
export function paths(place: Place, ear: Spot): Path[] {
  const [w, , h] = place.size;
  const keep = Math.sqrt(1 - (place.absorb[0] + place.absorb[1]) / 2);
  const out: Path[] = [];
  for (let i = -2; i <= 2; i++)
    for (let j = -2; j <= 2; j++) {
      const bounces = Math.abs(i) + Math.abs(j);
      if (bounces > 2) continue;
      // Unfold the listener instead of the radio, then fold the straight line back.
      const to: Point = [
        i % 2 ? (i + 1) * w - ear[0] : i * w + ear[0],
        j % 2 ? (j + 1) * h - ear[2] : j * h + ear[2],
      ];
      const [sx, , sz] = place.radio;
      const cuts = [0, 1];
      for (const [from, end, size] of [
        [sx, to[0], w],
        [sz, to[1], h],
      ] as const)
        for (let k = -2; k <= 3; k++) {
          const t = (k * size - from) / (end - from);
          if (t > 1e-6 && t < 1 - 1e-6) cuts.push(t);
        }
      const points = cuts
        .sort((a, b) => a - b)
        .map((t): Point => [fold(sx + (to[0] - sx) * t, w), fold(sz + (to[1] - sz) * t, h)]);
      const metres = Math.hypot(to[0] - sx, to[1] - sz);
      out.push({ points, metres, gain: keep ** bounces / Math.max(0.35, metres), bounces });
    }
  return out.sort((a, b) => a.metres - b.metres);
}

/** Seconds for the sound to fall by 60 dB (Eyring). */
export function decayTime(place: Place, band: 0 | 1 = 0): number {
  const [w, d, h] = place.size;
  const surface = 2 * (w * d + w * h + d * h);
  return (0.161 * w * d * h) / (-surface * Math.log(1 - place.absorb[band]));
}

const EAR = 0.09;
/** Early reflections are exact for at least this long; after it the room is a wash. */
const EARLY = 0.08;

/** The impulse response at two ears. Index 0 is left. */
export function impulse(place: Place, ear: Spot, rate: number): [Float32Array, Float32Array] {
  const [w, d, h] = place.size;
  const long = Math.min(2.6, Math.max(0.25, decayTime(place) * 1.05));
  const length = Math.ceil(long * rate);
  const direct = Math.hypot(...place.radio.map((v, i) => v - (ear[i] ?? 0))) / SOUND_SPEED;
  const early = Math.max(EARLY, direct * 1.3 + 0.05);
  const reach = early * SOUND_SPEED;
  const [low, high] = [Math.sqrt(1 - place.absorb[0]), Math.sqrt(1 - place.absorb[1])];
  // One buffer for low notes and one for high ones; each loses its own share per bounce.
  const make = () => [new Float32Array(length), new Float32Array(length)] as const;
  const lows = make();
  const highs = make();
  const nx = Math.ceil(reach / w) + 1;
  const ny = Math.ceil(reach / d) + 1;
  const nz = Math.ceil(reach / h) + 1;
  let energyLow = 0;
  let energyHigh = 0;
  for (let i = -nx; i <= nx; i++)
    for (let j = -ny; j <= ny; j++)
      for (let k = -nz; k <= nz; k++) {
        const x = (i % 2 ? (i + 1) * w - place.radio[0] : i * w + place.radio[0]) - ear[0];
        const y = (j % 2 ? (j + 1) * d - place.radio[1] : j * d + place.radio[1]) - ear[1];
        const z = (k % 2 ? (k + 1) * h - place.radio[2] : k * h + place.radio[2]) - ear[2];
        const r = Math.hypot(x, y, z);
        if (r > reach) continue;
        const bounces = Math.abs(i) + Math.abs(j) + Math.abs(k);
        const side = x / Math.max(r, 0.01);
        for (const e of [0, 1] as const) {
          const sign = e ? 1 : -1;
          const metres = Math.max(0.3, r - sign * EAR * side);
          const at = (metres / SOUND_SPEED) * rate;
          const n = Math.floor(at);
          if (n + 1 >= length) continue;
          const part = at - n;
          const gl = low ** bounces / metres;
          // The head shades the far ear, mostly for high notes.
          const gh = (high ** bounces / metres) * (1 + sign * 0.45 * side);
          lows[e][n] = (lows[e][n] ?? 0) + gl * (1 - part);
          lows[e][n + 1] = (lows[e][n + 1] ?? 0) + gl * part;
          highs[e][n] = (highs[e][n] ?? 0) + gh * (1 - part);
          highs[e][n + 1] = (highs[e][n + 1] ?? 0) + gh * part;
          if (metres > reach * 0.62) {
            energyLow += gl * gl;
            energyHigh += gh * gh;
          }
        }
      }
  // The tail picks up at the level the reflections had just before it.
  const windowSamples = 0.38 * early * rate * 2;
  const levelLow = Math.sqrt(energyLow / windowSamples);
  const levelHigh = Math.sqrt(energyHigh / windowSamples);
  const fallLow = Math.log(1000) / (decayTime(place, 0) * rate);
  const fallHigh = Math.log(1000) / (decayTime(place, 1) * rate);
  const start = Math.floor(early * 0.55 * rate);
  const ramp = early * 0.4 * rate;
  // The tail level was measured around here, so the decay is counted from here.
  const pivot = Math.floor(early * 0.81 * rate);
  // Image sources all push the same way, which a real room does not: drop the thump.
  const drop = Math.exp((-2 * Math.PI * 150) / rate);
  const out: [Float32Array, Float32Array] = [new Float32Array(length), new Float32Array(length)];
  for (const e of [0, 1] as const) {
    const random = stream(31 + e);
    let held = 0;
    const a = 1 - Math.exp((-2 * Math.PI * 1400) / rate);
    let heldHigh = 0;
    let before = 0;
    let smooth = 0;
    for (let n = 0; n < length; n++) {
      let l = lows[e][n] ?? 0;
      let g = highs[e][n] ?? 0;
      if (n > start) {
        // Exact reflections hand over to the wash at constant power.
        const hand = (Math.min(1, (n - start) / ramp) * Math.PI) / 2;
        const noise = (random() * 2 - 1) * Math.sqrt(3) * Math.sin(hand);
        l = l * Math.cos(hand) + noise * levelLow * Math.exp(-fallLow * (n - pivot));
        g = g * Math.cos(hand) + noise * levelHigh * Math.exp(-fallHigh * (n - pivot));
      }
      // Low notes from one buffer, high notes from the other.
      held += a * (l - held);
      heldHigh += a * (g - heldHigh);
      const v = held + (g - heldHigh);
      smooth = drop * (smooth + v - before);
      before = v;
      out[e][n] = smooth;
    }
  }
  return out;
}

/**
 * Make-up gain. A camera crew would ride the level too: most of the difference
 * between places is taken out, and enough stays for near and far to be heard.
 */
export function makeUp(ir: readonly [Float32Array, Float32Array]): number {
  let energy = 0;
  for (const side of ir) for (const v of side) energy += v * v;
  return Math.min(3, 0.72 / Math.max(1e-6, Math.sqrt(energy / 2)) ** 0.72);
}

/** What the little speaker passes: two poles at each end and a honk. */
export const SPEAKER = { low: 340, high: 3600, honk: 1150, honkGain: 5, honkQ: 1.1 } as const;
/** The same in decibels at one frequency. */
export function speakerGain(f: number): number {
  const hp = -10 * Math.log10(1 + (SPEAKER.low / f) ** 4);
  const lp = -10 * Math.log10(1 + (f / SPEAKER.high) ** 4);
  const bend = Math.log2(f / SPEAKER.honk) * SPEAKER.honkQ * 1.6;
  return hp + lp + SPEAKER.honkGain / (1 + bend * bend);
}
