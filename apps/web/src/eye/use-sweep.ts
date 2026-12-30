import { useEffect, useEffectEvent, useRef, useState } from 'react';

/** Milliseconds: look at the mistake, watch it heal, take it in, watch it return. */
const HOLD = 220;
const HEAL = 720;
const REST = 420;
const RETURN = 560;

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

function sweepAt(ms: number): number {
  if (ms < HOLD) return 0;
  if (ms < HOLD + HEAL) return ease((ms - HOLD) / HEAL);
  if (ms < HOLD + HEAL + REST) return 1;
  return 1 - ease(Math.min(1, (ms - HOLD - HEAL - REST) / RETURN));
}

/**
 * How far the weaker side has moved toward the better value: 0 as asked, 1 healed.
 * Runs once by itself when `play` turns on; touching the slider takes over.
 * `steps` is for slow machines and jumps between the two finished pictures.
 * A new `round` starts from 0 again.
 */
export function useSweep(play: boolean, steps: boolean, round: number) {
  const [state, setState] = useState({ round, share: 0 });
  const frame = useRef(0);
  // Read once per sweep: a speed estimate that changes midway must not restart it.
  const jumps = useEffectEvent(() => steps);

  useEffect(() => {
    if (!play) return undefined;
    const jump = jumps();
    let elapsed = 0;
    let last = 0;
    let shown = -1;
    const total = HOLD + HEAL + REST + RETURN;
    const tick = (now: number) => {
      frame.current = 0;
      if (document.hidden) return;
      if (last) elapsed += Math.min(now - last, 50);
      last = now;
      const raw = elapsed >= total ? 0 : sweepAt(elapsed);
      const next = jump ? Math.round(raw) : raw;
      if (next !== shown) {
        shown = next;
        setState({ round, share: next });
      }
      if (elapsed < total) frame.current = requestAnimationFrame(tick);
    };
    const sync = () => {
      if (document.hidden) {
        cancelAnimationFrame(frame.current);
        frame.current = 0;
        last = 0;
      } else if (!frame.current && elapsed < total) {
        last = 0;
        frame.current = requestAnimationFrame(tick);
      }
    };
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      cancelAnimationFrame(frame.current);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [play, round]);

  const drag = (share: number) => {
    cancelAnimationFrame(frame.current);
    setState({ round, share });
  };
  return [state.round === round ? state.share : 0, drag] as const;
}
