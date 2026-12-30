/**
 * The simulations behind the motion rounds. Each returns one seamless loop,
 * sampled at a fixed rate, so both sides of a round stay on the same clock and
 * a still picture can be drawn from the very same numbers.
 */
export const RATE = 120;

export interface Track {
  /** Loop length in seconds. */
  seconds: number;
  samples: Float32Array;
}

/** Linear interpolation into a loop at any time. */
export function sampleTrack({ seconds, samples }: Track, time: number): number {
  const position = ((((time % seconds) + seconds) % seconds) / seconds) * samples.length;
  const i = Math.floor(position);
  const a = samples[i % samples.length] ?? 0;
  const b = samples[(i + 1) % samples.length] ?? 0;
  return a + (b - a) * (position - i);
}

interface Cue {
  at: number;
  target: number;
}

interface SpringOptions {
  seconds: number;
  cues: readonly Cue[];
  /** Natural period in seconds. */
  period: number;
  damping: number;
  /** Share of the velocity that survives a new target. */
  keep: number;
}

/** Semi-implicit Euler on a damped spring that is handed new targets in flight. */
export function springTrack({ seconds, cues, period, damping, keep }: SpringOptions): Track {
  const substeps = 8;
  const dt = 1 / (RATE * substeps);
  const omega = (2 * Math.PI) / period;
  const count = Math.round(seconds * RATE);
  const samples = new Float32Array(count);
  const last = cues[cues.length - 1];
  let x = last?.target ?? 0;
  let v = 0;
  let target = x;
  // Three warm-up laps carry the end of the loop into its start.
  for (let i = 0; i < count * 4; i++) {
    const lap = i % count;
    const cue = cues.find((c) => Math.round(c.at * RATE) === lap);
    if (cue) {
      target = cue.target;
      v *= keep;
    }
    if (i >= count * 3) samples[lap] = x;
    for (let s = 0; s < substeps; s++) {
      v += (omega * omega * (target - x) - 2 * damping * omega * v) * dt;
      x += v * dt;
    }
  }
  return { seconds, samples };
}

/** A window edge that lingers around its limit with a trembling hand. */
export function tremblingEdge(seconds: number, phase: number): Track {
  const count = Math.round(seconds * RATE);
  const samples = new Float32Array(count);
  // Whole numbers of cycles per loop keep the seam invisible.
  for (let i = 0; i < count; i++) {
    const t = i / count;
    const wave = (cycles: number, shift: number) => Math.sin(2 * Math.PI * (cycles * t + shift));
    const drift = Math.sin(2 * Math.PI * t) ** 3;
    samples[i] =
      62 * drift + 8.6 * wave(Math.round(seconds * 1.6), phase) + 2.6 * wave(seconds * 3, 0.3);
  }
  return { seconds, samples };
}

/** A Schmitt trigger: on above +zone/2, off below -zone/2, unchanged in between. */
export function schmitt(input: Track, zone: number): Track {
  const samples = new Float32Array(input.samples.length);
  let on = false;
  for (let lap = 0; lap < 2; lap++) {
    input.samples.forEach((x, i) => {
      if (x > zone / 2) on = true;
      else if (x < -zone / 2) on = false;
      samples[i] = Number(on);
    });
  }
  return { seconds: input.seconds, samples };
}

/** How often a loop switches state; a clean pass over the limit and back is 2. */
export function countSwitches({ samples }: Track): number {
  return samples.reduce(
    (n, state, i) => n + Number(state !== samples[(i + samples.length - 1) % samples.length]),
    0,
  );
}
