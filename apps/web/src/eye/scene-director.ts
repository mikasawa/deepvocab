/**
 * Decides which pictures to render and when they reach the screen.
 *
 * Fairness lives here: a round is painted only once both of its sides exist at
 * the same quality, in one go, so load order can never give the answer away.
 */
import { weakerSide, type EyeRound, type EyeSide } from '@deepvocab/core/lib/eye-test';
import { assetUrl } from '@/lib/assets';
import type { RenderRequest } from './scene-renderer';
import { buildShot, sceneTrial } from './scene-trials';
import type { Studio3DSceneSpec } from '@/components/specimens/graphics/studio-3d-types';

type Pair = Record<EyeSide, HTMLCanvasElement>;

/** What the director needs from `SceneRenderer`. */
export interface PictureSource {
  readonly working: boolean;
  onRestored?: () => void;
  millisPerMegapixel: (sceneId: string) => number | undefined;
  /** `undefined` when the request was cancelled, the context was lost or memory ran out. */
  render: (request: RenderRequest) => Promise<HTMLCanvasElement | undefined>;
  dispose?: () => void;
}

/** `failed` means that neither the renderer nor the stored pictures delivered a pair. */
export type RoundStatus = 'loading' | 'ready' | 'failed';

interface Entry {
  round: EyeRound;
  pair?: Pair;
  /** Index into `QUALITY` of the best pair so far; -1 before the first one. */
  level: number;
  busy: boolean;
  /**
   * The atlas' own renders stand in for live ones. A round changes over only when it has no live
   * pair of the right shape and cannot get one.
   */
  stored: boolean;
  /** A picture between the two ends could not be drawn, so the slider has only the ends. */
  ends: boolean;
  failed: boolean;
}

export interface Stage {
  width: number;
  height: number;
  dark: boolean;
}

/** Draft, sharp, supersampled as far as the budget allows. */
const QUALITY = [0.34, 1, 2] as const;
/** What both sides of the supersampled pair may cost together. */
const SUPERSAMPLE_BUDGET_MS = 2600;
/** Fewer extra samples than this do not smooth an edge. */
const LEAST_SUPERSAMPLE = 1.3;
const PREVIEW_MS = 15;
const PREVIEW_MIN_WIDTH = 200;
const PREVIEW_SLOWEST_MS = 90;
const SIDES = ['a', 'b'] as const;

export class SceneDirector {
  private readonly renderer: PictureSource | undefined;
  private entries = new Map<number, Entry>();
  private screens: Partial<Pair> = {};
  private stage: Stage | undefined;
  private current: EyeRound | undefined;
  /** What the slider asks the weaker side to show, from the answer until the next round. */
  private preview: { value: number; busy: boolean; settle?: number } | undefined;

  private readonly listeners = new Set<() => void>();

  /** For `useSyncExternalStore`: fires when what the round on screen can show may have changed. */
  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  constructor(renderer: PictureSource | undefined) {
    this.renderer = renderer;
    if (!renderer) return;
    renderer.onRestored = () => {
      for (const [index, entry] of this.entries) {
        // Rounds nobody has seen yet go back to live pictures; the one on screen keeps its own.
        const unseen = index > (this.current?.index ?? 0);
        if (unseen && entry.stored) this.entries.delete(index);
        void this.improve(entry.round);
      }
    };
  }

  /** True when a scene comes from the atlas' stored renders instead of this device. */
  isStored(round: EyeRound): boolean {
    if (!sceneTrial(round)) return false;
    return !this.renderer || (this.entries.get(round.index)?.stored ?? false);
  }

  /** True when nothing but the two finished pictures can be shown, whatever the slider says. */
  hasOnlyEnds(round: EyeRound): boolean {
    return this.isStored(round) || (this.entries.get(round.index)?.ends ?? false);
  }

  /** Continuous previews need a GPU that can draw a small frame in time. */
  canPreview(round: EyeRound): boolean {
    return this.previewScale(round) !== undefined;
  }

  setStage(stage: Stage) {
    const { stage: old } = this;
    if (
      old &&
      old.width === stage.width &&
      old.height === stage.height &&
      old.dark === stage.dark
    ) {
      return;
    }
    this.stage = stage;
    // Keep the old pictures on screen until their replacements are complete.
    for (const [index, entry] of this.entries) {
      this.entries.set(index, { ...entry, level: -1, busy: false, ends: false });
    }
    if (this.current) this.show(this.current);
  }

  reset() {
    this.entries.clear();
    this.current = undefined;
    this.dropPreview();
  }

  dispose() {
    this.reset();
    this.renderer?.dispose?.();
  }

  attach(side: EyeSide, canvas: HTMLCanvasElement | null) {
    this.screens = { ...this.screens, [side]: canvas ?? undefined };
    if (canvas) this.paint();
  }

  /** Puts a round on screen and starts whatever it still needs. */
  show(round: EyeRound) {
    // The same round at a new size keeps its slider where it is.
    if (this.current !== round) this.dropPreview();
    this.current = round;
    for (const index of this.entries.keys()) {
      if (index < round.index) this.entries.delete(index);
    }
    this.paint();
    void this.improve(round);
  }

  /** Renders a later round in the background; compiling alone already saves the wait. */
  prefetch(round: EyeRound) {
    void this.improve(round);
  }

  status(round: EyeRound): RoundStatus {
    if (!sceneTrial(round)) return 'ready';
    const entry = this.entries.get(round.index);
    if (entry?.pair) return 'ready';
    return entry?.failed ? 'failed' : 'loading';
  }

  /** Another try after a failure: live if the graphics are back, stored if not. */
  retry(round: EyeRound) {
    void this.improve(round);
  }

  private notify() {
    for (const listener of this.listeners) listener();
  }

  private entry(round: EyeRound): Entry {
    let entry = this.entries.get(round.index);
    if (!entry || entry.round !== round) {
      entry = { round, level: -1, busy: false, stored: false, ends: false, failed: false };
      this.entries.set(round.index, entry);
    }
    return entry;
  }

  private async improve(round: EyeRound) {
    const trial = sceneTrial(round);
    if (!trial || !this.stage) return;
    const entry = this.entry(round);
    if (entry.busy) return;
    entry.busy = true;
    if (entry.failed) {
      entry.failed = false;
      if (this.current === round) this.notify();
    }
    if (this.renderer && !entry.stored) {
      try {
        await this.renderLevels(entry, await trial.load());
      } catch (error) {
        console.warn('Eye test:', round.trialId, error);
      }
    }
    // Nothing at this size, and nobody cancelled it: there is no WebGL, it broke, it was lost or
    // its memory ran out. A live pair from before a resize would stay stretched.
    if (this.isLive(entry) && (entry.level < 0 || entry.stored) && entry.level < QUALITY.length) {
      try {
        const pair = await this.storedPair(round);
        entry.stored = true;
        this.accept(entry, pair, QUALITY.length);
      } catch (error) {
        console.warn('Eye test:', round.trialId, error);
        entry.failed = !entry.pair;
        if (this.isLive(entry) && this.current === round) this.notify();
      }
    }
    entry.busy = false;
  }

  /** Draft, sharp, supersampled. Stops early when it is cancelled or the context is lost. */
  private async renderLevels(entry: Entry, scene: Studio3DSceneSpec) {
    for (let level = entry.level + 1; level < QUALITY.length; level++) {
      const scale = this.scaleFor(scene, level);
      if (!this.isLive(entry) || !scale) return;
      const pair = await this.renderPair(entry, scene, level, scale);
      if (!pair) return;
      this.accept(entry, pair, level);
    }
  }

  private isLive(entry: Entry): boolean {
    return this.entries.get(entry.round.index) === entry;
  }

  private scaleFor(scene: Studio3DSceneSpec, level: number): number | undefined {
    const { stage, renderer } = this;
    const scale = QUALITY[level] ?? 1;
    if (scale <= 1 || !stage || !renderer) return scale;
    const megapixels = (2 * stage.width * stage.height) / 1e6;
    const cost = megapixels * (renderer.millisPerMegapixel(scene.id) ?? Infinity);
    const affordable = Math.min(scale, Math.sqrt(SUPERSAMPLE_BUDGET_MS / cost));
    return affordable >= LEAST_SUPERSAMPLE ? affordable : undefined;
  }

  private async renderPair(entry: Entry, scene: Studio3DSceneSpec, level: number, scale: number) {
    const { stage, renderer } = this;
    if (!stage || !renderer) return undefined;
    const { round } = entry;
    const [a, b] = await Promise.all(
      SIDES.map((side) =>
        renderer.render({
          shot: buildShot(scene, round, round.values[side]),
          ...stage,
          scale,
          priority: () => {
            if (!this.isLive(entry)) return undefined;
            const ahead = round.index - (this.current?.index ?? round.index);
            return ahead * QUALITY.length + level + 1;
          },
        }),
      ),
    );
    return a && b ? { a, b } : undefined;
  }

  private accept(entry: Entry, pair: Pair, level: number) {
    if (!this.isLive(entry)) return;
    entry.pair = pair;
    entry.level = level;
    if (this.current !== entry.round) return;
    this.paint();
    this.notify();
  }

  private paint() {
    const round = this.current;
    const pair = round && this.entries.get(round.index)?.pair;
    if (!pair) return;
    for (const side of SIDES) {
      if (this.preview && side !== round.answer) this.paintPreview(round, pair, this.preview);
      else this.blit(side, pair[side]);
    }
  }

  private blit(side: EyeSide, picture: HTMLCanvasElement) {
    const screen = this.screens[side];
    const { stage } = this;
    if (!screen || !stage) return;
    if (screen.width !== stage.width || screen.height !== stage.height) {
      screen.width = stage.width;
      screen.height = stage.height;
    }
    const pen = screen.getContext('2d');
    if (!pen) return;
    pen.imageSmoothingQuality = 'high';
    pen.drawImage(picture, 0, 0, stage.width, stage.height);
  }

  // ─── After the answer: move the weaker side's real parameter ─────────────

  /** Shows the weaker side at `value`. */
  setPreview(round: EyeRound, value: number) {
    const pair = this.entries.get(round.index)?.pair;
    if (this.current !== round || !pair) return;
    window.clearTimeout(this.preview?.settle);
    this.preview = { value, busy: this.preview?.busy ?? false };
    this.paintPreview(round, pair, this.preview);
  }

  private dropPreview() {
    window.clearTimeout(this.preview?.settle);
    this.preview = undefined;
  }

  /** The finished picture that stands for `value`; `undefined` where one has to be drawn. */
  private endFor(round: EyeRound, value: number): EyeSide | undefined {
    const weaker = weakerSide(round);
    const from = round.values[weaker];
    const to = round.values[round.answer];
    if (value === from) return weaker;
    if (value === to) return round.answer;
    if (!this.hasOnlyEnds(round)) return undefined;
    return (value - from) / (to - from) < 0.5 ? weaker : round.answer;
  }

  private paintPreview(round: EyeRound, pair: Pair, preview: NonNullable<typeof this.preview>) {
    window.clearTimeout(preview.settle);
    const end = this.endFor(round, preview.value);
    if (end) {
      this.blit(weakerSide(round), pair[end]);
      return;
    }
    preview.settle = window.setTimeout(() => void this.drawPreview(round, 1), 140);
    if (!preview.busy) void this.drawPreview(round, this.previewScale(round));
  }

  private previewScale(round: EyeRound): number | undefined {
    const trial = sceneTrial(round);
    const { renderer, stage } = this;
    if (!trial || !renderer?.working || !stage || this.hasOnlyEnds(round)) return undefined;
    const cost = renderer.millisPerMegapixel(round.trialId);
    if (cost === undefined) return undefined;
    const area = (stage.width * stage.height) / 1e6;
    const smallest = Math.min(1, PREVIEW_MIN_WIDTH / stage.width);
    if (area * smallest * smallest * cost > PREVIEW_SLOWEST_MS) return undefined;
    return Math.min(1, Math.max(smallest, Math.sqrt(PREVIEW_MS / (area * cost))));
  }

  private async drawPreview(round: EyeRound, scale: number | undefined) {
    const { stage, renderer, preview } = this;
    const trial = sceneTrial(round);
    if (!trial || !stage || !renderer || !preview || scale === undefined) return;
    preview.busy = true;
    const { value } = preview;
    let picture: HTMLCanvasElement | undefined;
    try {
      const scene = await trial.load();
      picture = await renderer.render({
        shot: buildShot(scene, round, value),
        ...stage,
        scale,
        priority: () => (this.current === round ? 0 : undefined),
      });
    } catch (error) {
      console.warn('Eye test:', round.trialId, error);
    }
    const latest = this.preview;
    if (!latest || this.current !== round) return;
    latest.busy = false;
    if (this.endFor(round, latest.value)) return;
    const resized = this.stage !== stage;
    if (picture && !resized) this.blit(weakerSide(round), picture);
    else if (!resized) {
      // The slider must not name a value that is not on screen. Both ends are finished pictures.
      this.entry(round).ends = true;
      this.paint();
      this.notify();
      return;
    }
    if (resized || latest.value !== value) void this.drawPreview(round, this.previewScale(round));
  }

  // ─── No WebGL, or a lost context ──────────────────────────────────────────

  private async storedPair(round: EyeRound): Promise<Pair> {
    const load = async (side: EyeSide) => {
      const image = new Image();
      const kind = side === round.answer ? 'after' : 'before';
      image.src = assetUrl(`3d-fallbacks/${round.trialId}-${kind}.webp`);
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = this.stage?.width ?? image.width;
      canvas.height = this.stage?.height ?? image.height;
      const zoom = Math.max(canvas.width / image.width, canvas.height / image.height);
      const w = image.width * zoom;
      const h = image.height * zoom;
      const pen = canvas.getContext('2d');
      if (!pen) throw new Error('No canvas for the stored picture');
      pen.drawImage(image, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
      return canvas;
    };
    const [a, b] = await Promise.all([load('a'), load('b')]);
    return { a, b };
  }
}
