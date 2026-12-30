import { createContext, use, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/** Places on the word page a specimen may speak from, outside its own frame. */
export const WordSlots = createContext<{
  /** The line under the prompt: one short sentence about what to drag or press. */
  caption?: HTMLElement | null;
  /** Inside "How it works": settings and measurements most people never need. */
  tuning?: HTMLElement | null;
}>({});

export function Caption({ children }: { children: ReactNode }) {
  const { caption } = use(WordSlots);
  return caption ? createPortal(children, caption) : null;
}

export function Tuning({ children }: { children: ReactNode }) {
  const { tuning } = use(WordSlots);
  return tuning ? createPortal(<div className="dv-tuning">{children}</div>, tuning) : null;
}
