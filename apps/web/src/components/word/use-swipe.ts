import { useEffect, type RefObject } from 'react';

/** Places where a sideways finger already means something. */
const TAKEN = '.stage, .row, .onward, input, pre, [role="slider"]';
/** The outer edges belong to the browser's own back gesture. */
const EDGE = 24;
const FAR = 64;

/** Lets the page follow a sideways finger and steps to the next or previous word on release. */
export function useSwipe(page: RefObject<HTMLElement | null>, step: (delta: 1 | -1) => void) {
  useEffect(() => {
    const el = page.current;
    if (!el) return undefined;
    let from: { x: number; y: number } | undefined;
    let pull = 0;
    const settle = () => {
      from = undefined;
      pull = 0;
      el.style.removeProperty('--pull');
    };
    const start = (event: TouchEvent) => {
      const [touch] = event.touches;
      const target = event.target instanceof Element ? event.target : undefined;
      if (!touch || event.touches.length > 1 || target?.closest(TAKEN)) return;
      if (touch.clientX < EDGE || touch.clientX > window.innerWidth - EDGE) return;
      from = { x: touch.clientX, y: touch.clientY };
    };
    const move = (event: TouchEvent) => {
      const [touch] = event.touches;
      if (!from || !touch) return;
      const x = touch.clientX - from.x;
      const y = touch.clientY - from.y;
      if (!pull && Math.abs(y) > 10 && Math.abs(y) > Math.abs(x)) {
        settle();
        return;
      }
      if (Math.abs(x) < 10 || Math.abs(x) < 1.5 * Math.abs(y)) return;
      pull = x;
      el.style.setProperty('--pull', `${Math.round(x * 0.4)}px`);
    };
    const end = () => {
      const delta = pull < 0 ? 1 : -1;
      const far = Math.abs(pull) > FAR;
      settle();
      if (far) step(delta);
    };
    el.addEventListener('touchstart', start, { passive: true });
    el.addEventListener('touchmove', move, { passive: true });
    el.addEventListener('touchend', end);
    el.addEventListener('touchcancel', settle);
    return () => {
      el.removeEventListener('touchstart', start);
      el.removeEventListener('touchmove', move);
      el.removeEventListener('touchend', end);
      el.removeEventListener('touchcancel', settle);
    };
  }, [page, step]);
}
