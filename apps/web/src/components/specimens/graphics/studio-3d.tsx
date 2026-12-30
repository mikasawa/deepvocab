import { useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { Slider } from '../shared/controls';
import { Caption, Tuning } from '../shared/slots';
import { clamp, useReduced } from '../shared/canvas-kit';
import type { SpecimenTheme } from '@/components/specimens/types';
import { assetUrl } from '@/lib/assets';
import { createStudioController, type StudioController } from './studio-3d-gl';
import type { Studio3DSceneSpec } from './studio-3d-types';

export interface Studio3DProps {
  scene: Studio3DSceneSpec;
  theme: SpecimenTheme;
  beforeLabel?: string;
  afterLabel?: string;
  sliderLabels?: Partial<Record<'a' | 'b', string>>;
  /** Localized chrome: the split handle and the line under the stage. */
  chrome?: Partial<Studio3DChrome>;
  paused?: boolean;
}

function controls(scene: Studio3DSceneSpec) {
  const value = (id: string) => scene.sliders?.find((s) => s.id === id)?.defaultValue ?? 0;
  return { split: 0.5, a: value('a'), b: value('b'), dragged: false };
}

export interface Studio3DChrome {
  before: string;
  after: string;
  reset: string;
  /** Said under the scene: what can be dragged. */
  drag: string;
  orbit: string;
  retry: string;
  /** Said under the stored pictures when WebGL is off. */
  stored: string;
}

const DEFAULT_CHROME: Studio3DChrome = {
  before: 'Before',
  after: 'After',
  reset: 'Reset view',
  drag: 'Drag the line to compare. Drag the picture to look around.',
  orbit: 'Drag or use the arrow keys to look around',
  retry: 'Try 3D again',
  stored: 'This browser cannot run the live scene, so these are stored pictures of it',
};

export function Studio3D({
  scene,
  theme,
  beforeLabel = scene.beforeLabel,
  afterLabel = scene.afterLabel,
  sliderLabels,
  chrome: chromeOverride,
  paused = false,
}: Studio3DProps) {
  const chrome = { ...DEFAULT_CHROME, ...chromeOverride };
  const slotRef = useRef<HTMLDivElement>(null);
  const studio = useRef<StudioController | null>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const reduced = useReduced();
  const [state, set] = useState(() => controls(scene));
  const { split, dragged } = state;
  const [error, setError] = useState('');
  /** Off while the shader is still with the compiler; the page's poster shows through. */
  const [ready, setReady] = useState(false);
  const [retryNonce, setRetryNonce] = useState(0);

  const a11yLabel = beforeLabel + ' / ' + afterLabel + ' · ' + chrome.orbit;
  const settings = useMemo(
    () => ({ ...state, dark: theme === 'dark', reduced, paused }),
    [state, theme, reduced, paused],
  );
  const latestConfig = useRef({ a11yLabel, interactive: !error, settings });

  useLayoutEffect(() => {
    latestConfig.current = { a11yLabel, interactive: !error, settings };
    studio.current?.setAccessibility(a11yLabel, !error);
    studio.current?.update(settings);
  }, [a11yLabel, error, settings]);

  useLayoutEffect(() => {
    const slot = slotRef.current;
    if (!slot) return undefined;
    setReady(false);
    const controller = createStudioController(slot, scene, retryNonce > 0, setError, setReady);
    if (!controller) return undefined;
    studio.current = controller;
    controller.setAccessibility(latestConfig.current.a11yLabel, latestConfig.current.interactive);
    controller.update(latestConfig.current.settings);
    const zoom = (event: WheelEvent) => {
      // a plain wheel belongs to the page; pinching a trackpad arrives with ctrlKey set
      if (!(event.ctrlKey || event.metaKey) || !event.deltaY) return;
      event.preventDefault();
      const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? slot.clientHeight : 1;
      controller.zoom(event.deltaY * scale);
    };
    slot.addEventListener('wheel', zoom, { passive: false });
    return () => {
      slot.removeEventListener('wheel', zoom);
      controller.dispose();
      studio.current = null;
    };
  }, [scene, retryNonce]);

  function changeSplit(value: number, interactive = false) {
    if (interactive) studio.current?.interact();
    set((s) => ({ ...s, split: clamp(value) }));
  }

  function capture(event: PointerEvent<HTMLElement>) {
    if (event.button !== 0 || !event.isPrimary) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointer.current = { x: event.clientX, y: event.clientY };
  }

  function handleRetry() {
    setError('');
    setRetryNonce((n) => n + 1);
  }

  const percent = Math.round(split * 100);
  return (
    <div className="dv-specimen" data-domain="graphics" data-theme={theme}>
      <div className="dv-specimen-stage" style={{ userSelect: 'none' }}>
        <div
          ref={slotRef}
          className="dv-arrives"
          data-waiting={!ready || undefined}
          style={{ position: 'absolute', inset: 0 }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') studio.current?.orbit(-15, 0);
            else if (e.key === 'ArrowRight') studio.current?.orbit(15, 0);
            else if (e.key === 'ArrowUp') studio.current?.orbit(0, 15);
            else if (e.key === 'ArrowDown') studio.current?.orbit(0, -15);
            else return;
            e.preventDefault();
          }}
          onPointerDown={capture}
          onPointerMove={(e) => {
            if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
            studio.current?.orbit(e.clientX - pointer.current.x, e.clientY - pointer.current.y);
            pointer.current = { x: e.clientX, y: e.clientY };
            if (!dragged) set((s) => ({ ...s, dragged: true }));
          }}
        />
        {error && (
          <>
            <img
              src={assetUrl(`3d-fallbacks/${scene.id}-before.webp`)}
              alt={beforeLabel}
              draggable={false}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                pointerEvents: 'none',
              }}
            />
            <img
              src={assetUrl(`3d-fallbacks/${scene.id}-after.webp`)}
              alt={afterLabel}
              draggable={false}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                clipPath: `inset(0 0 0 ${split * 100}%)`,
                pointerEvents: 'none',
              }}
            />
            {split > 0.01 && split < 0.99 && (
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: `${split * 100}%`,
                  width: 1,
                  background: 'rgba(255,255,255,0.86)',
                  pointerEvents: 'none',
                }}
              />
            )}
          </>
        )}
        {split >= 0.08 && <span className="pl-tag pl-tb">{beforeLabel}</span>}
        {split <= 0.92 && <span className="pl-tag pl-ta">{afterLabel}</span>}
        <div
          role="slider"
          aria-label={chrome.before + ' / ' + chrome.after}
          tabIndex={0}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-valuetext={`${chrome.before} ${percent}% · ${chrome.after} ${100 - percent}%`}
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            width: 44,
            left: `${split * 100}%`,
            transform: 'translateX(-50%)',
            touchAction: 'none',
            cursor: 'ew-resize',
          }}
          onPointerDown={capture}
          onPointerMove={(e) => {
            if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
            const bounds = slotRef.current?.getBoundingClientRect();
            if (bounds?.width) changeSplit((e.clientX - bounds.left) / bounds.width, true);
          }}
          onKeyDown={(e) => {
            const step = e.shiftKey ? 0.1 : 0.05;
            if (e.key === 'ArrowLeft') changeSplit(split - step, true);
            else if (e.key === 'ArrowRight') changeSplit(split + step, true);
            else if (e.key === 'Home') changeSplit(0);
            else if (e.key === 'End') changeSplit(1);
            else return;
            e.preventDefault();
          }}
        >
          <span className="knob" style={{ left: '50%' }} />
        </div>
      </div>
      <Caption>
        {error ? (
          <>
            <span role="status" title={error}>
              {chrome.stored}
            </span>
            <button type="button" onClick={handleRetry}>
              {chrome.retry}
            </button>
          </>
        ) : (
          <>
            {chrome.drag}
            {dragged && (
              <button
                type="button"
                onClick={() => {
                  studio.current?.reset();
                  set((s) => ({ ...s, dragged: false }));
                }}
              >
                {chrome.reset}
              </button>
            )}
          </>
        )}
      </Caption>
      {!error && scene.sliders?.length ? (
        <Tuning>
          {scene.sliders.map((s) => (
            <Slider
              key={s.id}
              title={sliderLabels?.[s.id] ?? s.label}
              min={s.min}
              max={s.max}
              step={s.step}
              value={state[s.id]}
              display={(s.prefix ?? '') + state[s.id].toFixed(s.decimals ?? 2) + (s.unit ?? '')}
              set={(value) => {
                studio.current?.interact();
                set((old) => ({ ...old, [s.id]: value }));
              }}
            />
          ))}
        </Tuning>
      ) : null}
    </div>
  );
}
