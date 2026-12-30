/**
 * The same street for browsers that cannot run it: thirteen stored frames, from
 * no words to all twelve in the order of the show. `scripts/render-home-stills.mjs`
 * makes them with the live renderer.
 */
import { assetUrl } from '@/lib/assets';

export const stillUrl = (words: number): string =>
  assetUrl(`home/${String(words).padStart(2, '0')}.webp`);

export class Pictures {
  private shown: HTMLImageElement | undefined;
  private count: number | undefined;
  private wanted = -1;
  private failed = false;
  private seam = 0;
  /** As large as the stage, so the seam cuts all pictures at the same share of it, whatever their size. */
  private readonly layer = document.createElement('div');

  private readonly stage: HTMLElement;
  private readonly poster: HTMLImageElement;
  private readonly missing: (ground: boolean) => void;

  /**
   * `missing` is called when the picture asked for last did not load, and the one before it stays.
   * With `ground` it is the bare one that a comparison needs under it.
   */
  constructor(stage: HTMLElement, poster: HTMLImageElement, missing: (ground: boolean) => void) {
    this.stage = stage;
    this.poster = poster;
    this.missing = missing;
    if (!poster.getAttribute('src')) poster.src = stillUrl(0);
    this.layer.className = 'layer';
    poster.after(this.layer);
  }

  /** How many words the picture on the screen has. Undefined when there is none at all. */
  get words(): number | undefined {
    return this.count ?? (this.poster.naturalWidth ? 0 : undefined);
  }
  /** Nothing loaded, so there is nothing to look at or to save. */
  get blank(): boolean {
    return this.failed && this.words === undefined;
  }

  /** Fades to the picture with this many words. The bare one stays underneath for comparing. */
  async show(words: number): Promise<void> {
    if (words === this.wanted) return;
    this.wanted = words;
    this.failed = false;
    const next = new Image();
    next.alt = '';
    next.className = 'still';
    next.src = stillUrl(words);
    const loaded = await next.decode().then(
      () => true,
      // what is left to look at depends on the bare one, which may still be on its way
      () => this.grounded().then(() => false),
    );
    if (this.wanted !== words) return;
    if (!loaded) {
      this.failed = true;
      this.wanted = this.words ?? 0;
      this.missing(false);
      return;
    }
    const before = this.shown;
    this.shown = next;
    this.count = words;
    this.layer.append(next);
    await next
      .animate({ opacity: [0, 1] }, { duration: 380, easing: 'ease-out' })
      .finished.catch(() => undefined);
    before?.remove();
  }
  private grounded(): Promise<boolean> {
    return this.poster.decode().then(
      () => true,
      () => false,
    );
  }
  /** The next `show` loads its picture even if that is the one that just failed. */
  again(): void {
    this.wanted = -1;
    if (!this.poster.naturalWidth) this.poster.src = stillUrl(0);
  }

  /** The live scene is ready: only the poster stays, under the canvas. */
  dispose(): void {
    this.wanted = -1;
    this.layer.remove();
  }

  split(at: number): void {
    if (at && !this.seam)
      void this.grounded().then((there) => {
        if (!there && this.seam) this.missing(true);
      });
    this.seam = at;
    this.layer.style.clipPath = at ? `inset(0 0 0 ${at * 100}%)` : '';
  }

  /** The picture that was asked for last, also when it is still loading or fading in. */
  async capture(): Promise<HTMLCanvasElement | undefined> {
    const seam = this.seam;
    let top: HTMLImageElement | undefined;
    if (this.wanted >= 0) {
      top = new Image();
      top.src = stillUrl(this.wanted);
      await top.decode();
    }
    const { width: w, height: h } = this.stage.getBoundingClientRect();
    const scale = Math.min(2, 1664 / w);
    const out = document.createElement('canvas');
    out.width = Math.round(w * scale);
    out.height = Math.round(h * scale);
    const g = out.getContext('2d');
    if (!g) return undefined;
    const stage = this.stage.getBoundingClientRect();
    // all of them lie in the same place
    const box = (this.shown ?? this.poster).getBoundingClientRect();
    const paint = (image: HTMLImageElement, from: number) => {
      g.save();
      g.beginPath();
      g.rect(from * out.width, 0, out.width, out.height);
      g.clip();
      // `object-fit: cover`: without container units the box has the shape of the stage
      const { naturalWidth: iw, naturalHeight: ih } = image;
      const grow = Math.max(box.width / iw, box.height / ih);
      g.drawImage(
        image,
        (box.left - stage.left + (box.width - iw * grow) / 2) * scale,
        (box.top - stage.top + (box.height - ih * grow) / 2) * scale,
        iw * grow * scale,
        ih * grow * scale,
      );
      g.restore();
    };
    if (this.poster.naturalWidth) paint(this.poster, 0);
    if (top) paint(top, seam);
    return out;
  }
}
