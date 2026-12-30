/** A ten-second loop for the labs: electric piano, plucked bass, vibes and brushes. */
import { stream } from '../shared/time-kit';

const BEAT = 60 / 96;
export const TUNE_SECONDS = BEAT * 16;

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

type Buffers = readonly [Float32Array, Float32Array];

/** Adds one note; everything past the end wraps to the start, so the loop is seamless. */
function add(
  out: Buffers,
  rate: number,
  start: number,
  seconds: number,
  pan: number,
  voice: (t: number) => number,
) {
  const [left, right] = out;
  const total = left.length;
  const from = Math.round(start * rate);
  const count = Math.floor(seconds * rate);
  const gl = Math.cos(((pan + 1) * Math.PI) / 4);
  const gr = Math.sin(((pan + 1) * Math.PI) / 4);
  for (let n = 0; n < count; n++) {
    const t = n / rate;
    const release = Math.min(1, (seconds - t) / 0.03);
    const v = voice(t) * release;
    const at = (from + n) % total;
    left[at] = (left[at] ?? 0) + v * gl;
    right[at] = (right[at] ?? 0) + v * gr;
  }
}

/** Two-operator electric piano: a warm body and a tine that dies quickly. */
const piano = (midi: number, level: number) => {
  const w = 2 * Math.PI * hz(midi);
  return (t: number) => {
    const attack = Math.min(1, t / 0.004);
    const body = Math.sin(w * t + 1.5 * Math.exp(-t * 3.2) * Math.sin(w * t));
    const tine = 0.3 * Math.exp(-t * 11) * Math.sin(w * 7 * t);
    return level * attack * Math.exp(-t * 1.9) * (body + tine);
  };
};

const bass = (midi: number, level: number) => {
  const w = 2 * Math.PI * hz(midi);
  return (t: number) => {
    const attack = Math.min(1, t / 0.006);
    let v = 0;
    for (let k = 1; k <= 7; k++) v += (Math.sin(w * k * t) / k) * Math.exp(-t * (1.4 + k * 1.7));
    return level * attack * v;
  };
};

const vibes = (midi: number, level: number) => {
  const w = 2 * Math.PI * hz(midi);
  return (t: number) => {
    const attack = Math.min(1, t / 0.003);
    const tremolo = 1 + 0.22 * Math.sin(2 * Math.PI * 5.2 * t);
    return (
      level *
      attack *
      tremolo *
      (Math.sin(w * t) * Math.exp(-t * 1.5) + 0.28 * Math.sin(w * 4 * t) * Math.exp(-t * 7))
    );
  };
};

/** Four bars: C major 7, A minor 7, D minor 9, G 13. */
const CHORDS: readonly { root: number; notes: readonly number[] }[] = [
  { root: 36, notes: [55, 59, 64, 67] },
  { root: 33, notes: [55, 60, 64, 67] },
  { root: 38, notes: [53, 57, 60, 64] },
  { root: 31, notes: [53, 59, 64, 69] },
];
/** Beat, pitch, length in beats. */
const MELODY: readonly (readonly [number, number, number])[] = [
  [0.67, 76, 0.6],
  [1, 79, 1.4],
  [2.67, 76, 0.4],
  [3, 74, 1],
  [4, 72, 1.6],
  [5.67, 69, 0.4],
  [6, 72, 0.7],
  [6.67, 74, 1.2],
  [8, 77, 1.3],
  [9.67, 76, 0.4],
  [10, 74, 0.7],
  [10.67, 72, 0.5],
  [11, 69, 1],
  [12, 71, 1.4],
  [13.67, 74, 0.4],
  [14, 71, 0.7],
  [14.67, 67, 1.2],
];

export function renderTune(rate: number): [Float32Array, Float32Array] {
  const length = Math.round(TUNE_SECONDS * rate);
  const out: [Float32Array, Float32Array] = [new Float32Array(length), new Float32Array(length)];
  const random = stream(9);
  CHORDS.forEach((chord, bar) => {
    const at = bar * 4;
    // Swung comping: long on one, a push before three.
    for (const [beat, long, level] of [
      [0, 1.6, 0.115],
      [1.67, 0.5, 0.07],
      [2.67, 1.2, 0.1],
    ] as const)
      chord.notes.forEach((note, i) =>
        add(
          out,
          rate,
          (at + beat) * BEAT + i * 0.007,
          long * BEAT + 0.25,
          -0.35,
          piano(note, level),
        ),
      );
    const next = CHORDS[(bar + 1) % CHORDS.length]?.root ?? chord.root;
    const walk = [chord.root, chord.root + 7, chord.root + 12, next + (next > chord.root ? -1 : 1)];
    walk.forEach((note, i) =>
      add(out, rate, (at + i) * BEAT, BEAT * 0.95, 0.05, bass(note, i ? 0.24 : 0.3)),
    );
    for (let beat = 0; beat < 4; beat++) {
      // Brushes: a swish on every beat, a tap on two and four, a skip note before the next.
      const hits = [
        [0, 0.16, beat % 2 ? 0.12 : 0.05, 16],
        [0.67, 0.09, 0.055, 34],
      ] as const;
      for (const [off, seconds, level, fall] of hits) {
        let smooth = 0;
        add(out, rate, (at + beat + off) * BEAT, seconds, 0.4, (t) => {
          const noise = random() * 2 - 1;
          smooth += 0.35 * (noise - smooth);
          return level * Math.min(1, t / 0.006) * Math.exp(-t * fall) * (noise - smooth) * 1.6;
        });
      }
    }
  });
  for (const [beat, note, long] of MELODY)
    add(out, rate, beat * BEAT, long * BEAT + 0.9, 0.3, vibes(note, 0.17));
  let peak = 0;
  for (const side of out) for (const v of side) peak = Math.max(peak, Math.abs(v));
  for (const side of out)
    for (let n = 0; n < side.length; n++) side[n] = ((side[n] ?? 0) / peak) * 0.8;
  return out;
}
