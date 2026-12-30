import { useCallback, useEffect, useLayoutEffect, useRef, type PointerEvent } from 'react';
import { useReduced } from '../shared/canvas-kit';

/**
 * Runs `step` every frame until it returns false. `wake()` starts it again after
 * an input. With reduced motion the step is called once with `jump = true` and
 * must go straight to the resting state.
 */
export function useTicker(step: (dt: number, jump: boolean) => boolean, paused?: boolean) {
  const reduced = useReduced();
  const latest = useRef(step);
  const start = useRef<() => void>(() => {});
  useLayoutEffect(() => {
    latest.current = step;
  });
  useLayoutEffect(() => {
    let id = 0;
    let previous = 0;
    let active = false;
    const tick = (now: number) => {
      id = 0;
      if (document.hidden || paused) {
        previous = 0;
        return;
      }
      const dt = previous ? Math.min(0.05, (now - previous) / 1000) : 1 / 60;
      previous = now;
      if (latest.current(dt, false)) {
        active = true;
        id = requestAnimationFrame(tick);
      } else {
        active = false;
        previous = 0;
      }
    };
    const syncVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(id);
        id = 0;
        previous = 0;
      } else if (active && !id && !paused && !reduced) {
        previous = 0;
        id = requestAnimationFrame(tick);
      }
    };
    start.current = () => {
      if (reduced) {
        active = false;
        latest.current(0, true);
      } else if (!paused) {
        active = true;
        if (!id && !document.hidden) id = requestAnimationFrame(tick);
      }
    };
    start.current();
    document.addEventListener('visibilitychange', syncVisibility);
    return () => {
      active = false;
      cancelAnimationFrame(id);
      document.removeEventListener('visibilitychange', syncVisibility);
      start.current = () => {};
    };
  }, [reduced, paused]);
  return useCallback(() => start.current(), []);
}

export interface DragHandlers<T extends Element> {
  onPointerDown: (event: PointerEvent<T>) => void;
  onPointerMove: (event: PointerEvent<T>) => void;
  onPointerUp: (event: PointerEvent<T>) => void;
  onPointerCancel: (event: PointerEvent<T>) => void;
}

/** Pointer-capturing drag; coordinates are CSS pixels inside the stage. */
export function dragHandlers<T extends Element>(
  onDrag: (x: number, y: number, phase: 'down' | 'move' | 'up', target: T) => void,
): DragHandlers<T> {
  const at = (event: PointerEvent<T>, phase: 'down' | 'move' | 'up') => {
    const stage = event.currentTarget.closest('.dv-specimen-stage');
    if (!stage) return;
    const r = stage.getBoundingClientRect();
    onDrag(event.clientX - r.left, event.clientY - r.top, phase, event.currentTarget);
  };
  const end = (event: PointerEvent<T>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    event.currentTarget.releasePointerCapture(event.pointerId);
    at(event, 'up');
  };
  return {
    onPointerDown: (event) => {
      if (!event.isPrimary || event.button > 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      at(event, 'down');
    },
    onPointerMove: (event) => {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) at(event, 'move');
    },
    onPointerUp: end,
    onPointerCancel: end,
  };
}

/** What a lab does by itself, once: wait so many milliseconds, then act. */
export type Demo = readonly (readonly [wait: number, act: () => void])[];

/**
 * Plays the change once when the lab opens. `stop()` hands the drawing over to the
 * visitor. With reduced motion nothing opens by itself, and `play()` goes straight to the end.
 */
export function useDemo(opening: Demo) {
  const reduced = useReduced();
  const first = useRef(opening);
  const timers = useRef<number[]>([]);
  const stop = useCallback(() => {
    for (const id of timers.current) window.clearTimeout(id);
    timers.current = [];
  }, []);
  const play = useCallback(
    (demo: Demo) => {
      stop();
      if (reduced) {
        for (const [, act] of demo) act();
        return;
      }
      let at = 0;
      timers.current = demo.map(([wait, act]) => window.setTimeout(act, (at += wait)));
    },
    [reduced, stop],
  );
  useEffect(() => {
    if (!reduced) play(first.current);
    return stop;
  }, [play, reduced, stop]);
  return { play, stop };
}
