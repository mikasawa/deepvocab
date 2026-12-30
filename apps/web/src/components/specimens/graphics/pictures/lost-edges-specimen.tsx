import { useMemo, useState } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { channel, edgeContrast, sample, traceOutline, blur, type OutlinePoint } from './analysis';
import { LOST_EDGES } from './lost-edges-scene';
import { PictureStage } from './picture-stage';
import { usePictureControl } from './use-picture';

const SIDE = 1.45;
/** Below this difference in value the eye no longer finds the edge. */
const LOST = 0.045;

interface Drawing {
  width: number;
  height: number;
  lines: { points: OutlinePoint[]; contrast: number[] }[];
}

/** Drops points from a closed outline and starts it right after the gap. */
function keepOpen(outline: OutlinePoint[], keep: (point: OutlinePoint) => boolean) {
  const gap = outline.map(keep).lastIndexOf(false);
  return [...outline.slice(gap + 1), ...outline.slice(0, gap + 1)].filter(keep);
}

/** One closed ribbon per found stretch, as wide as the contrast is strong. */
function ribbons({ lines }: Drawing): string[] {
  const shapes: string[] = [];
  for (const { points, contrast } of lines) {
    let left: string[] = [];
    let right: string[] = [];
    const close = () => {
      if (left.length > 8) shapes.push(`M${[...left, ...right.reverse()].join('L')}Z`);
      left = [];
      right = [];
    };
    points.forEach(({ x, y, nx, ny }, i) => {
      const value = contrast[i] ?? 0;
      if (value < LOST) {
        close();
        return;
      }
      const half = 0.12 + 2.5 * (value - LOST) ** 1.15;
      left.push(`${(x + nx * half).toFixed(2)} ${(y + ny * half).toFixed(2)}`);
      right.push(`${(x - nx * half).toFixed(2)} ${(y - ny * half).toFixed(2)}`);
    });
    close();
  }
  return shapes;
}

export function LostEdgesSpecimen(props: SpecimenProps) {
  const control = usePictureControl({ min: 0, max: SIDE, step: 0.02, before: 0, after: 1.32 });
  const [drawing, setDrawing] = useState<Drawing>({ width: 1, height: 1, lines: [] });
  const shapes = useMemo(() => ribbons(drawing), [drawing]);
  const all = drawing.lines.flatMap((line) => line.contrast);
  const lost = all.length ? all.filter((v) => v < LOST).length / all.length : 0;
  return (
    <PictureStage
      {...props}
      specimenId="studio3d-lost-and-found-edges"
      source={LOST_EDGES}
      control={control}
      values={[control.value]}
      // The lamp travels on a ring around the head, seen from slightly above.
      handleAt={(value) => ({ x: 0.5 - 0.39 * Math.sin(value), y: 0.7 + 0.2 * Math.cos(value) })}
      layout="twin"
      display={`${Math.round((control.value * 180) / Math.PI)}°`}
      reading={`${Math.round(lost * 100)} %`}
      onProbe={(pixels, width, height) => {
        const mask = channel(pixels, width, height, 0);
        const value = channel(pixels, width, height, 1);
        const faded = channel(pixels, width, height, 2);
        // Where the bust fades out at the bottom there is no edge to find.
        const lines = traceOutline(blur(mask, 1))
          .map((outline) =>
            keepOpen(
              outline,
              (p) => p.y < height * 0.95 && sample(faded, p.x - p.nx * 3, p.y - p.ny * 3) < 0.5,
            ),
          )
          .map((points) => ({ points, contrast: edgeContrast(points, value, height / 90) }));
        setDrawing({ width, height, lines });
      }}
      overlay={
        <svg
          className="dv-pic-over"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M50 90A39 20 0 0 1 11 70"
            fill="none"
            stroke="#fff"
            strokeOpacity=".45"
            strokeWidth="1.5"
            strokeDasharray="1 6"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      }
      side={
        <div className="dv-pic-side">
          <svg
            viewBox={`-0.5 -0.5 ${drawing.width} ${drawing.height}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {shapes.map((d) => (
              <path key={d.slice(0, 24)} d={d} fill="var(--dv-ink)" />
            ))}
          </svg>
        </div>
      }
    />
  );
}
