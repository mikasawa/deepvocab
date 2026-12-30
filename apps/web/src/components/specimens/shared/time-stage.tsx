import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from 'react';
import type { Locale } from '@deepvocab/core/types';
import {
  readSpecimenPalette,
  type SpecimenPalette,
  type SpecimenProps,
} from '@/components/specimens/types';
import { useReduced } from './canvas-kit';
// oxlint-disable-next-line import/no-unassigned-import -- Vite injects this shared stylesheet.
import '../specimens.css';
// oxlint-disable-next-line import/no-unassigned-import -- Vite injects this shared stylesheet.
import './time-stage.css';

/** On-stage words in all eight languages. A missing language fails the type check. */
export type StageCopy<T> = Readonly<Record<Locale, T>>;

export interface TextOptions {
  align?: CanvasTextAlign;
  color?: string;
  size?: number;
  weight?: number;
}

export interface TimeFrame {
  c: CanvasRenderingContext2D;
  w: number;
  h: number;
  p: SpecimenPalette;
  dark: boolean;
  /** Seconds since the last frame; 0 on the first frame and whenever nothing runs. */
  dt: number;
  /** False when paused or when the visitor asked for reduced motion. */
  moving: boolean;
  /** Device pixels per CSS pixel. */
  dpr: number;
  text: (value: string, x: number, y: number, options?: TextOptions) => number;
}

export interface DragPoint {
  x: number;
  y: number;
  w: number;
  h: number;
  phase: 'down' | 'move' | 'up';
  touch: boolean;
}

/** A pointer the drawing answered to, and where in the window it was last. */
interface Held {
  id: number;
  x: number;
  y: number;
}
const where = (event: PointerEvent): Held => ({
  id: event.pointerId,
  x: event.clientX,
  y: event.clientY,
});

interface TimeStageProps extends SpecimenProps {
  domain: 'gamefeel' | 'motion' | 'audio';
  description: string;
  /** Stage height on phones, in CSS pixels. */
  phoneHeight: number;
  /** Return true to ask for one more frame even when nothing is moving. */
  draw: (frame: TimeFrame) => void | boolean;
  /** Return false on `down` to let the page keep the gesture. */
  drag?: (point: DragPoint) => void | boolean;
  /** CSS cursor under a resting mouse. */
  hover?: (x: number, y: number, w: number, h: number) => string;
  /** What a finger drags. The page scrolls under any finger the drawing did not take on `down`. */
  axis?: 'x' | 'both';
  /** Pressing the drawing, or Space and Enter while it has the focus. With `drag`, keys only. */
  press?: () => void;
  /** Labels over the drawing. */
  overlay?: ReactNode;
  children?: ReactNode;
}

const FONT = "Manrope, ui-sans-serif, system-ui, 'Noto Sans CJK SC', sans-serif";

export function TimeStage({
  domain,
  description,
  phoneHeight,
  theme,
  locale,
  paused,
  draw,
  drag,
  hover,
  axis = 'x',
  press,
  overlay,
  children,
}: TimeStageProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReduced();
  const [cursor, setCursor] = useState(drag ? 'grab' : press ? 'pointer' : 'default');
  const paint = useRef(draw);
  const refresh = useRef<() => void>(() => {});
  const moving = !paused && !reduced;

  useLayoutEffect(() => {
    paint.current = draw;
    refresh.current();
  }, [draw]);

  useLayoutEffect(() => {
    const canvas = ref.current;
    const c = canvas?.getContext('2d');
    if (!canvas || !c) return undefined;
    const p = readSpecimenPalette(canvas, theme, `--accent-${domain}`);
    let request = 0;
    let previous = 0;
    let visible = true;
    let dead = false;
    const running = () => moving && visible && !document.hidden;
    const render = (now: number) => {
      request = 0;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (dead || !w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pw = Math.round(w * dpr);
      const ph = Math.round(h * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      const dt = running() && previous ? Math.min(0.05, (now - previous) / 1000) : 0;
      previous = now;
      c.save();
      c.setTransform(pw / w, 0, 0, ph / h, 0, 0);
      c.fillStyle = p.bgCanvas;
      c.fillRect(0, 0, w, h);
      const again = paint.current({
        c,
        w,
        h,
        p,
        dt,
        dpr,
        moving,
        dark: theme === 'dark',
        text(value, x, y, options = {}) {
          c.font = `${options.weight ?? 500} ${options.size ?? 13}px ${FONT}`;
          const size = options.size ?? 13;
          c.letterSpacing = size > 20 ? `${-size * 0.045}px` : '0px';
          c.fillStyle = options.color ?? p.inkSecondary;
          c.textAlign = options.align ?? 'left';
          c.textBaseline = 'alphabetic';
          c.fillText(value, x, y);
          return c.measureText(value).width;
        },
      });
      c.restore();
      if (visible && !document.hidden && (moving || again === true)) {
        request = requestAnimationFrame(render);
      }
    };
    const wake = () => {
      if (!request && !dead && visible && !document.hidden) request = requestAnimationFrame(render);
    };
    refresh.current = wake;
    const resume = () => {
      previous = 0;
      if (!visible || document.hidden) {
        cancelAnimationFrame(request);
        request = 0;
        return;
      }
      wake();
    };
    render(performance.now());
    const size = new ResizeObserver(() => {
      previous = 0;
      cancelAnimationFrame(request);
      request = 0;
      render(performance.now());
    });
    size.observe(canvas);
    const seen = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      resume();
    });
    seen.observe(canvas);
    document.addEventListener('visibilitychange', resume);
    void document.fonts?.ready.then(wake);
    return () => {
      dead = true;
      refresh.current = () => {};
      cancelAnimationFrame(request);
      size.disconnect();
      seen.disconnect();
      document.removeEventListener('visibilitychange', resume);
    };
  }, [domain, moving, theme]);

  /** A finger is captured by the browser even when the drawing did not want it, so capture says nothing. */
  const held = useRef<Held>(null);
  const send = useCallback(
    (event: PointerEvent<HTMLCanvasElement>, phase: DragPoint['phase'], at: Held) => {
      const canvas = event.currentTarget;
      const box = canvas.getBoundingClientRect();
      if (!drag || !event.isPrimary || !box.width) return undefined;
      const answer = drag({
        x: at.x - box.left,
        y: at.y - box.top,
        w: canvas.clientWidth,
        h: canvas.clientHeight,
        phase,
        touch: event.pointerType !== 'mouse',
      });
      refresh.current();
      return answer;
    },
    [drag],
  );

  // A finger that pulls something up or down must not move the page as well.
  useLayoutEffect(() => {
    const canvas = ref.current;
    if (!canvas || axis === 'x') return undefined;
    const keep = (event: TouchEvent) => {
      if (held.current && event.cancelable) event.preventDefault();
    };
    canvas.addEventListener('touchmove', keep, { passive: false });
    return () => canvas.removeEventListener('touchmove', keep);
  }, [axis]);

  return (
    <div
      className="dv-specimen dv-time"
      data-domain={domain}
      data-theme={theme}
      lang={locale}
      style={{ '--phone-h': `${phoneHeight}px` } as CSSProperties}
    >
      <div className="dv-specimen-stage" style={{ height: 420 }}>
        <canvas
          ref={ref}
          role={press ? 'button' : 'img'}
          tabIndex={press ? 0 : undefined}
          aria-label={description}
          style={{ cursor, touchAction: 'pan-y' }}
          onKeyDown={(event) => {
            if (!press || event.repeat || (event.key !== ' ' && event.key !== 'Enter')) return;
            event.preventDefault();
            press();
            refresh.current();
          }}
          onPointerDown={(event) => {
            if (press && !drag && event.isPrimary && event.button === 0) {
              press();
              refresh.current();
            }
            if (!drag || !event.isPrimary || event.button > 0) return;
            const at = where(event);
            if (send(event, 'down', at) === false) return;
            held.current = at;
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            const canvas = event.currentTarget;
            if (held.current?.id === event.pointerId) {
              held.current = where(event);
              send(event, 'move', held.current);
              return;
            }
            if (!hover || event.pointerType !== 'mouse') return;
            const box = canvas.getBoundingClientRect();
            setCursor(
              hover(
                event.clientX - box.left,
                event.clientY - box.top,
                canvas.clientWidth,
                canvas.clientHeight,
              ),
            );
          }}
          onPointerUp={(event) => {
            if (held.current?.id !== event.pointerId) return;
            held.current = null;
            send(event, 'up', where(event));
          }}
          onPointerCancel={(event) => {
            // A cancelled pointer has no place of its own: the gesture ends where it was last seen.
            const last = held.current;
            if (last?.id !== event.pointerId) return;
            held.current = null;
            send(event, 'up', last);
          }}
        />
        {overlay}
      </div>
      {children && <div className="dv-specimen-controls">{children}</div>}
    </div>
  );
}

interface RangeProps {
  title: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step?: number;
  main?: boolean;
  set: (value: number) => void;
}

/** A labelled slider. `main` marks the one the lab is about. */
export function Range({ title, value, display, min, max, step = 1, main, set }: RangeProps) {
  return (
    <label className="dv-control" data-main={main || undefined}>
      <span className="dv-control-head">
        <span>{title}</span>
        <span className="dv-control-val">{display}</span>
      </span>
      <input
        className="dv-slider"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={title}
        aria-valuetext={display}
        onChange={(event) => set(event.currentTarget.valueAsNumber)}
      />
    </label>
  );
}
