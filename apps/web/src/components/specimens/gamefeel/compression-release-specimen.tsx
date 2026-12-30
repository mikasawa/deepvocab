import { useLayoutEffect, useRef, useState } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { clamp, useReduced } from '../shared/canvas-kit';
import { SplitStage } from '../shared/split-stage';
import { lerp, smooth } from '../shared/time-kit';
import type { StageCopy } from '../shared/time-stage';
import {
  adaptation,
  buildScene,
  develop,
  exposureFor,
  PASSAGE,
  renderRows,
  sampleCurve,
  WALK,
  type Scene,
} from './passage-hall';

interface Copy {
  tall: string;
  low: string;
  walk: string;
  back: string;
  say: string;
}

const COPY: StageCopy<Copy> = {
  en: {
    tall: 'High passage',
    low: 'Low passage',
    walk: 'Walk into the hall',
    back: 'Step back',
    say: 'The view while walking through a passage into a tall, bright concrete hall.',
  },
  ru: {
    tall: 'Высокий проход',
    low: 'Низкий проход',
    walk: 'Войти в зал',
    back: 'Вернуться',
    say: 'Вид идущего по проходу в высокий светлый бетонный зал.',
  },
  zh: {
    tall: '高通道',
    low: '低通道',
    walk: '走进大厅',
    back: '退回去',
    say: '沿着通道走进高大明亮的混凝土大厅时看到的画面。',
  },
  ja: {
    tall: '高い通路',
    low: '低い通路',
    walk: 'ホールに入る',
    back: '戻る',
    say: '通路を抜けて、天井の高い明るいコンクリートのホールへ入るときの眺め。',
  },
  es: {
    tall: 'Pasillo alto',
    low: 'Pasillo bajo',
    walk: 'Entrar en la sala',
    back: 'Volver atrás',
    say: 'Lo que se ve al cruzar un pasillo y entrar en una sala de hormigón alta y luminosa.',
  },
  ko: {
    tall: '높은 통로',
    low: '낮은 통로',
    walk: '홀로 들어가기',
    back: '되돌아가기',
    say: '통로를 지나 높고 밝은 콘크리트 홀로 들어갈 때 보이는 모습.',
  },
  fr: {
    tall: 'Passage haut',
    low: 'Passage bas',
    walk: 'Entrer dans la salle',
    back: 'Revenir',
    say: 'Ce qu’on voit en traversant un passage vers une grande salle de béton, haute et claire.',
  },
  de: {
    tall: 'Hoher Gang',
    low: 'Niedriger Gang',
    walk: 'In die Halle gehen',
    back: 'Zurück',
    say: 'Der Blick beim Gehen durch einen Gang in eine hohe, helle Betonhalle.',
  },
};

/** Where the walk rests: deep enough in for the ceiling to weigh, with the hall in sight. */
const STOP = PASSAGE - 3.6;
/** Metres per second. */
const PACE = 2.5;

const JITTER = [
  [0.5, 0.5],
  [0.12, 0.38],
  [0.88, 0.62],
  [0.38, 0.88],
  [0.62, 0.12],
  [0.25, 0.7],
  [0.75, 0.3],
  [0.05, 0.95],
] as const;

/** One of the two buildings, filmed: rough while walking, then finer and finer. */
class Film {
  private scene: Scene;
  private adapted: Float64Array;
  private buffer = new Float32Array(0);
  private w = 0;
  private h = 0;
  private row = 0;
  private passes = 0;
  private at = -1;

  private canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement, open: number) {
    this.canvas = canvas;
    this.scene = buildScene(open);
    this.adapted = adaptation(this.scene);
  }

  size(w: number, h: number, z: number) {
    this.w = Math.max(16, Math.round(w));
    this.h = Math.max(16, Math.round(h));
    const long = this.w * this.h * 3;
    if (this.buffer.length === long) this.buffer.fill(0);
    else this.buffer = new Float32Array(long);
    this.row = 0;
    this.passes = 0;
    this.at = z;
  }

  /** Renders some rows; the picture changes only when a whole pass is in. Returns true when done. */
  expose(rows: number, from: number, to: number): boolean {
    const { w, h, at: z } = this;
    const jitter = JITTER[this.passes];
    if (!jitter) return true;
    const end = Math.min(h, this.row + rows);
    const camera = { z, wide: w > h * 1.6 ? 1 : 0.8, up: w > h * 1.6 ? 0.13 : 0.2 };
    const cols = [Math.floor(w * from), Math.ceil(w * to)] as const;
    renderRows(this.scene, camera, w, h, this.row, end, cols, jitter, this.buffer);
    this.row = end;
    if (end < h) return false;
    this.row = 0;
    this.passes++;
    this.print();
    return this.passes >= JITTER.length;
  }

  private print() {
    const { canvas, buffer, w, h } = this;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const c = canvas.getContext('2d');
    if (!c) return;
    const image = c.createImageData(w, h);
    const k = exposureFor(sampleCurve(this.adapted, this.at)) / this.passes;
    for (let i = 0, j = 0; j < image.data.length; i += 3, j += 4) {
      image.data[j] = develop((buffer[i] ?? 0) * k);
      image.data[j + 1] = develop((buffer[i + 1] ?? 0) * k);
      image.data[j + 2] = develop((buffer[i + 2] ?? 0) * k);
      image.data[j + 3] = 255;
    }
    c.putImageData(image, 0, 0);
  }
}

interface Walk {
  from: number;
  to: number;
  /** Seconds since setting off. */
  t: number;
}

export function CompressionReleaseSpecimen(props: SpecimenProps) {
  const copy = COPY[props.locale];
  const { paused } = props;
  const still = useReduced();
  const tall = useRef<HTMLCanvasElement>(null);
  const low = useRef<HTMLCanvasElement>(null);
  const walk = useRef<Walk>({ from: WALK[0], to: STOP, t: 0 });
  const wake = useRef<() => void>(() => {});
  const [inside, setInside] = useState(false);

  useLayoutEffect(() => {
    const [a, b] = [tall.current, low.current];
    if (!a || !b || paused) return undefined;
    let request = 0;
    let previous = 0;
    let shown = '';
    let visible = true;
    let films: readonly [Film, Film] | undefined;
    /** Milliseconds one pixel takes on this machine. */
    let cost = 0.00022;
    const frame = (now: number) => {
      request = 0;
      const [w, h] = [a.clientWidth, a.clientHeight];
      if (!w || !h) return;
      films ??= [new Film(a, 1), new Film(b, 0)];
      const way = walk.current;
      const span = still ? 0 : Math.abs(way.to - way.from) / PACE;
      way.t = Math.min(span, way.t + (previous ? Math.min(0.1, (now - previous) / 1000) : 0));
      previous = now;
      const z = lerp(way.from, way.to, span ? smooth(way.t / span) : 1);
      const moving = way.t < span;
      const key = `${z}|${w}|${h}`;
      const start = performance.now();
      let done = false;
      if (moving) {
        // As many pixels as fit in a frame, and only on the side of the line where they show.
        const k = clamp(Math.sqrt(24 / (cost * w * h)), 0.36, 1);
        const line = Number.parseFloat(
          a.closest<HTMLElement>('.dv-split')?.style.getPropertyValue('--split') ?? '50',
        );
        for (const film of films) film.size(w * k, h * k, z);
        films[0].expose(Infinity, 0, line / 100);
        films[1].expose(Infinity, line / 100, 1);
        const each = (performance.now() - start) / (w * k * h * k);
        cost = lerp(cost, clamp(each, 0.00003, 0.002), 0.2);
      } else {
        const fine = Math.min(window.devicePixelRatio || 1, 1.5);
        if (key !== shown) for (const film of films) film.size(w * fine, h * fine, z);
        const rows = Math.max(2, Math.floor(7 / (cost * w * fine)));
        done = films.map((film) => film.expose(rows, 0, 1)).every(Boolean);
      }
      shown = moving ? '' : key;
      if (!done && visible && !document.hidden) request = requestAnimationFrame(frame);
    };
    const go = () => {
      previous = 0;
      if (!request && visible && !document.hidden) request = requestAnimationFrame(frame);
    };
    wake.current = go;
    const size = new ResizeObserver(go);
    size.observe(a);
    const seen = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      go();
    });
    seen.observe(a);
    document.addEventListener('visibilitychange', go);
    return () => {
      wake.current = () => {};
      cancelAnimationFrame(request);
      size.disconnect();
      seen.disconnect();
      document.removeEventListener('visibilitychange', go);
    };
  }, [paused, still]);

  return (
    <SplitStage
      {...props}
      domain="gamefeel"
      beforeLabel={copy.tall}
      afterLabel={copy.low}
      before={<canvas ref={tall} role="img" aria-label={copy.say} style={{ height: '100%' }} />}
      after={<canvas ref={low} aria-hidden="true" style={{ height: '100%' }} />}
    >
      <button
        type="button"
        className="dv-btn"
        onClick={() => {
          const { from, to, t } = walk.current;
          const span = Math.abs(to - from) / PACE;
          const now = still || !span ? to : lerp(from, to, smooth(t / span));
          walk.current = { from: now, to: inside ? STOP : WALK[1], t: 0 };
          setInside(!inside);
          wake.current();
        }}
      >
        {inside ? copy.back : copy.walk}
      </button>
    </SplitStage>
  );
}
