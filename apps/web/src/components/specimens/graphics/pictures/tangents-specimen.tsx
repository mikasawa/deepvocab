import { useState } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { blur, channel, findTangents, traceOutline, type OutlinePoint } from './analysis';
import { PictureStage } from './picture-stage';
import { usePictureControl } from './use-picture';
import { TANGENTS } from './tangents-scene';

const REACH = 0.52;

interface Found {
  width: number;
  height: number;
  runs: OutlinePoint[][];
}

const path = (points: readonly OutlinePoint[]) =>
  points.map(({ x, y }, i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');

export function TangentsSpecimen(props: SpecimenProps) {
  const control = usePictureControl({
    min: -REACH,
    max: REACH,
    step: 0.01,
    before: 0,
    after: -0.41,
  });
  const [found, setFound] = useState<Found>({ width: 1, height: 1, runs: [] });
  return (
    <PictureStage
      {...props}
      specimenId="studio3d-tangents"
      source={TANGENTS}
      control={control}
      values={[control.value]}
      handleAt={(value) => ({ x: 0.5 + value * 0.66, y: 0.9 })}
      display={`${Math.round((control.value * 180) / Math.PI)}°`}
      reading={String(found.runs.length)}
      onProbe={(pixels, width, height) => {
        // Every object is outlined on its own, hidden parts included.
        const [head = [], lamp = [], frame = []] = ([0, 1, 2] as const).map((i) =>
          traceOutline(blur(channel(pixels, width, height, i), 1)).flat(),
        );
        const gap = height / 75;
        const least = height / 22;
        const runs = [
          findTangents(lamp, head, gap, least),
          findTangents(lamp, frame, gap, least),
          findTangents(frame, head, gap, least),
        ].flat();
        setFound({ width, height, runs });
      }}
      overlay={
        <svg
          className="dv-pic-over"
          viewBox={`-0.5 -0.5 ${found.width} ${found.height}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {found.runs.map((run) => (
            <path
              key={path(run.slice(0, 1))}
              d={path(run)}
              fill="none"
              stroke="#ff5a1f"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
      }
    />
  );
}
