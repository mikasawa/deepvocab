import { useContext } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { SHIFT, SHIFT_LENS } from './shift-lens-scene';
import { PictureStage } from './picture-stage';
import { PictureAspect, usePictureControl } from './use-picture';

const DEG = 180 / Math.PI;

/** Pitch and lens shift that keep the roof at the same height in the frame. */
function aim(shifted: number, aspect: number) {
  const half = SHIFT.halfFrame * Math.max(1, 1.22 / aspect);
  const top = Math.atan((SHIFT.roof - SHIFT.eye) / SHIFT.distance);
  const pitch = (top - Math.atan(half * SHIFT.roofAt)) * (1 - shifted);
  return { half, top, pitch, shift: Math.tan(top - pitch) / half - SHIFT.roofAt };
}

/** Where a vertical line through (x, z) appears at height y, in frame units. */
function onFrame(x: number, y: number, depth: number, shifted: number, aspect: number) {
  const { half, pitch, shift } = aim(shifted, aspect);
  const up = y - SHIFT.eye;
  const along = depth * Math.cos(pitch) + up * Math.sin(pitch);
  const rise = up * Math.cos(pitch) - depth * Math.sin(pitch);
  return { x: x / along / half / aspect, y: rise / along / half - shift };
}

/** The house's outer corners: across the street and away from the camera. */
const CORNERS = [
  { x: -11.64, depth: 34.65 },
  { x: 11.64, depth: 32.35 },
] as const;

function lean(shifted: number, aspect: number) {
  const [{ x, depth }] = CORNERS;
  const low = onFrame(x, 1, depth, shifted, aspect);
  const high = onFrame(x, 18, depth, shifted, aspect);
  return Math.abs(Math.atan2((high.x - low.x) * aspect, high.y - low.y)) * DEG;
}

const percent = ({ x, y }: { x: number; y: number }) => [50 + x * 50, 50 - y * 50] as const;

/** The house's outer corners as they lean, next to true verticals. */
function Guides({ shifted }: { shifted: number }) {
  const aspect = useContext(PictureAspect);
  return (
    <svg
      className="dv-pic-over"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {CORNERS.map(({ x, depth }) => {
        const low = onFrame(x, 0.5, depth, shifted, aspect);
        const high = onFrame(x, 24, depth, shifted, aspect);
        const [x1, y1] = percent(low);
        const [x2, y2] = percent(high);
        return (
          <g key={x} stroke="#ff5a1f">
            <line
              x1={x1}
              y1={y1}
              x2={x1}
              y2={y2}
              stroke="#fff"
              strokeWidth="1.5"
              strokeDasharray="2 5"
              vectorEffect="non-scaling-stroke"
            />
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              strokeWidth="2.5"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        );
      })}
    </svg>
  );
}

/** The street from the side: camera, house, and the cone the lens sees. */
function SideView({ shifted }: { shifted: number }) {
  const { half, pitch, shift } = aim(shifted, 1.6);
  const eye = { x: 13, y: 58 - SHIFT.eye };
  const wall = 13 + SHIFT.distance;
  const ray = (v: number, length: number) => {
    const angle = pitch + Math.atan((v + shift) * half);
    return `${eye.x + Math.cos(angle) * length} ${eye.y - Math.sin(angle) * length}`;
  };
  const body = 'var(--dv-ink)';
  return (
    <div className="dv-pic-side">
      <svg viewBox="0 20 56 46" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <line x1="-60" x2="120" y1="58" y2="58" stroke="var(--dv-rule-2)" strokeWidth=".4" />
        <path
          d={`M${eye.x} ${eye.y}L${ray(1, 60)}L${ray(-1, 60)}Z`}
          fill="var(--dv-accent)"
          fillOpacity=".16"
        />
        <path
          d={`M${wall} 58V${58 - 18.4}h-.8v-.8h1.2L${wall + 1.8} ${58 - SHIFT.roof}H${wall + 11}V58Z`}
          fill="var(--dv-secondary)"
        />
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            x={wall + 0.7}
            y={58 - 8 - i * 3.45}
            width=".8"
            height="2"
            fill="var(--dv-plate)"
          />
        ))}
        {/* Drawn eight times too large, or it would be a dot. */}
        <g transform={`translate(${eye.x} ${eye.y}) rotate(${-pitch * DEG})`}>
          <rect x="-7.4" y="-3.1" width="5" height="6.2" rx=".6" fill={body} />
          <rect
            x="-2"
            y={-2 - shift * 2.3}
            width="3.6"
            height="4"
            rx=".4"
            fill="var(--dv-plate)"
            stroke={body}
            strokeWidth=".8"
          />
        </g>
        <path
          d={`M${eye.x - 5} ${eye.y + 3.4}L${eye.x - 7.6} 63M${eye.x - 5} ${eye.y + 3.4}L${eye.x - 2.4} 63`}
          stroke={body}
          strokeWidth=".7"
        />
      </svg>
    </div>
  );
}

export function ShiftLensSpecimen(props: SpecimenProps) {
  const control = usePictureControl({ min: 0, max: 1, step: 0.01, before: 0, after: 1 });
  const { value } = control;
  const { pitch, half, shift } = aim(value, 1.6);
  return (
    <PictureStage
      {...props}
      specimenId="studio3d-shift-lens"
      source={SHIFT_LENS}
      control={control}
      values={[value]}
      handleAt={(v) => ({ x: 0.2 + 0.6 * v, y: 0.91 })}
      layout="diagram"
      // A 24 mm lens: the frame is 24 mm high, so half of it is 12 mm.
      display={`${(pitch * DEG).toFixed(0)}° · ${(shift * half * 24).toFixed(0)} mm`}
      reading={(aspect) => `${lean(value, aspect).toFixed(1)}°`}
      overlay={<Guides shifted={value} />}
      side={<SideView shifted={value} />}
    />
  );
}
