/** The live signal path. Nothing here runs until the visitor presses the button. */
import { loop, openSpeakers, type Sound } from './sound';
import { renderTune } from './tune';
import { impulse, makeUp, SPEAKER, type Place, type Spot } from './worldizing';

export interface Player extends Sound {
  /** Moves the listener; cross-fades between the two positions. */
  room: (place: Place, ear: Spot) => void;
  /** 0 is the studio recording, 1 is the radio in the room. */
  blend: (value: number) => void;
}

const DRIVE = 2.2;

export async function startPlayer(place: Place, ear: Spot, blend: number): Promise<Player> {
  const { context, master, close } = await openSpeakers(0.7);
  const rate = context.sampleRate;
  const source = loop(context, renderTune(rate));

  const clean = new GainNode(context, { gain: 0 });
  source.connect(clean).connect(master);

  // The speaker: one cone, no bass, no top, a honk in the middle, and a little strain.
  const mono = new GainNode(context, {
    gain: 1,
    channelCount: 1,
    channelCountMode: 'explicit',
    channelInterpretation: 'speakers',
  });
  const low = new BiquadFilterNode(context, { type: 'highpass', frequency: SPEAKER.low, Q: -3 });
  const high = new BiquadFilterNode(context, { type: 'lowpass', frequency: SPEAKER.high, Q: -3 });
  const honk = new BiquadFilterNode(context, {
    type: 'peaking',
    frequency: SPEAKER.honk,
    gain: SPEAKER.honkGain,
    Q: SPEAKER.honkQ,
  });
  const curve = new Float32Array(1025);
  for (let i = 0; i < curve.length; i++) curve[i] = Math.tanh((i / 512 - 1) * DRIVE) / 1.6;
  const cone = new WaveShaperNode(context, { curve, oversample: '2x' });
  source.connect(mono).connect(low).connect(high).connect(honk).connect(cone);
  const world = new GainNode(context, { gain: 0 });
  world.connect(master);

  const slots = [0, 1].map(() => {
    const convolver = new ConvolverNode(context, { disableNormalization: true });
    const gain = new GainNode(context, { gain: 0 });
    cone.connect(convolver).connect(gain).connect(world);
    return { convolver, gain };
  });
  let active = 0;
  let timer = 0;
  let waiting: { place: Place; ear: Spot } | undefined;
  let stopped = false;

  const load = (at: Place, point: Spot, seconds: number) => {
    const next = slots[1 - active];
    const last = slots[active];
    if (!next || !last) return;
    const ir = impulse(at, point, rate);
    const level = makeUp(ir);
    const room = context.createBuffer(2, ir[0].length, rate);
    ir.forEach((side, i) => room.copyToChannel(side as Float32Array<ArrayBuffer>, i));
    next.convolver.buffer = room;
    const now = context.currentTime;
    next.gain.gain.cancelScheduledValues(now);
    next.gain.gain.setTargetAtTime(level, now, seconds / 3);
    last.gain.gain.cancelScheduledValues(now);
    last.gain.gain.setTargetAtTime(0, now, seconds / 3);
    active = 1 - active;
  };
  const room: Player['room'] = (at, point) => {
    waiting = { place: at, ear: point };
    if (timer || stopped) return;
    // One new position at a time: let each cross-fade finish before the next begins.
    timer = window.setTimeout(() => {
      timer = 0;
      if (waiting && !stopped) load(waiting.place, waiting.ear, 0.1);
      waiting = undefined;
    }, 110);
  };
  const setBlend: Player['blend'] = (value) => {
    const now = context.currentTime;
    clean.gain.setTargetAtTime(Math.cos((value * Math.PI) / 2), now, 0.03);
    world.gain.setTargetAtTime(Math.sin((value * Math.PI) / 2), now, 0.03);
  };

  load(place, ear, 0.02);
  setBlend(blend);
  const begin = context.currentTime + 0.05;
  source.start(begin);
  return {
    room,
    blend: setBlend,
    clock: () => Math.max(0, context.currentTime - begin),
    stop() {
      stopped = true;
      window.clearTimeout(timer);
      close();
    },
  };
}
