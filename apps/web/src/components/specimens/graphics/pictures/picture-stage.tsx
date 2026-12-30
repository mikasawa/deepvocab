import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { assetUrl } from '@/lib/assets';
import { useReduced } from '../../shared/canvas-kit';
import { Slider } from '../../shared/controls';
import { Caption, Tuning } from '../../shared/slots';
import type { PictureSpecimenId } from './picture-copy';
import {
  PictureRenderer,
  type PictureSource,
  type PictureValues,
  type ProbeHandler,
} from './picture-gl';
import {
  PictureAspect,
  usePictureCopy,
  useScrub,
  type Axis,
  type PictureControl,
} from './use-picture';
// oxlint-disable-next-line import/no-unassigned-import -- Vite injects this stylesheet.
import './pictures.css';

export function Handle({ x, y, axis }: { x: number; y: number; axis: Axis }) {
  return (
    <span
      className="dv-pic-handle"
      data-axis={axis}
      aria-hidden="true"
      // Never closer to the border than its own half, wherever the scene puts it.
      style={{
        left: `clamp(28px, ${x * 100}%, calc(100% - 28px))`,
        top: `clamp(28px, ${y * 100}%, calc(100% - 28px))`,
      }}
    >
      <svg viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="2.2">
        <path d="M9 7.5 3.5 13 9 18.5M17 7.5 22.5 13 17 18.5" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export interface PictureStageProps extends SpecimenProps {
  specimenId: PictureSpecimenId;
  source: PictureSource;
  control: PictureControl;
  values: PictureValues;
  /** Where the handle sits for a value, 0…1 across and down the picture. */
  handleAt: (value: number, aspect: number) => { x: number; y: number };
  axis?: Axis;
  /** The value in words, for people who cannot see the picture. */
  display?: string;
  /** Measured number that follows the second label. */
  reading?: string | ((aspect: number) => string);
  /** Handle lives in the side panel instead of on the picture. */
  bareHandle?: boolean;
  onProbe?: ProbeHandler;
  overlay?: ReactNode;
  side?: ReactNode;
  layout?: 'single' | 'twin' | 'plot' | 'diagram';
  /** A second slider, 0…1, named by the second label. */
  second?: { value: number; set: (value: number) => void };
}

export function PictureStage({
  specimenId,
  source,
  control,
  values,
  handleAt,
  axis = 'x',
  display,
  reading,
  bareHandle,
  onProbe,
  overlay,
  side,
  layout = 'single',
  second,
  locale,
  theme,
}: PictureStageProps) {
  const copy = usePictureCopy(specimenId, locale);
  const view = useRef<HTMLDivElement>(null);
  const renderer = useRef<PictureRenderer | undefined>(undefined);
  const probe = useRef(onProbe);
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);
  const live = ready && !error;
  const [aspect, setAspect] = useState(1.6);
  const dark = theme === 'dark';
  const { value, before, after } = control;

  // Values arrive as a fresh array on every render; only their content matters.
  const key = values.join();
  const state = useMemo(() => ({ values: key.split(',').map(Number), dark }), [key, dark]);
  const latest = useRef(state);

  useLayoutEffect(() => {
    probe.current = onProbe;
  }, [onProbe]);
  useLayoutEffect(() => {
    latest.current = state;
    renderer.current?.update(state);
  }, [state]);
  useLayoutEffect(() => {
    const slot = view.current;
    if (!slot) return undefined;
    const measure = () => {
      if (slot.clientHeight) setAspect(slot.clientWidth / slot.clientHeight);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(slot);
    setError('');
    setReady(false);
    const created = new PictureRenderer(slot, source, setError, setReady, (pixels, width, height) =>
      probe.current?.(pixels, width, height),
    );
    created.update(latest.current);
    renderer.current = created;
    return () => {
      observer.disconnect();
      created.dispose();
      renderer.current = undefined;
    };
  }, [source]);

  const scrub = useScrub(control, axis, () => {
    const box = view.current?.getBoundingClientRect();
    if (!box) return 0;
    const from = handleAt(control.min, aspect);
    const to = handleAt(control.max, aspect);
    const distance = axis === 'x' ? (to.x - from.x) * box.width : (to.y - from.y) * box.height;
    return Math.abs(distance) < 60 ? Math.sign(distance || 1) * 60 : distance;
  });

  // The picture opens on what is wrong and puts it right once, so the change is seen before anything is touched.
  const reduced = useReduced();
  const shown = useRef(false);
  const touched = useRef(false);
  const settledIn = ready || error !== '';
  const { glide } = control;
  useEffect(() => {
    if (!settledIn || shown.current || reduced) return undefined;
    const timer = window.setTimeout(() => {
      shown.current = true;
      if (!touched.current) glide(after);
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [settledIn, reduced, glide, after]);

  function onKeyDown(event: KeyboardEvent) {
    const by = (control.max - control.min) / (event.shiftKey ? 10 : 40);
    const more = event.key === 'ArrowRight' || event.key === 'ArrowUp';
    if (more || event.key === 'ArrowLeft' || event.key === 'ArrowDown')
      control.set(value + (more ? by : -by));
    else if (event.key === 'Home') glide(before);
    else if (event.key === 'End') glide(after);
    else return;
    touched.current = true;
    event.preventDefault();
  }

  const near = Math.abs(value - before) < Math.abs(value - after) ? 'before' : 'after';
  const state1 = near === 'before' ? copy.before : copy.after;

  return (
    <div className="dv-specimen" data-domain="graphics" data-theme={theme}>
      <div
        className="dv-specimen-stage dv-pic-stage"
        data-layout={layout}
        // the shader is still with the compiler, and the page's poster shows through
        data-waiting={(!ready && !error) || undefined}
      >
        <div
          ref={view}
          className="dv-pic-view dv-arrives"
          data-waiting={(!ready && !error) || undefined}
          data-axis={axis}
          role="slider"
          tabIndex={0}
          aria-label={copy.slider}
          aria-valuemin={control.min}
          aria-valuemax={control.max}
          aria-valuenow={value}
          aria-valuetext={display ? `${state1}, ${display}` : state1}
          aria-orientation={axis === 'x' ? 'horizontal' : 'vertical'}
          {...scrub}
          onKeyDown={onKeyDown}
          onPointerDownCapture={() => {
            touched.current = true;
          }}
        >
          {error && (
            <img
              className="dv-pic-still"
              src={assetUrl(`3d-fallbacks/${source.id}-${near}.webp`)}
              alt=""
              title={error}
              draggable={false}
            />
          )}
          {live && <PictureAspect value={aspect}>{overlay}</PictureAspect>}
          {settledIn && (error || !bareHandle) && (
            <Handle {...handleAt(value, aspect)} axis={axis} />
          )}
        </div>
        {!error && side}
      </div>
      <Caption>
        {state1}. {error ? <span role="status">{copy.chrome.stored}.</span> : copy.chrome.handle}
      </Caption>
      {!error && (second || reading !== undefined) && (
        <Tuning>
          {second && (
            <Slider
              title={copy.second}
              min={0}
              max={1}
              step={0.01}
              value={second.value}
              display={`${Math.round(second.value * 100)} %`}
              set={second.set}
            />
          )}
          {reading !== undefined && (
            <p className="dv-reading">
              {copy.second}
              {/* nothing has been measured before the first frame */}
              <strong>{live && (typeof reading === 'function' ? reading(aspect) : reading)}</strong>
            </p>
          )}
        </Tuning>
      )}
    </div>
  );
}
