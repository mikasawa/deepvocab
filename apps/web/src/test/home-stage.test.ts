import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { Life } from '@/home/scene/life';
import type { FrameRequest, SnailEngine } from '@/home/scene/engine';
import { Stage } from '@/home/stage';

/** A screen that draws when told to, on a clock that only moves when told to. */
class Screen {
  now = 0;
  hidden = false;
  /** Milliseconds that one drawn frame takes. */
  cost = 1000 / 60;
  readonly sizes: { at: number; width: number; moving: boolean; split: number }[] = [];
  /** Pixels that fit into the graphics memory. */
  memory = Infinity;
  /** The words each drawn frame was given. */
  readonly words: number[][] = [];
  /** What the page does when it hears that this machine is too slow. */
  onHopeless: () => void = () => undefined;
  readonly life = new Life();
  hopeless = 0;
  private due: FrameRequestCallback | undefined;
  private readonly heard: (() => void)[] = [];

  install(): void {
    vi.stubGlobal('performance', { now: () => this.now });
    vi.stubGlobal('devicePixelRatio', 1);
    vi.stubGlobal('window', globalThis);
    vi.stubGlobal('matchMedia', () => ({ addEventListener: () => undefined }));
    vi.stubGlobal('requestAnimationFrame', (run: FrameRequestCallback) => {
      this.due = run;
      return 1;
    });
    vi.stubGlobal('cancelAnimationFrame', () => {
      this.due = undefined;
    });
    const page = {
      createElement: () => ({ width: 0, height: 0, getContext: () => null }),
      addEventListener: (_: string, run: () => void) => this.heard.push(run),
      removeEventListener: () => undefined,
    };
    vi.stubGlobal('document', Object.defineProperty(page, 'hidden', { get: () => this.hidden }));
    class Watcher {
      observe(): void {}
      disconnect(): void {}
    }
    vi.stubGlobal('ResizeObserver', Watcher);
    vi.stubGlobal('IntersectionObserver', Watcher);
  }
  stage(): Stage {
    const engine = {
      life: this.life,
      words: new Float32Array(12),
      view: { az: 0.13, el: 0.085 },
      render: ({ width, height, moving, split }: FrameRequest) => {
        if (width * height > this.memory) return false;
        this.words.push([...engine.words]);
        this.sizes.push({ at: this.now, width, moving, split });
        return true;
      },
      present: () => undefined,
      trim: () => undefined,
      empty: () => undefined,
    };
    const canvas = { clientWidth: 1000, clientHeight: 400, width: 0, height: 0 };
    const stage = new Stage(
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      canvas as unknown as HTMLCanvasElement,
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      engine as unknown as SnailEngine,
      false,
      {
        ready: () => undefined,
        hopeless: () => {
          this.hopeless++;
          this.onHopeless();
        },
      },
    );
    stage.calm = false;
    stage.goals.fill(1);
    stage.jump();
    return stage;
  }
  /** Lets time pass, a frame at a time. */
  run(ms: number, each: () => void = () => undefined): void {
    for (const end = this.now + ms; this.now < end;) {
      this.now += this.cost;
      vi.advanceTimersByTime(this.cost);
      each();
      const frame = this.due;
      if (!frame || this.hidden) continue;
      this.due = undefined;
      frame(this.now);
    }
  }
  away(ms: number): void {
    this.hidden = true;
    this.now += ms;
    vi.advanceTimersByTime(ms);
    this.hidden = false;
    for (const run of this.heard) run();
  }
  get width(): number {
    return this.sizes.findLast(({ moving }) => moving)?.width ?? 0;
  }
}

let screen: Screen;
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  screen = new Screen();
  screen.install();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** A visitor who keeps dragging the picture to and fro. */
const swing = (on: Screen, stage: Stage) => () => stage.turn(0.3 * Math.sin(on.now / 300), 0.1);

describe('the stage', () => {
  it('keeps its size through a hitch and through another tab', () => {
    const stage = screen.stage();
    screen.run(1000, swing(screen, stage));
    const before = screen.width;
    screen.now += 400;
    screen.run(1000, swing(screen, stage));
    for (let i = 0; i < 6; i++) {
      screen.away(10_000);
      screen.run(700, swing(screen, stage));
    }
    expect(screen.width).toBeGreaterThanOrEqual(before);
    expect(screen.hopeless).toBe(0);
    expect(screen.life.gestures).toBe(true);
  });

  it('draws smaller on a slow machine and recovers when it is fast again', () => {
    const stage = screen.stage();
    screen.run(500, swing(screen, stage));
    const before = screen.width;
    screen.cost = 50;
    screen.run(3000, swing(screen, stage));
    expect(screen.width).toBeLessThan(before);
    expect(screen.hopeless).toBe(0);
    screen.cost = 1000 / 60;
    screen.run(20_000, swing(screen, stage));
    expect(screen.width).toBeGreaterThanOrEqual(before);
  });

  it('gives up only when no size is of any use', () => {
    const stage = screen.stage();
    screen.cost = 400;
    screen.run(30_000, swing(screen, stage));
    expect(screen.hopeless).toBeGreaterThan(0);
  });

  it('lets the snail move by itself for a while, and then rests', () => {
    screen.stage();
    screen.run(40_000);
    const moves = new Set(
      screen.sizes.filter(({ moving }) => moving).map(({ at }) => Math.floor(at / 1000)),
    );
    expect(moves.size).toBeGreaterThan(10);
    screen.run(60_000);
    const drawn = screen.sizes.length;
    screen.run(60_000);
    expect(screen.sizes).toHaveLength(drawn);
  });

  it('draws the comparison again when the line is put somewhere at once', () => {
    const stage = screen.stage();
    stage.calm = true;
    screen.run(20_000);
    const settled = screen.sizes.length;
    screen.run(2000);
    expect(screen.sizes).toHaveLength(settled);
    stage.split(0.5, true);
    screen.run(2000);
    expect(screen.sizes.length).toBeGreaterThan(settled);
    expect(screen.sizes[settled]).toMatchObject({ split: 0.5, moving: true });
    // and moving it to where it already is costs nothing
    const compared = screen.sizes.length;
    stage.split(0.5, true);
    screen.run(2000);
    expect(screen.sizes).toHaveLength(compared);
  });

  it('draws nothing more once the page has given up on it', () => {
    const stage = screen.stage();
    screen.onHopeless = () => stage.dispose();
    screen.cost = 400;
    screen.run(30_000, swing(screen, stage));
    expect(screen.hopeless).toBe(1);
    const drawn = screen.sizes.length;
    screen.run(10_000, swing(screen, stage));
    expect(screen.sizes).toHaveLength(drawn);
  });

  it('draws fewer pixels when the graphics memory is too small', () => {
    screen.memory = 250_000;
    screen.stage();
    screen.run(2000);
    expect(screen.sizes.length).toBeGreaterThan(0);
    expect(screen.hopeless).toBe(0);
  });

  it('gives up when not even a small picture fits', () => {
    screen.memory = 1000;
    const stage = screen.stage();
    screen.onHopeless = () => stage.dispose();
    screen.run(2000);
    expect(screen.hopeless).toBe(1);
    expect(screen.sizes).toHaveLength(0);
  });

  it('saves what the words say, also when one was only just said', async () => {
    const stage = screen.stage();
    screen.run(3000);
    stage.goals.fill(0);
    stage.wake();
    screen.run(60);
    const before = screen.words.length;
    expect(screen.words.at(-1)?.[0]).toBeGreaterThan(0.5);
    void stage.capture();
    expect(screen.words[before]).toEqual(Array.from({ length: 12 }, () => 0));
  });

  it('saves a picture one frame at a time, and leaves the scene as it was', async () => {
    const stage = screen.stage();
    screen.run(3000);
    const before = screen.sizes.length;
    const picture = stage.capture();
    expect(await stage.capture()).toBeUndefined();
    for (let i = 0; i < 40; i++) {
      screen.run(1);
      await Promise.resolve();
      await Promise.resolve();
    }
    expect((await picture)?.width).toBeGreaterThan(1000);
    const frames = screen.sizes.slice(before).filter(({ width }) => width > 1000);
    expect(frames).toHaveLength(18);
    expect(new Set(frames.map(({ at }) => at)).size).toBeGreaterThan(16);
    screen.run(1000);
    expect(screen.sizes.at(-1)?.width).toBe(1000);
  });
});
