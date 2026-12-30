import type { PointerEvent } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { FAMILY, FAMILY_OF_ANGLES } from './family-scene';
import { PictureStage } from './picture-stage';
import { usePictureControl, type PictureControl } from './use-picture';

const RAD = Math.PI / 180;

/** Side view of the table: `away` from the camera, `up` from the blade. */
interface Point {
  away: number;
  up: number;
}
const onArc = (angle: number, distance: number): Point => ({
  away: Math.sin(angle * RAD) * distance,
  up: Math.cos(angle * RAD) * distance,
});
const CAMERA = onArc(FAMILY.cameraAngle, FAMILY.cameraDistance);

/** The ray that leaves the camera, meets the blade there and carries on. */
function mirrored(at: number) {
  const point: Point = { away: at * FAMILY.bladeHalf - FAMILY.bladeOffset, up: 0 };
  // The blade is ground slightly hollow, so its normal leans with the position.
  const lean = FAMILY.hollow * at * FAMILY.bladeHalf;
  const inX = point.away - CAMERA.away;
  const inY = -CAMERA.up;
  const nx = lean / Math.hypot(lean, 1);
  const ny = 1 / Math.hypot(lean, 1);
  const k = 2 * (inX * nx + inY * ny);
  const length = Math.hypot(inX, inY);
  return { point, dx: (inX - k * nx) / length, dy: (inY - k * ny) / length };
}

/** Does that ray end on the softbox? Returns how far it travels, if so. */
function meets(at: number, angle: number): number | undefined {
  const { point, dx, dy } = mirrored(at);
  const lamp = onArc(angle, FAMILY.lightDistance);
  const nx = Math.sin(angle * RAD);
  const ny = Math.cos(angle * RAD);
  const facing = dx * nx + dy * ny;
  if (facing <= 0) return undefined;
  const k = ((lamp.away - point.away) * nx + (lamp.up - point.up) * ny) / facing;
  const offset = (point.away + dx * k - lamp.away) * ny - (point.up + dy * k - lamp.up) * nx;
  return Math.abs(offset) <= FAMILY.lightHalf ? k : undefined;
}

const SPOTS = Array.from({ length: 61 }, (_, i) => i / 30 - 1);
const share = (angle: number) =>
  SPOTS.filter((at) => meets(at, angle) !== undefined).length / SPOTS.length;

const LEFT = -9.4;
const WIDTH = 18.2;
const TOP = 9.6;
const HEIGHT = 11.2;
const X = (away: number) => away - LEFT;
const Y = (up: number) => TOP - up;

function Diagram({ control }: { control: PictureControl }) {
  const angle = control.value;
  const lamp = onArc(angle, FAMILY.lightDistance);
  const near = mirrored(-1);
  const far = mirrored(1);
  const reach = 9;
  const corner = ({ point, dx, dy }: ReturnType<typeof mirrored>, k: number) =>
    `${X(point.away + dx * k)} ${Y(point.up + dy * k)}`;
  const point = (event: PointerEvent<SVGSVGElement>) => {
    const matrix = event.currentTarget.getScreenCTM()?.inverse();
    if (!matrix) return;
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix);
    control.set(Math.atan2(x + LEFT, Math.max(0.2, TOP - y)) / RAD);
  };
  const lit = [-0.7, 0, 0.7].flatMap((at) => {
    const k = meets(at, angle);
    return k === undefined ? [] : [{ at, k }];
  });
  return (
    <div className="dv-pic-side">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
        style={{ cursor: 'grab', touchAction: 'none' }}
        onPointerDown={(event) => {
          if (event.button !== 0 || !event.isPrimary) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          point(event);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) point(event);
        }}
      >
        {/* The zone: everything the blade shows to this camera. */}
        <path
          d={`M${corner(near, 0)}L${corner(near, reach)}L${corner(far, reach)}L${corner(far, 0)}Z`}
          fill="var(--dv-accent)"
          fillOpacity={lit.length ? 0.3 : 0.14}
        />
        <path
          d={`M${X(CAMERA.away)} ${Y(CAMERA.up)}L${corner(near, 0)}L${corner(far, 0)}Z`}
          fill="var(--dv-ink)"
          fillOpacity=".07"
        />
        {lit.map(({ at, k }) => (
          <path
            key={at}
            d={`M${corner(mirrored(at), k)}L${corner(mirrored(at), 0)}L${X(CAMERA.away)} ${Y(CAMERA.up)}`}
            fill="none"
            stroke="var(--dv-accent)"
            strokeWidth=".09"
          />
        ))}
        <path
          d={`M${X(onArc(control.min, FAMILY.lightDistance).away)} ${Y(onArc(control.min, FAMILY.lightDistance).up)}A${FAMILY.lightDistance} ${FAMILY.lightDistance} 0 0 1 ${X(onArc(control.max, FAMILY.lightDistance).away)} ${Y(onArc(control.max, FAMILY.lightDistance).up)}`}
          fill="none"
          stroke="var(--dv-secondary)"
          strokeWidth=".07"
          strokeDasharray=".05 .32"
          strokeLinecap="round"
        />
        <line
          x1="-40"
          x2="60"
          y1={Y(-0.16)}
          y2={Y(-0.16)}
          stroke="var(--dv-rule-2)"
          strokeWidth=".09"
        />
        <line
          x1={X(near.point.away)}
          x2={X(far.point.away)}
          y1={Y(0)}
          y2={Y(0)}
          stroke="var(--dv-ink)"
          strokeWidth=".26"
          strokeLinecap="round"
        />
        <g
          transform={`translate(${X(CAMERA.away)} ${Y(CAMERA.up)}) rotate(${90 + FAMILY.cameraAngle})`}
        >
          <rect x="-1.5" y="-.62" width="1.5" height="1.24" rx=".16" fill="var(--dv-ink)" />
          <rect x="-.1" y="-.36" width=".62" height=".72" rx=".08" fill="var(--dv-ink)" />
        </g>
        <g transform={`translate(${X(lamp.away)} ${Y(lamp.up)}) rotate(${angle})`}>
          <path
            d={`M${-FAMILY.lightHalf} 0L-.5-1.15H.5L${FAMILY.lightHalf} 0Z`}
            fill="var(--dv-ink)"
          />
          <line
            x1={-FAMILY.lightHalf}
            x2={FAMILY.lightHalf}
            y1=".04"
            y2=".04"
            stroke={lit.length ? 'var(--dv-accent)' : 'var(--dv-secondary)'}
            strokeWidth=".24"
          />
          <circle cy="-.1" r=".78" fill="#fff" stroke="#0d0e10" strokeWidth=".07" />
          <path
            d="M-.22-.3-.42-.1-.22.1M.22-.3.42-.1.22.1"
            fill="none"
            stroke="#0d0e10"
            strokeWidth=".11"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </div>
  );
}

export function FamilySpecimen(props: SpecimenProps) {
  const control = usePictureControl({ min: -28, max: 66, step: 0.5, before: -20, after: 39.5 });
  return (
    <PictureStage
      {...props}
      specimenId="studio3d-family-of-angles"
      source={FAMILY_OF_ANGLES}
      control={control}
      values={[control.value]}
      handleAt={(value) => ({ x: 0.1 + 0.8 * ((value + 28) / 94), y: 0.9 })}
      bareHandle
      layout="diagram"
      display={`${Math.round(control.value)}°`}
      reading={`${Math.round(share(control.value) * 100)} %`}
      side={<Diagram control={control} />}
    />
  );
}
