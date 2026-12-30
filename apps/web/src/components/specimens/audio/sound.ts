/** Starting and stopping sound, and the turn from Before to After, for the three sound labs. */
import { useEffect, useRef, useState } from 'react';
import { clamp } from '../shared/canvas-kit';
import type { TimeFrame } from '../shared/time-stage';

export interface Sound {
  /** Seconds since the music began. */
  clock: () => number;
  stop: () => void;
}

/** A sound that starts on a press and stops with the press, a drawer over the lab, or the lab itself. */
export function useSound<T extends Sound>(start: () => Promise<T>, paused = false) {
  const [sound, setSound] = useState<T | null>(null);
  const [failed, setFailed] = useState(false);
  const busy = useRef(false);
  const wanted = useRef(true);
  useEffect(() => {
    wanted.current = !paused;
    return () => {
      wanted.current = false;
    };
  }, [paused]);
  useEffect(() => () => sound?.stop(), [sound]);
  if (paused && sound) setSound(null);

  async function toggle() {
    if (sound) {
      setSound(null);
      return;
    }
    if (busy.current || paused) return;
    busy.current = true;
    try {
      const started = await start();
      if (wanted.current) {
        setSound(started);
        setFailed(false);
      } else started.stop();
    } catch {
      if (wanted.current) setFailed(true);
    }
    busy.current = false;
  }
  return { sound, failed, toggle };
}

/** Opens the speakers for a lab. `close` fades out before it lets them go. */
export async function openSpeakers(level: number) {
  const context = new AudioContext();
  await context.resume();
  const master = new GainNode(context, { gain: 0 });
  master.connect(context.destination);
  master.gain.setTargetAtTime(level, context.currentTime, 0.06);
  let closed = false;
  return {
    context,
    master,
    close: () => {
      if (closed) return;
      closed = true;
      master.gain.cancelScheduledValues(context.currentTime);
      master.gain.setTargetAtTime(0, context.currentTime, 0.03);
      window.setTimeout(() => void context.close(), 160);
    },
  };
}

/** Samples as a source that plays round and round. */
export function loop(context: AudioContext, channels: readonly Float32Array[]) {
  const buffer = context.createBuffer(
    channels.length,
    channels[0]?.length ?? 1,
    context.sampleRate,
  );
  channels.forEach((channel, i) => buffer.getChannelData(i).set(channel));
  return new AudioBufferSourceNode(context, { buffer, loop: true });
}

/** Before or After. Opens on Before and turns to After by itself after `wait` seconds. */
export function useTurn(wait: number, seconds: number) {
  const [on, setOn] = useState(0);
  const live = useRef({ wait, done: 0 });
  return {
    on,
    set: (next: number) => {
      live.current.wait = 0;
      setOn(next);
    },
    /** Call once a frame. How far the turn has come, 0 to 1. */
    step: ({ moving, dt }: TimeFrame): number => {
      const s = live.current;
      if (s.wait > 0) {
        s.wait = moving ? s.wait - dt : 0;
        if (s.wait <= 0) queueMicrotask(() => setOn(1));
      }
      s.done = moving ? clamp(s.done + (on ? dt : -dt) / seconds) : on;
      return s.done;
    },
  };
}
