import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
} from 'react';
import { SPECIMEN_BY_ID } from '@deepvocab/core/data/specimens';
import { EN_PACK, getCachedLocalePack } from '@deepvocab/core/i18n/loader';
import type { SpecimenProps } from '@/components/specimens/types';
import { clamp, useReduced } from '../../shared/canvas-kit';
import { PICTURE_COPY, type PictureSpecimenId } from './picture-copy';

/** Width over height of the picture, for whatever is drawn on top of it. */
export const PictureAspect = createContext(1.6);

/** The one thing a picture lets you drag. */
export interface PictureControl {
  value: number;
  min: number;
  max: number;
  step: number;
  before: number;
  after: number;
  /** Sets the value at once; dragging and the slider use this. */
  set: (value: number) => void;
  /** Moves there in half a second, or at once with reduced motion. */
  glide: (value: number) => void;
}

const GLIDE_MS = 620;

export function usePictureControl(
  spec: Pick<PictureControl, 'min' | 'max' | 'step' | 'before' | 'after'>,
): PictureControl {
  const { min, max, step, before, after } = spec;
  const reduced = useReduced();
  const [value, setValue] = useState(before);
  const latest = useRef(value);
  const frame = useRef(0);
  const put = useCallback((next: number) => {
    latest.current = next;
    setValue(next);
  }, []);
  const set = useCallback(
    (next: number) => {
      cancelAnimationFrame(frame.current);
      put(clamp(next, min, max));
    },
    [min, max, put],
  );
  const glide = useCallback(
    (target: number) => {
      cancelAnimationFrame(frame.current);
      if (reduced) {
        put(target);
        return;
      }
      const from = latest.current;
      const start = performance.now();
      const move = (now: number) => {
        const t = clamp((now - start) / GLIDE_MS);
        put(t < 1 ? from + (target - from) * (1 - (1 - t) ** 3) : target);
        if (t < 1) frame.current = requestAnimationFrame(move);
      };
      frame.current = requestAnimationFrame(move);
    },
    [put, reduced],
  );
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  return useMemo(
    () => ({ value, min, max, step, before, after, set, glide }),
    [value, min, max, step, before, after, set, glide],
  );
}

export type Axis = 'x' | 'y';

/** Dragging anywhere moves the value; `travel` pixels cover the whole range. */
export function useScrub(control: PictureControl, axis: Axis, travel: () => number) {
  const start = useRef({ at: 0, value: 0 });
  const at = (event: PointerEvent) => (axis === 'x' ? event.clientX : event.clientY);
  return {
    onPointerDown: (event: PointerEvent) => {
      if (event.button !== 0 || !event.isPrimary) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      start.current = { at: at(event), value: control.value };
    },
    onPointerMove: (event: PointerEvent) => {
      if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
      const distance = travel();
      if (!distance) return;
      const moved = (at(event) - start.current.at) / distance;
      control.set(start.current.value + moved * (control.max - control.min));
    },
  };
}

export function usePictureCopy(specimenId: PictureSpecimenId, locale: SpecimenProps['locale']) {
  const pack = getCachedLocalePack(locale) ?? EN_PACK;
  const local = pack.specimens[specimenId];
  const english = PICTURE_COPY[specimenId];
  return {
    title: local?.title ?? SPECIMEN_BY_ID.get(specimenId)?.title ?? '',
    before: local?.beforeLabel ?? english.before,
    after: local?.afterLabel ?? english.after,
    slider: local?.sliderLabels?.a ?? english.slider,
    second: local?.sliderLabels?.b ?? english.second,
    chrome: pack.ui.scene,
  };
}
