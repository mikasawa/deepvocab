/** A voice, some music, and a compressor on the music that listens to the voice. */
import { loop, openSpeakers, type Sound } from './sound';
import { renderTune, TUNE_SECONDS } from './tune';

/** The two phrases are said twice in one round of the music. */
export const ROUND = TUNE_SECONDS / 2;
/** When each phrase starts and ends, in seconds. */
export const PHRASES = [
  [0.62, 2.02],
  [2.84, 4.34],
] as const;
/** Fine enough for the voice, and coarse enough to work out at once. */
const RATE = 16000;

/** Start, length, pitch and the first two vowel resonances of each syllable. */
const SYLLABLES = [
  [0.62, 0.34, 158, 450, 1150],
  [1.0, 0.26, 188, 380, 2150],
  [1.28, 0.72, 168, 330, 2050],
  [2.84, 0.24, 160, 420, 1900],
  [3.12, 0.46, 192, 720, 1300],
  [3.62, 0.7, 150, 400, 2000],
] as const;

/** A voiced excitation with a falling pitch and two moving vowel resonances. */
function speak(): Float32Array {
  const pcm = new Float32Array(Math.round(RATE * ROUND));
  for (const [start, duration, pitch, first, second] of SYLLABLES) {
    let phase = 0;
    for (let i = 0; i < RATE * duration; i++) {
      const t = i / (RATE * duration);
      const f = pitch * (1.03 - 0.12 * t + 0.044 * Math.sin(t * Math.PI));
      phase += (2 * Math.PI * f) / RATE;
      let sample = 0;
      for (let k = 1; k <= 18; k++) {
        const near = (hz: number, width: number) => Math.exp(-(((k * f - hz) / width) ** 2));
        sample +=
          (1 / k + 0.7 * near(first + 65 * t, 110) + 0.28 * near(second, 150)) *
          Math.sin(k * phase);
      }
      pcm[Math.round(start * RATE) + i] = sample * Math.min(1, t * 9) * (1 - t ** 2) ** 1.4;
    }
  }
  let peak = 0;
  for (const v of pcm) peak = Math.max(peak, Math.abs(v));
  return pcm.map((v) => (v / peak) * 0.8);
}

const RISE = 0.008;
const FALL = 0.3;
const AHEAD = 0.05;
const THRESHOLD = -26;
const RATIO = 5;

/** How far the music is turned down at each moment, 1 being not at all. */
function duck(voice: Float32Array): Float32Array {
  const share = (seconds: number) => 1 - Math.exp(-1 / (seconds * RATE));
  const [rise, fall] = [share(RISE), share(FALL)];
  const out = new Float32Array(voice.length);
  let level = 0;
  // Twice round, so the end of the loop knows what came before its start.
  for (let i = 0; i < voice.length * 2; i++) {
    const v = Math.abs(voice[i % voice.length] ?? 0);
    level += (v - level) * (v > level ? rise : fall);
    const over = Math.max(0, 20 * Math.log10(Math.max(1e-6, level)) - THRESHOLD);
    const at = (i - Math.round(AHEAD * RATE) + voice.length) % voice.length;
    out[at] = 10 ** ((-over * (1 - 1 / RATIO)) / 20);
  }
  return out;
}

const read = (samples: Float32Array, seconds: number) => {
  const at = ((seconds % ROUND) / ROUND) * samples.length;
  const i = Math.floor(at);
  const a = samples[i] ?? 0;
  return a + ((samples[(i + 1) % samples.length] ?? a) - a) * (at - i);
};

let voice: Float32Array | undefined;
let gain: Float32Array | undefined;
const track = () => {
  voice ??= speak();
  gain ??= duck(voice);
  return { voice, gain };
};

/** The music's own loudness and the compressor's gain, in `count` slices of the first `seconds`. */
export function slices(count: number, seconds: number): { loud: number; gain: number }[] {
  const rate = 6000;
  const [left, right] = renderTune(rate);
  const { gain: turned } = track();
  const size = (seconds * rate) / count;
  const loud = Array.from({ length: count }, (_, i) => {
    let sum = 0;
    for (let n = Math.floor(i * size); n < (i + 1) * size; n++)
      sum += (left[n] ?? 0) ** 2 + (right[n] ?? 0) ** 2;
    return Math.sqrt(sum / size);
  });
  const most = Math.max(...loud);
  return loud.map((v, i) => ({
    loud: v / most,
    gain: read(turned, ((i + 0.5) / count) * seconds),
  }));
}

/** How wide the mouth is open. */
export function mouth(seconds: number): number {
  const { voice: said } = track();
  let most = 0;
  for (let i = 0; i < 80; i++) most = Math.max(most, Math.abs(read(said, seconds + i / 4000)));
  return most / 0.8;
}

export interface Broadcast extends Sound {
  /** 0 leaves the music alone, 1 lets it step back. */
  duck: (on: number) => void;
}

export async function broadcast(on: number): Promise<Broadcast> {
  const { context, master, close } = await openSpeakers(0.8);
  const rate = context.sampleRate;
  const music = renderTune(rate);
  const { voice: said, gain: turned } = track();
  // Two mixes of the same take, so switching between them never loses a beat.
  const mixes = [false, true].map((ducked) => {
    const channels = music.map((side) =>
      side.map((v, i) => {
        const at = i / rate;
        return v * 0.62 * (ducked ? read(turned, at) : 1) + read(said, at) * 0.34;
      }),
    );
    const level = new GainNode(context, { gain: ducked === (on === 1) ? 1 : 0 });
    const source = loop(context, channels);
    source.connect(level).connect(master);
    return { source, level };
  });
  const begin = context.currentTime + 0.05;
  for (const { source } of mixes) source.start(begin);
  return {
    clock: () => Math.max(0, context.currentTime - begin),
    duck(next) {
      mixes.forEach(({ level }, i) =>
        level.gain.setTargetAtTime(i === next ? 1 : 0, context.currentTime, 0.05),
      );
    },
    stop: close,
  };
}
