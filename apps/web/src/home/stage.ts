/**
 * Runs the renderer. While something moves, frames are drawn at whatever size
 * this machine can keep up with. When it stops, full-size frames are averaged
 * until the picture is clean, and then nothing runs at all.
 */
import {
  cameraFor,
  frameFor,
  HOME_VIEW,
  leanInto,
  limitView,
  project,
  type Frame,
  type View,
} from './scene/camera';
import { WORD_COUNT, type SnailEngine } from './scene/engine';
import type { Vec3 } from './scene/maths';
import { WORD_SLOTS } from './scene/shaders/common';
import { WINDOW } from './scene/snail';
import { HEADLIGHTS } from './scene/street';

/** Share of the full width and height that a moving frame may be drawn at. */
const LEVELS = [1, 0.8, 0.64, 0.5, 0.4] as const;
const STILL_FRAMES = 56;
/** Longest side products, in pixels, for a mouse and for a finger. */
const BUDGET = { fine: 2.2e6, coarse: 1.3e6 };
/** A picture smaller than this is not worth drawing. */
const LEAST = 2e5;
/** For the picture somebody saves: pixels, frames to average, and how long they may take. */
const CAPTURE = { fine: 3.4e6, coarse: 1.5e6, frames: 18, least: 6, time: 2500 };

const RISE = 0.85;
const FALL = 0.4;

/** Frames that are judged together. The one in the middle speaks for them, so a single hitch does not count. */
const BATCH = 8;
/** Batches that must run smoothly before the size may go up again: about three seconds. */
const PATIENCE = 20;
/** The window is dragged in steps of a few pixels; new buffers wait until it stops. */
const SETTLE = 140;

/**
 * Three words act on a small part of the picture. When a hand switches one of
 * them, the camera leans in on that part for a moment.
 */
const CLOSE_UPS: Partial<Record<(typeof WORD_SLOTS)[number], { at: Vec3; zoom: number }>> = {
  CONTACT: { at: [0.95, 0.24, 0.5], zoom: 2.3 },
  POM: { at: [1.5, 0.3, 0.7], zoom: 2.2 },
  BLOOM: { at: WINDOW.c, zoom: 1.9 },
};
/** Without the lamp in the shell its window has no glow to show. The headlights down the street are always on. */
const DAY_CLOSE_UP: { at: Vec3; zoom: number } = { at: HEADLIGHTS, zoom: 2.2 };
const CLOSE_UP_TIME = 2600;

export interface StageEvents {
  /** The first frame is on the canvas. */
  ready(): void;
  /** This machine cannot draw the scene often enough to be of any use. */
  hopeless(): void;
}

export class Stage {
  /** 1 for every word that has been said. */
  readonly goals = new Float32Array(WORD_COUNT);
  private quiet = false;
  private readonly aim: View = { ...HOME_VIEW };
  private seam = 0;
  private seamGoal = 0;
  private raf = 0;
  private nap = 0;
  private last = 0;
  private drawn = 0;
  private still = 0;
  private level = 1;
  private readonly pace: number[] = [];
  private smooth = 0;
  private patience = PATIENCE;
  private climbed = false;
  /** When the last frame was drawn, if nothing has moved since. */
  private asleep = 0;
  private settling = 0;
  /** Where the camera leans in, and where it should. */
  private closeUp: { at: Vec3; zoom: number } | undefined;
  private closeUpGoal: { at: Vec3; zoom: number } | undefined;
  private lean = 0;
  private leaning = 0;
  private wasMoving = false;
  private onScreen = true;
  private resized = true;
  /** The next frame owes nothing to the ones before it. */
  private cut = true;
  /** Something else moved that no transition knows about: the seam, put somewhere at once. */
  private stirred = false;
  /** Pixels a full frame may have. Halved when the graphics memory is too small. */
  private budget: number;
  /** A picture is being saved, and the scene holds still for it. */
  private saving = false;
  /** The buffers of a saved picture are still there, and larger than anything on the screen. */
  private heavy = false;
  private disposed = false;
  private readonly watchers: { disconnect(): void }[] = [];

  readonly engine: SnailEngine;
  private readonly canvas: HTMLCanvasElement;
  private readonly coarse: boolean;
  private readonly events: StageEvents;

  constructor(
    canvas: HTMLCanvasElement,
    engine: SnailEngine,
    coarse: boolean,
    events: StageEvents,
  ) {
    this.canvas = canvas;
    this.engine = engine;
    this.coarse = coarse;
    this.budget = coarse ? BUDGET.coarse : BUDGET.fine;
    this.events = events;
    const refit = () => {
      const target = this.targetSize();
      if (target && canvas.width === target[0] && canvas.height === target[1]) return;
      this.resized = true;
      this.wake();
    };
    let fitted = false;
    const size = new ResizeObserver(() => {
      clearTimeout(this.settling);
      if (fitted) this.settling = window.setTimeout(refit, SETTLE);
      else refit();
      fitted = true;
    });
    const sight = new IntersectionObserver(([entry]) => {
      this.onScreen = entry?.isIntersecting ?? true;
      if (this.onScreen) {
        this.wake();
      } else {
        this.wasMoving = false;
        cancelAnimationFrame(this.raf);
        this.raf = 0;
        clearTimeout(this.nap);
        this.nap = 0;
      }
    });
    size.observe(canvas);
    sight.observe(canvas);
    this.watchers.push(size, sight);
    document.addEventListener('visibilitychange', this.returned);
    // the same window on a sharper screen has the same size and more pixels
    const listening = new AbortController();
    const density = () => {
      matchMedia(`(resolution: ${devicePixelRatio}dppx)`).addEventListener(
        'change',
        () => {
          refit();
          density();
        },
        { once: true, signal: listening.signal },
      );
    };
    density();
    this.watchers.push({ disconnect: () => listening.abort() });
  }

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    clearTimeout(this.nap);
    clearTimeout(this.settling);
    clearTimeout(this.leaning);
    for (const w of this.watchers) w.disconnect();
    document.removeEventListener('visibilitychange', this.returned);
  }

  /** No transitions and no gestures, for people who asked for less motion. */
  get calm(): boolean {
    return this.quiet;
  }
  set calm(quiet: boolean) {
    this.quiet = quiet;
    this.engine.life.gestures = !quiet;
  }

  /** Something changed: draw again. */
  wake = (): void => {
    clearTimeout(this.nap);
    if (this.disposed || this.saving || this.raf || document.hidden || !this.onScreen) return;
    this.last = performance.now();
    if (this.asleep) this.engine.life.pass((this.last - this.asleep) / 1000);
    this.asleep = 0;
    this.raf = requestAnimationFrame(this.frame);
  };
  /** Time in another tab says nothing about how fast this machine is. */
  private readonly returned = (): void => {
    if (document.hidden) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
      clearTimeout(this.nap);
      this.nap = 0;
      if (!this.saving) this.engine.trim();
      return;
    }
    this.last = performance.now();
    this.wasMoving = false;
    this.asleep = 0;
    if (!this.disposed && !this.saving && this.canvas.width > 0 && this.canvas.height > 0) {
      this.engine.present(this.canvas.width, this.canvas.height, this.seam, this.frameNow);
    }
    this.wake();
  };

  /** The part of the image plane on the screen. */
  get frameNow(): Frame {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    const whole = frameFor(w / Math.max(1, h));
    if (!this.closeUp || !this.lean) return whole;
    const { at, zoom } = this.closeUp;
    return leanInto(
      whole,
      project(at, cameraFor(this.engine.view, whole, [0, 0])),
      zoom,
      this.lean,
    );
  }
  /** What a word did, from close by, if it is easy to miss. */
  show(word: number): void {
    const slot = WORD_SLOTS[word];
    const day = !this.goals[WORD_SLOTS.indexOf('LIGHT')];
    const closeUp = slot && (slot === 'BLOOM' && day ? DAY_CLOSE_UP : CLOSE_UPS[slot]);
    this.stepBack();
    if (!closeUp || this.quiet) return;
    this.closeUpGoal = closeUp;
    if (!this.lean) this.closeUp = closeUp;
    this.leaning = window.setTimeout(this.stepBack, CLOSE_UP_TIME);
    this.wake();
  }
  private readonly stepBack = (): void => {
    clearTimeout(this.leaning);
    this.leaning = 0;
    this.wake();
  };
  get view(): View {
    return { ...this.aim };
  }
  turn(az: number, el: number): void {
    Object.assign(this.aim, limitView({ az, el }));
    this.stepBack();
    this.engine.life.wake();
    this.wake();
  }
  /** Shows the words as they now are, without a transition. */
  jump(): void {
    const { engine } = this;
    engine.words.set(this.goals);
    engine.life.lamp = engine.life.lampGoal;
    engine.view = { ...this.aim };
    this.cut = true;
    this.wake();
  }
  /** Moves the line between the bare picture (left of it) and the finished one. */
  split(at: number, now = false): void {
    this.seamGoal = at;
    if ((now || this.calm) && this.seam !== at) {
      this.seam = at;
      // both sides are drawn only up to the line, so a finished picture is not finished any more
      this.stirred = true;
    }
    this.wake();
  }

  /* ───────── the clock */

  private readonly frame = (now: number): void => {
    this.raf = 0;
    const dt = Math.min(Math.max(now - this.last, 0) / 1000, 0.25);
    this.last = now;
    const moving = this.advance(dt) || this.resized || this.cut || this.stirred;
    this.stirred = false;
    if (moving && this.wasMoving) this.measure(now - this.drawn);
    // that may have been the moment this machine was given up on
    if (this.disposed) return;
    this.wasMoving = moving;
    this.drawn = now;
    if (moving) this.still = 0;
    if (moving || this.still < STILL_FRAMES) {
      this.draw(moving);
      if (this.disposed) return;
      if (!moving) this.still++;
      this.raf = requestAnimationFrame(this.frame);
    } else if (this.engine.life.awake) {
      // the picture is finished until the snail wants to blink
      this.asleep = now;
      this.nap = window.setTimeout(this.wake, this.engine.life.due * 1000);
    } else this.engine.trim();
  };

  private advance(dt: number): boolean {
    const { engine } = this;
    let moving = false;
    this.goals.forEach((goal, i) => {
      const at = engine.words[i] ?? 0;
      if (at === goal) return;
      const step = this.calm ? 1 : dt / (goal > at ? RISE : FALL);
      engine.words[i] = goal > at ? Math.min(goal, at + step) : Math.max(goal, at - step);
      moving = true;
    });
    const ease = (from: number, to: number, speed: number, done: number) => {
      if (from === to) return to;
      moving = true;
      return Math.abs(to - from) < done ? to : from + (to - from) * (1 - Math.exp(-dt * speed));
    };
    engine.view = {
      az: ease(engine.view.az, this.aim.az, 16, 1e-4),
      el: ease(engine.view.el, this.aim.el, 16, 1e-4),
    };
    this.seam = ease(this.seam, this.seamGoal, 9, 5e-4);
    this.lean = ease(this.lean, this.leaning ? 1 : 0, 4.5, 2e-3);
    const { closeUp: from, closeUpGoal: to } = this;
    if (from && to && this.leaning)
      this.closeUp = {
        at: [
          ease(from.at[0], to.at[0], 6, 1e-3),
          ease(from.at[1], to.at[1], 6, 1e-3),
          ease(from.at[2], to.at[2], 6, 1e-3),
        ],
        zoom: ease(from.zoom, to.zoom, 6, 1e-3),
      };
    return engine.life.tick(dt) || moving;
  }

  /** Too slow at this size? Draw smaller while things move, and larger again once that has gone well. */
  private measure(ms: number): void {
    const { pace, engine } = this;
    if (pace.push(ms) < BATCH) return;
    const typical = [...pace].sort((a, b) => a - b)[BATCH / 2] ?? 16;
    pace.length = 0;
    if (typical > 27) {
      this.smooth = 0;
      // the step up was too much for it: ask much less often
      if (this.climbed) this.patience *= 4;
      this.climbed = false;
      // a snail that keeps moving would never let a slow machine finish the picture
      if (typical > 90) engine.life.gestures = false;
      if (this.level >= LEVELS.length - 1) {
        if (typical > 240) this.events.hopeless();
        return;
      }
      // a phone that saves power shows 30 frames whatever their size
      const least = typical < 36 ? 2 : LEVELS.length - 1;
      this.level = Math.max(this.level, Math.min(this.level + (typical > 60 ? 2 : 1), least));
    } else if (typical < 21 && this.level > 0) {
      if (++this.smooth < this.patience) return;
      this.smooth = 0;
      this.climbed = true;
      this.level--;
      engine.life.gestures = !this.quiet;
    } else this.smooth = 0;
  }

  private targetSize(): [number, number] | undefined {
    const { canvas } = this;
    const [w, h] = [canvas.clientWidth, canvas.clientHeight];
    if (!w || !h) return undefined;
    const density = Math.min(devicePixelRatio || 1, 2);
    const scale = Math.min(density, Math.sqrt(this.budget / (w * h)));
    return [Math.round((w * scale) / 2) * 2, Math.round((h * scale) / 2) * 2];
  }

  private fit(): void {
    this.resized = false;
    const target = this.targetSize();
    if (!target) return;
    const [nextW, nextH] = target;
    if (this.canvas.width !== nextW || this.canvas.height !== nextH) {
      this.canvas.width = nextW;
      this.canvas.height = nextH;
    }
  }

  private draw(moving: boolean): void {
    if (this.resized) this.fit();
    const frame = this.frameNow;
    const { canvas, engine, seam } = this;
    if (!canvas.width || !canvas.height) return;
    const scale = moving ? (LEVELS[this.level] ?? 1) : 1;
    const drawn = engine.render({
      width: Math.round((canvas.width * scale) / 2) * 2,
      height: Math.round((canvas.height * scale) / 2) * 2,
      keep: this.cut ? 1 : moving ? 0.16 : 1 / (this.still + 6),
      moving,
      taps: moving ? 14 : 20,
      split: seam,
      frame,
    });
    if (!drawn) {
      // no memory for this size: half as many pixels, until it fits or is of no use
      this.budget = Math.min(this.budget, canvas.width * canvas.height) / 2;
      this.resized = true;
      if (this.budget < LEAST) this.events.hopeless();
      return;
    }
    engine.present(canvas.width, canvas.height, seam, frame);
    this.cut = false;
    if (this.heavy) engine.trim();
    this.heavy = false;
    this.events.ready();
  }

  /* ───────── hands */

  /** The snail looks at a point of the picture, given 0..1 from the left and from the top. */
  attend(at: readonly [number, number] | undefined): void {
    const { life } = this.engine;
    const point: Vec3 | undefined = at && this.engine.pointUnder(at[0], at[1], this.frameNow);
    life.lookAt(point);
    this.wake();
  }

  /** What lies under a point of the picture. */
  hit(x: number, y: number): 'window' | 'snail' | undefined {
    return this.engine.hit(x, y, this.frameNow);
  }

  /**
   * The picture that the words now ask for, drawn once more at a size worth keeping, even
   * when a word was only just said and is still on its way. One frame of it
   * per frame of the page, so that nothing freezes. Undefined when the scene went away meanwhile.
   */
  async capture(): Promise<HTMLCanvasElement | undefined> {
    if (this.saving || this.disposed) return undefined;
    this.saving = true;
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    // what is written under the picture has to be what is in it
    this.engine.words.set(this.goals);
    this.engine.life.lamp = this.engine.life.lampGoal;
    this.engine.view = { ...this.aim };
    try {
      return await this.photograph();
    } finally {
      this.saving = false;
      // the size on the screen has lost its buffers, and hands may have been busy
      this.stirred = true;
      this.heavy = true;
      // the time it took says nothing about how fast this machine is
      this.wasMoving = false;
      this.wake();
    }
  }
  private async photograph(): Promise<HTMLCanvasElement | undefined> {
    const { canvas, engine, seam } = this;
    const { width: w, height: h } = canvas;
    const most = this.coarse ? CAPTURE.coarse : CAPTURE.fine;
    const start = performance.now();
    // a device that has no memory for the large one still gets the one on its screen
    let grow = Math.min(2, Math.sqrt(Math.min(most, this.budget * 1.6) / (w * h)));
    let [W, H] = [w, h];
    engine.empty();
    for (let i = 1; i <= CAPTURE.frames; i++) {
      [W, H] = [Math.round((w * grow) / 2) * 2, Math.round((h * grow) / 2) * 2];
      const fits = engine.render({
        width: W,
        height: H,
        keep: 1 / i,
        moving: false,
        taps: 24,
        split: seam,
      });
      if (!fits) {
        if (grow <= 0.5) return undefined;
        grow = grow > 1 ? 1 : grow / 2;
        i = 0;
        continue;
      }
      if (i >= CAPTURE.least && performance.now() - start > CAPTURE.time) break;
      await new Promise(requestAnimationFrame);
      if (this.disposed) return undefined;
    }
    const out = document.createElement('canvas');
    out.width = W;
    out.height = H;
    // the drawing buffer is only readable in the task that filled it
    canvas.width = W;
    canvas.height = H;
    engine.present(W, H, seam);
    out.getContext('2d')?.drawImage(canvas, 0, 0, W, H);
    canvas.width = w;
    canvas.height = h;
    engine.present(w, h, seam);
    return out;
  }
}
