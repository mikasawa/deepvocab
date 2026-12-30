import { useLayoutEffect, useRef, type PointerEvent, type ReactNode } from 'react';
import { clamp, useReduced, type Frame } from './shared/canvas-kit';
import { readSpecimenPalette, type SpecimenProps } from '@/components/specimens/types';

export interface CanvasStageProps extends SpecimenProps {
  domain: string;
  description: string;
  children: ReactNode;
  overlay?: ReactNode;
  height?: string;
  animate?: boolean;
  draw: (frame: Frame, moving: boolean) => void | false;
  point?: (x: number, y: number, w: number, h: number) => void;
  scrub?: 'ew-resize' | 'grab';
}

export function CanvasStage({
  theme,
  compact,
  paused,
  domain,
  description,
  children,
  overlay,
  height,
  animate,
  draw,
  point,
  scrub,
}: CanvasStageProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  const refresh = useRef<() => void>(() => {});
  const reduced = useReduced();
  const moving = !!animate && !paused && !reduced;
  useLayoutEffect(() => {
    drawRef.current = draw;
    refresh.current();
  }, [draw]);
  useLayoutEffect(() => {
    const canvas = ref.current;
    const c = canvas?.getContext('2d');
    if (!canvas || !c) return undefined;
    const p = readSpecimenPalette(canvas, theme, '--accent-' + domain);
    let id = 0;
    let previous = 0;
    let visible = true;
    const canLoop = () => moving && visible && !document.hidden;
    const paint = (time: number) => {
      id = 0;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.round(w * dpr);
      const heightPx = Math.round(h * dpr);
      if (canvas.width !== width || canvas.height !== heightPx) {
        canvas.width = width;
        canvas.height = heightPx;
      }
      c.save();
      c.setTransform(width / w, 0, 0, heightPx / h, 0, 0);
      c.fillStyle = p.bgCanvas;
      c.fillRect(0, 0, w, h);
      const dt = moving && previous ? clamp((time - previous) / 1000, 0, 0.08) : 0;
      previous = time;
      const next = drawRef.current({ c, w, h, p, dt }, moving);
      c.restore();
      if (canLoop() && next !== false) id = requestAnimationFrame(paint);
    };
    const syncVisibility = () => {
      if (!canLoop()) {
        cancelAnimationFrame(id);
        id = 0;
        previous = 0;
      } else if (!id) {
        previous = 0;
        id = requestAnimationFrame(paint);
      }
    };
    const resize = () => {
      cancelAnimationFrame(id);
      id = 0;
      previous = 0;
      paint(performance.now());
    };
    refresh.current = () => {
      if (!document.hidden && !id) paint(performance.now());
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    let visObserver: IntersectionObserver | undefined;
    if (moving) {
      visObserver = new IntersectionObserver(([entry]) => {
        visible = !!entry?.isIntersecting;
        syncVisibility();
      });
      visObserver.observe(canvas);
      document.addEventListener('visibilitychange', syncVisibility);
    }
    return () => {
      refresh.current = () => {};
      cancelAnimationFrame(id);
      observer.disconnect();
      visObserver?.disconnect();
      document.removeEventListener('visibilitychange', syncVisibility);
    };
  }, [theme, domain, moving]);
  const locate = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = event.currentTarget;
    const bounds = canvas.getBoundingClientRect();
    if (bounds.width && bounds.height)
      point?.(
        clamp((event.clientX - bounds.left) / bounds.width) * canvas.clientWidth,
        clamp((event.clientY - bounds.top) / bounds.height) * canvas.clientHeight,
        canvas.clientWidth,
        canvas.clientHeight,
      );
  };
  return (
    <div className="dv-specimen" data-domain={domain} data-theme={theme}>
      <div
        className="dv-specimen-stage"
        style={{ height: height ?? (compact ? '250px' : 'clamp(270px,42vw,360px)') }}
      >
        <canvas
          ref={ref}
          data-drag={scrub === 'grab' || undefined}
          role="img"
          aria-label={description}
          style={{
            height: '100%',
            cursor: point && scrub !== 'grab' ? (scrub ?? 'crosshair') : undefined,
            touchAction: scrub ? 'none' : 'manipulation',
          }}
          onPointerDown={(event) => {
            if (!point || !event.isPrimary) return;
            if (scrub) event.currentTarget.setPointerCapture(event.pointerId);
            locate(event);
          }}
          onPointerMove={(event) => {
            if (scrub && event.currentTarget.hasPointerCapture(event.pointerId)) locate(event);
          }}
        />
        {overlay}
      </div>
      <div className="dv-specimen-controls">{children}</div>
    </div>
  );
}
