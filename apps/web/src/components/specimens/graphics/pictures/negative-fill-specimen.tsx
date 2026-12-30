import { useState } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { channel, project, sample, type Vec3 } from './analysis';
import { NEGATIVE_FILL } from './negative-fill-scene';
import { PictureStage } from './picture-stage';
import { usePictureControl } from './use-picture';

const NEAR = 0.95;
const FAR = 3.4;
/** Two points on the plaster, one per cheek, in the scene's coordinates. */
const LIT: Vec3 = [-0.72, -0.3, 0.5];
const SHADED: Vec3 = [0.08, -0.28, 0.52];

/** The scene's own camera. */
function onPicture(point: Vec3, aspect: number) {
  const fov = 0.25 * Math.max(1, 1.36 / aspect);
  return project(point, [0.25, 0.1, 9.4], [0.22, -0.36, 0], fov, aspect);
}
const flagAt = (distance: number, aspect: number) =>
  onPicture([-0.35 + distance + 0.3, 0.3, 1.55], aspect);

export function NegativeFillSpecimen(props: SpecimenProps) {
  const control = usePictureControl({ min: NEAR, max: FAR, step: 0.05, before: FAR, after: NEAR });
  const [meter, setMeter] = useState({ aspect: 1.78, lit: 1, shaded: 1 });
  const stops = Math.log2(meter.lit / meter.shaded);
  const lit = onPicture(LIT, meter.aspect);
  const shaded = onPicture(SHADED, meter.aspect);
  return (
    <PictureStage
      {...props}
      specimenId="studio3d-negative-fill"
      source={NEGATIVE_FILL}
      control={control}
      values={[control.value]}
      handleAt={flagAt}
      display={`${Math.round((control.value - 0.4) * 11.5)} cm`}
      reading={stops.toFixed(1)}
      onProbe={(pixels, width, height) => {
        const field = channel(pixels, width, height, 0);
        const aspect = width / height;
        // The pass stores half the square root of the light.
        const read = (point: Vec3) => {
          const { x, y } = onPicture(point, aspect);
          let sum = 0;
          for (const dx of [-1.5, 0, 1.5])
            for (const dy of [-1.5, 0, 1.5]) sum += sample(field, x * width + dx, y * height + dy);
          return Math.max(1e-4, (sum / 4.5) ** 2);
        };
        setMeter({ aspect, lit: read(LIT), shaded: read(SHADED) });
      }}
      overlay={
        <>
          <svg className="dv-pic-over" aria-hidden="true">
            {[lit, shaded].map((spot, i) => (
              <circle
                key={i === 0 ? 'lit' : 'shaded'}
                cx={`${spot.x * 100}%`}
                cy={`${spot.y * 100}%`}
                r="7"
                fill="none"
                stroke={i === 0 ? '#0d0e10' : '#fff'}
                strokeWidth="1.5"
              />
            ))}
          </svg>
          <span
            className="dv-pic-spot"
            style={{ left: `${shaded.x * 100}%`, top: `calc(${shaded.y * 100}% + 21px)` }}
          >
            {`−${stops.toFixed(1)}`}
          </span>
        </>
      }
    />
  );
}
