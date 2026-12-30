import { NARROW } from '@/lib/narrow';
import {
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
  type PointerEvent,
} from 'react';
import {
  readSpecimenPalette,
  type SpecimenProps,
  type SpecimenPalette,
} from '@/components/specimens/types';
import { dot as drawDot, line as drawLine, useReduced } from './canvas-kit';
// oxlint-disable-next-line import/no-unassigned-import -- Vite injects this shared stylesheet.
import '../specimens.css';

// Shared drawing surface and controls for the design, motion and audio labs.
export interface StageFrame {
  ctx: CanvasRenderingContext2D;
  p: SpecimenPalette;
  w: number;
  h: number;
  dt: number;
  reduced: boolean;
  text: (
    label: string,
    x: number,
    y: number,
    align?: CanvasTextAlign,
    color?: string,
    size?: number,
    bold?: boolean,
  ) => void;
  line: (x1: number, y1: number, x2: number, y2: number, color?: string, width?: number) => void;
  dot: (x: number, y: number, r: number, color: string) => void;
}

interface StageProps extends SpecimenProps {
  domain: 'design' | 'motion' | 'audio';
  label: string;
  height: number;
  animate?: boolean;
  draw: (frame: StageFrame) => void | false;
  drag?: (x: number, y: number, width: number, phase: 'down' | 'move' | 'up') => void;
  children: ReactNode;
}

export function SpecimenStage({
  domain,
  label: description,
  theme,
  locale,
  height,
  animate,
  paused,
  draw,
  drag,
  children,
}: StageProps) {
  const reduced = useReduced();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  /** How many times larger than drawn a big window shows it. */
  const zoom = useRef(1);
  const paint = useRef(draw);
  const refresh = useRef<() => void>(() => {});
  useLayoutEffect(() => {
    paint.current = draw;
    refresh.current();
  }, [draw]);
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return undefined;
    let request = 0;
    let previous = 0;
    let w = 0;
    let visible = true;
    let p = readSpecimenPalette(canvas, theme, '--accent-' + domain);
    const canLoop = () => Boolean(animate && !paused && !reduced && visible && !document.hidden);
    const line: StageFrame['line'] = (x, y, x2, y2, color = p.gridLine, width = 1) =>
      drawLine(ctx, color, x, y, x2, y2, width);
    const dot: StageFrame['dot'] = (x, y, r, color) => drawDot(ctx, color, x, y, r);
    const text: StageFrame['text'] = (
      label,
      x,
      y,
      align = 'left',
      color = p.inkSecondary,
      size = 12,
      bold = false,
    ) => {
      ctx.font = (bold ? '600 ' : '500 ') + size + 'px Manrope, system-ui, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.textAlign = align;
      ctx.fillStyle = color;
      ctx.fillText(label, x, y);
    };
    function render(dt: number): void | false {
      if (!ctx || !canvas || !w) return undefined;
      ctx.save();
      ctx.setTransform(canvas.width / w, 0, 0, canvas.height / height, 0, 0);
      ctx.fillStyle = p.bgPlate;
      ctx.fillRect(0, 0, w, height);
      const next = paint.current({ ctx, p, w, h: height, dt, reduced, text, line, dot });
      ctx.restore();
      return next;
    }
    function tick(now: number) {
      request = 0;
      const next = render(previous ? Math.min(0.064, (now - previous) / 1000) : 0);
      previous = now;
      if (canLoop() && next !== false) request = requestAnimationFrame(tick);
    }
    function syncLoop(next?: void | false) {
      if (!canLoop() || next === false) {
        cancelAnimationFrame(request);
        request = 0;
        previous = 0;
      } else if (!request) {
        previous = 0;
        request = requestAnimationFrame(tick);
      }
    }
    function resize() {
      if (!canvas) return;
      const room = canvas.parentElement;
      // on a phone the frame takes its height from the drawing, not the other way round
      zoom.current =
        room && !matchMedia(NARROW).matches
          ? Math.min(2, Math.max(1, (room.clientHeight * 0.94) / height))
          : 1;
      canvas.style.height = `${height * zoom.current}px`;
      w = canvas.getBoundingClientRect().width / zoom.current;
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      const pw = Math.round(w * zoom.current * scale);
      const ph = Math.round(height * zoom.current * scale);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      p = readSpecimenPalette(canvas, theme, '--accent-' + domain);
      syncLoop(render(0));
    }
    refresh.current = () => syncLoop(render(0));
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    if (canvas.parentElement) observer.observe(canvas.parentElement);
    const visObserver = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      syncLoop();
    });
    visObserver.observe(canvas);
    const onVisibility = () => syncLoop();
    document.addEventListener('visibilitychange', onVisibility);
    resize();
    // A still drawing is painted once, perhaps before the typeface has arrived.
    void document.fonts.load('600 12px Manrope').then(() => refresh.current());
    return () => {
      refresh.current = () => {};
      cancelAnimationFrame(request);
      observer.disconnect();
      visObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [animate, domain, height, paused, reduced, theme]);
  function handle(event: PointerEvent<HTMLCanvasElement>, phase: 'down' | 'move' | 'up') {
    const el = event.currentTarget;
    if (!drag || !event.isPrimary) return;
    if (phase === 'down') el.setPointerCapture(event.pointerId);
    else if (!el.hasPointerCapture(event.pointerId)) return;
    const rect = el.getBoundingClientRect();
    const by = zoom.current;
    drag((event.clientX - rect.left) / by, (event.clientY - rect.top) / by, rect.width / by, phase);
    refresh.current();
  }
  return (
    <div className="dv-specimen" data-domain={domain} data-theme={theme} lang={locale}>
      <div className="dv-specimen-stage dv-drawn">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={description}
          style={{ height }}
          data-drag={drag ? true : undefined}
          onPointerDown={(e) => handle(e, 'down')}
          onPointerMove={(e) => handle(e, 'move')}
          onPointerUp={(e) => handle(e, 'up')}
          onPointerCancel={(e) => handle(e, 'up')}
        />
      </div>
      <div className="dv-specimen-controls">{children}</div>
    </div>
  );
}

interface SliderProps {
  title: string;
  value: number;
  display?: string;
  min: number;
  max: number;
  step?: number;
  disabled?: boolean;
  style?: CSSProperties;
  set: (v: number) => void;
}
export function Slider({
  title,
  value,
  display,
  min,
  max,
  step = 1,
  set,
  disabled,
  style,
}: SliderProps) {
  return (
    <label className="dv-control" style={style}>
      <span className="dv-control-head">
        <span>{title}</span>
        <span className="dv-control-val">{display ?? value}</span>
      </span>
      <input
        className="dv-slider"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-label={title}
        aria-valuetext={display}
        onChange={(e) => set(e.currentTarget.valueAsNumber)}
      />
    </label>
  );
}

export function Segments({
  items,
  value,
  set,
}: {
  items: string[];
  value: number;
  set: (index: number) => void;
}) {
  return (
    <div className="dv-seg">
      {items.map((option, i) => (
        <button
          type="button"
          className="dv-seg-btn"
          key={option}
          aria-pressed={i === value}
          onClick={() => set(i)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
