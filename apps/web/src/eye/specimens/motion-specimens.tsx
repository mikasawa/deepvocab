/**
 * Motion specimens. Both sides read the same clock (`epoch`), so they start and
 * loop together. With reduced motion each one becomes a long exposure: the same
 * simulation, drawn as every position at once.
 */
import { useLayoutEffect, useMemo, useRef } from 'react';
import type { EyeSpecimenProps } from './interface-specimens';
import { sampleTrack, schmitt, springTrack, tremblingEdge, type Track } from './motion';

export interface MotionSpecimenProps extends EyeSpecimenProps {
  epoch: number;
  still: boolean;
}

const VIEW_BOX = '0 0 480 360';

/** Runs `draw` every frame with the seconds since `epoch`. */
function useFrames(active: boolean, epoch: number, draw: (time: number) => void) {
  const latest = useRef(draw);
  useLayoutEffect(() => {
    latest.current = draw;
    if (active) draw((performance.now() - epoch) / 1000);
  });
  useLayoutEffect(() => {
    if (!active) return undefined;
    let id = 0;
    const tick = () => {
      id = 0;
      if (document.hidden) return;
      latest.current((performance.now() - epoch) / 1000);
      id = requestAnimationFrame(tick);
    };
    const sync = () => {
      if (document.hidden) {
        cancelAnimationFrame(id);
        id = 0;
      } else if (!id) {
        id = requestAnimationFrame(tick);
      }
    };
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      cancelAnimationFrame(id);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [active, epoch]);
}

const SWEEP = 50;
const READINGS = [
  [24, 71, 38, 86],
  [62, 18, 80, 44],
  [35, 77, 12, 58],
] as const;
const STEP_SECONDS = 1.9;

/** A gauge needle: a spring with more or less damping. */
export function NeedleSpecimen({ value, view, epoch, still }: MotionSpecimenProps) {
  const needle = useRef<SVGGElement>(null);
  const readings = READINGS[Math.floor(view[0] * READINGS.length)] ?? READINGS[0];
  const track = useMemo(
    () =>
      springTrack({
        seconds: STEP_SECONDS * readings.length,
        cues: readings.map((target, i) => ({ at: i * STEP_SECONDS, target })),
        period: 0.58,
        damping: value,
        keep: 1,
      }),
    [value, readings],
  );
  const angle = (time: number) => (sampleTrack(track, time) / 50 - 1) * SWEEP;
  useFrames(!still, epoch, (time) => {
    needle.current?.setAttribute('transform', `rotate(${angle(time)} 240 322)`);
  });
  const ghosts = still ? Array.from({ length: 34 }, (_, i) => angle(STEP_SECONDS + i * 0.04)) : [];
  return (
    <svg className="sp" viewBox={VIEW_BOX} aria-hidden="true">
      <g className="sp-ink">
        {Array.from({ length: 51 }, (_, i) => {
          const major = i % 10 === 0;
          return (
            <rect
              key={i}
              x={240 - (major ? 2 : 1)}
              y="42"
              width={major ? 4 : 2}
              height={major ? 30 : i % 5 === 0 ? 22 : 14}
              opacity={major ? 1 : 0.5}
              transform={`rotate(${(i / 25 - 1) * SWEEP} 240 322)`}
            />
          );
        })}
        {[0, 20, 40, 60, 80, 100].map((n) => {
          const a = ((n / 50 - 1) * SWEEP * Math.PI) / 180;
          return (
            <text
              key={n}
              x={240 + 222 * Math.sin(a)}
              y={322 - 222 * Math.cos(a) + 8}
              fontSize="23"
              textAnchor="middle"
              className="sp-time"
            >
              {n}
            </text>
          );
        })}
        {ghosts.map((turn, i) => (
          <path
            // oxlint-disable-next-line react/no-array-index-key -- exposures are ordered in time.
            key={i}
            d="M236.5 322 L239 62 H241 L243.5 322 Z"
            opacity="0.16"
            transform={`rotate(${turn} 240 322)`}
          />
        ))}
        {!still && (
          <g ref={needle}>
            <path d="M235.5 322 L238.6 58 H241.4 L244.5 322 Z" />
          </g>
        )}
        <circle cx="240" cy="322" r="19" />
      </g>
      <circle cx="240" cy="322" r="5" className="sp-mat" />
    </svg>
  );
}

const PAPER_SPEED = 124;
const PAPER_TOP = 112;
const PAPER_BOTTOM = 352;

/** A chart recorder: a carriage is sent across and called back before it arrives. */
export function RecorderSpecimen({ value, view, epoch, still }: MotionSpecimenProps) {
  const carriage = useRef<SVGGElement>(null);
  const trace = useRef<SVGPathElement>(null);
  const feed = useRef<SVGPathElement>(null);
  const flip = view[0] < 0.5;
  const track: Track = useMemo(
    () =>
      springTrack({
        seconds: 4.4,
        // Called back while it is fastest, which is when a dropped speed shows most.
        cues: [
          { at: 0, target: 1 },
          { at: 0.3, target: 0 },
          { at: 2.2, target: 1 },
          { at: 2.54, target: 0 },
        ],
        period: 1.7,
        damping: 0.78,
        keep: value / 100,
      }),
    [value],
  );
  const x = (time: number) => {
    const at = 0.08 + sampleTrack(track, time) * 1.64;
    return 62 + (flip ? 1 - at : at) * 356;
  };
  const line = (time: number) => {
    let d = '';
    for (let y = PAPER_TOP; y <= PAPER_BOTTOM; y += 2) {
      d += `${d ? 'L' : 'M'}${x(time - (y - PAPER_TOP) / PAPER_SPEED).toFixed(1)} ${y}`;
    }
    return d;
  };
  const rules = (time: number) => {
    let d = '';
    const shift = (time * PAPER_SPEED) % 24;
    for (let y = PAPER_TOP + shift; y < PAPER_BOTTOM; y += 24) d += `M40 ${y.toFixed(1)}H440`;
    return d;
  };
  useFrames(!still, epoch, (time) => {
    carriage.current?.setAttribute('transform', `translate(${x(time)} 0)`);
    trace.current?.setAttribute('d', line(time));
    feed.current?.setAttribute('d', rules(time));
  });
  const shot = still ? 2.1 : 0;
  return (
    <svg className="sp" viewBox={VIEW_BOX} aria-hidden="true">
      <rect x="28" y={PAPER_TOP - 14} width="424" height="262" className="sp-mat" />
      <path ref={feed} d={rules(shot)} className="sp-line" strokeWidth="1" opacity="0.16" />
      <path
        ref={trace}
        d={line(shot)}
        className="sp-line"
        strokeWidth="4.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <rect x="28" y="54" width="424" height="6" rx="3" className="sp-ink" opacity="0.22" />
      <g ref={carriage} transform={`translate(${x(shot)} 0)`}>
        <rect x="-34" y="30" width="68" height="54" rx="12" className="sp-ink" />
        <path d="M-9 84 H9 L0 110 Z" className="sp-ink" />
        <path d="M-10 44 V70 M0 44 V70 M10 44 V70" stroke="var(--object)" strokeWidth="3" />
      </g>
    </svg>
  );
}

const EDGE = 322;
const EDGE_SECONDS = 7;

/** A window dragged around the width where its sidebar has to go. */
export function WindowSpecimen({ value, view, revealed, epoch, still }: MotionSpecimenProps) {
  const frame = useRef<SVGRectElement>(null);
  const bar = useRef<SVGRectElement>(null);
  const grip = useRef<SVGGElement>(null);
  const sidebar = useRef<SVGGElement>(null);
  const lines = useRef<SVGGElement>(null);
  const edge = useMemo(() => tremblingEdge(EDGE_SECONDS, view[0]), [view]);
  const state = useMemo(() => schmitt(edge, value), [edge, value]);
  const isOpen = (time: number) =>
    (state.samples[Math.floor(((time % EDGE_SECONDS) / EDGE_SECONDS) * state.samples.length)] ??
      0) === 1;
  const place = (time: number) => {
    const right = EDGE + sampleTrack(edge, time);
    const open = isOpen(time);
    frame.current?.setAttribute('width', String(right - 40));
    bar.current?.setAttribute('width', String(right - 40));
    grip.current?.setAttribute('transform', `translate(${right} 0)`);
    sidebar.current?.setAttribute('visibility', open ? 'visible' : 'hidden');
    const x = open ? 158 : 64;
    lines.current?.childNodes.forEach((node, i) => {
      if (!(node instanceof SVGRectElement)) return;
      node.setAttribute('x', String(x));
      node.setAttribute('width', String((right - 24 - x) * ([1, 0.92, 0.97, 0.6][i % 4] ?? 1)));
    });
  };
  useFrames(!still, epoch + (view[1] - 1) * 1000, place);
  useLayoutEffect(() => {
    if (still) place(0.4);
  });
  // The long exposure: the edge's path over one loop above the sidebar's on/off record.
  const record = still ? Array.from({ length: 140 }, (_, i) => (i / 140) * EDGE_SECONDS) : [];
  return (
    <svg className="sp" viewBox={VIEW_BOX} aria-hidden="true">
      <g transform={still ? 'translate(60 -18) scale(0.74)' : undefined}>
        <rect ref={frame} x="40" y="42" width="280" height="276" rx="14" className="sp-mat" />
        <rect ref={bar} x="40" y="42" width="280" height="34" rx="14" className="sp-ink" />
        <rect x="40" y="62" width="60" height="14" className="sp-ink" />
        <g ref={sidebar} className="sp-ink">
          <rect x="58" y="94" width="82" height="206" rx="6" opacity="0.16" />
          {[0, 1, 2, 3].map((i) => (
            <rect
              key={i}
              x="72"
              y={112 + i * 26}
              width={i % 2 ? 40 : 52}
              height="8"
              rx="4"
              opacity="0.5"
            />
          ))}
        </g>
        <g ref={lines} className="sp-ink" opacity="0.5">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <rect key={i} x="64" y={98 + i * 26} width="100" height="10" rx="5" />
          ))}
        </g>
        <g ref={grip}>
          <rect x="-7" y="146" width="14" height="68" rx="7" className="sp-ink" />
          <path
            d="M-20 170 l-10 10 l10 10 M20 170 l10 10 l-10 10"
            className="sp-line"
            strokeWidth="4"
          />
        </g>
        {revealed && !still && (
          <path
            d={`M${EDGE - value / 2} 30 V330 M${EDGE + value / 2} 30 V330`}
            className="sp-guide"
            strokeDasharray="5 5"
          />
        )}
      </g>
      {still && (
        <g className="sp-ink">
          <path
            d={record
              .map(
                (t, i) =>
                  `${i ? 'L' : 'M'}${40 + (i / 140) * 400} ${274 - sampleTrack(edge, t) * 0.4}`,
              )
              .join('')}
            className="sp-line"
            strokeWidth="2.5"
          />
          {record.map((t, i) => (
            <rect
              key={t}
              x={40 + (i / 140) * 400}
              y="314"
              shapeRendering="crispEdges"
              width={400 / 140}
              height="28"
              opacity={isOpen(t) ? 1 : 0.12}
            />
          ))}
        </g>
      )}
    </svg>
  );
}
