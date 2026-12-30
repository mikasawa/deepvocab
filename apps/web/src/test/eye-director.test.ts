import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { SceneDirector, type PictureSource } from '@/eye/scene-director';
import type { EyeRound } from '@deepvocab/core/lib/eye-test';

const round = (index: number): EyeRound => ({
  index,
  trialId: 'fresnel',
  kind: 'scene',
  answer: 'a',
  values: { a: 100, b: 20 },
  variation: [0.5, 0.5, 0.5],
});
const STAGE = { width: 40, height: 30, dark: false };

/** Pictures here only need a size and somewhere to draw. */
const canvas = () =>
  ({
    width: 40,
    height: 30,
    getContext: () => ({ drawImage() {} }),
  }) as unknown as HTMLCanvasElement;

/** A pane on screen that remembers which picture it shows. */
function screen() {
  const pane = {
    width: 0,
    height: 0,
    shows: undefined as unknown,
    getContext: () => ({
      drawImage: (picture: unknown) => {
        pane.shows = picture;
      },
    }),
  };
  return pane as typeof pane & HTMLCanvasElement;
}

let offline = false;
class FakeImage {
  src = '';
  width = 1280;
  height = 720;
  decode() {
    return offline ? Promise.reject(new Error('Network')) : Promise.resolve();
  }
}

/** A renderer whose graphics context can be taken away and given back. */
function fragileRenderer() {
  const source: PictureSource & { working: boolean; calls: number } = {
    working: true,
    calls: 0,
    onRestored: undefined,
    millisPerMegapixel: () => 1,
    render: () => {
      source.calls++;
      return Promise.resolve(source.working ? canvas() : undefined);
    },
  };
  return source;
}

beforeEach(() => {
  offline = false;
  vi.stubGlobal('window', globalThis);
  vi.stubGlobal('Image', FakeImage);
  vi.stubGlobal('document', { createElement: canvas });
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('a scene round always ends in two pictures or a way to try again', () => {
  it('renders live while the graphics work', async () => {
    const director = new SceneDirector(fragileRenderer());
    director.setStage(STAGE);
    director.show(round(1));
    await vi.waitFor(() => expect(director.status(round(1))).toBe('ready'));
    expect(director.isStored(round(1))).toBe(false);
  });

  it('takes the stored pictures when the context is lost during the first draw', async () => {
    const renderer = fragileRenderer();
    renderer.working = false;
    const director = new SceneDirector(renderer);
    const changed = vi.fn();
    director.subscribe(changed);
    director.setStage(STAGE);
    const first = round(1);
    director.show(first);
    await vi.waitFor(() => expect(director.status(first)).toBe('ready'));
    expect(changed).toHaveBeenCalled();
    expect(director.isStored(first)).toBe(true);
    expect(director.canPreview(first)).toBe(false);

    // The context returns: this round keeps its pictures, the next one is live again.
    const calls = renderer.calls;
    renderer.working = true;
    renderer.onRestored?.();
    await Promise.resolve();
    expect(renderer.calls).toBe(calls);
    const second = round(2);
    director.show(second);
    await vi.waitFor(() => expect(director.status(second)).toBe('ready'));
    expect(director.isStored(second)).toBe(false);
  });

  it('says so when the stored pictures fail too, and recovers on another try', async () => {
    offline = true;
    const director = new SceneDirector(undefined);
    const changed = vi.fn();
    director.subscribe(changed);
    director.setStage(STAGE);
    const first = round(1);
    director.show(first);
    await vi.waitFor(() => expect(director.status(first)).toBe('failed'));
    expect(changed).toHaveBeenCalled();

    offline = false;
    director.retry(first);
    expect(director.status(first)).toBe('loading');
    await vi.waitFor(() => expect(director.status(first)).toBe('ready'));
  });
});

describe('the slider and the picture agree after the answer', () => {
  const setup = async () => {
    const renderer = fragileRenderer();
    const director = new SceneDirector(renderer);
    const [better, weaker] = [screen(), screen()];
    director.attach('a', better);
    director.attach('b', weaker);
    director.setStage(STAGE);
    const first = round(1);
    director.show(first);
    await vi.waitFor(() => expect(renderer.calls).toBe(6));
    // The last pair is accepted one task after its last picture.
    await new Promise((resolve) => setTimeout(resolve));
    return { renderer, director, better, weaker, first };
  };

  it('falls back to the nearer end when a picture in between cannot be drawn', async () => {
    const { renderer, director, better, weaker, first } = await setup();
    const asked = weaker.shows;
    renderer.render = () => Promise.resolve(undefined);
    director.setPreview(first, 70);
    await vi.waitFor(() => expect(director.hasOnlyEnds(first)).toBe(true));
    expect(director.canPreview(first)).toBe(false);
    expect(weaker.shows).toBe(better.shows);
    director.setPreview(first, 30);
    expect(weaker.shows).toBe(asked);
    expect(director.isStored(first)).toBe(false);
  });

  it('keeps the healed picture when the pane changes size', async () => {
    const { director, better, weaker, first } = await setup();
    director.setPreview(first, 100);
    director.setStage({ ...STAGE, width: 60 });
    expect(weaker.shows).toBe(better.shows);
    await vi.waitFor(() => expect(director.canPreview(first)).toBe(true));
    expect(weaker.shows).toBe(better.shows);
  });

  it('takes the stored pictures when nothing can be drawn at a new size', async () => {
    const { renderer, director, first } = await setup();
    renderer.render = () => Promise.resolve(undefined);
    director.setStage({ ...STAGE, width: 60 });
    await vi.waitFor(() => expect(director.isStored(first)).toBe(true));
    expect(director.status(first)).toBe('ready');
  });
});
