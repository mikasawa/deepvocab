import { useLayoutEffect, useRef, useState } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { blur, channel, countShapes, twoValueThreshold, type Field } from './analysis';
import { NOTAN } from './notan-scene';
import { PictureStage } from './picture-stage';
import { usePictureControl } from './use-picture';

/** Shapes smaller than this share of the picture do not count. */
const LEAST = 0.0004;
const PAPER = [243, 240, 231] as const;
const INK = [24, 25, 28] as const;

/** The same picture in two values, cut at the measured threshold. */
function TwoValues({ field, threshold }: { field: Field; threshold: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const latest = useRef({ field, threshold });
  const repaint = useRef<() => void>(() => {});
  useLayoutEffect(() => {
    latest.current = { field, threshold };
    repaint.current();
  }, [field, threshold]);
  useLayoutEffect(() => {
    const el = canvas.current;
    const c = el?.getContext('2d');
    if (!el || !c) return undefined;
    let image: ImageData | undefined;
    const paint = () => {
      const { field: cur, threshold: cut } = latest.current;
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(el.clientWidth * scale);
      const h = Math.round(el.clientHeight * scale);
      if (!w || !h) return;
      if (el.width !== w || el.height !== h) {
        el.width = w;
        el.height = h;
      }
      if (!image || image.width !== w || image.height !== h) {
        image = c.createImageData(w, h);
      }
      const out = image.data;
      const { data, width: fw, height: fh } = cur;
      const maxX = fw - 1;
      const maxY = fh - 1;
      // About one pixel of soft edge, whatever the enlargement.
      const slope = (h / fh) * 7;
      const dr = PAPER[0] - INK[0];
      const dg = PAPER[1] - INK[1];
      const db = PAPER[2] - INK[2];
      for (let y = 0; y < h; y++) {
        const sy = Math.min(maxY, Math.max(0, ((y + 0.5) / h) * fh - 0.5));
        const y0 = sy | 0;
        const y1 = y0 < maxY ? y0 + 1 : maxY;
        const fy = sy - y0;
        const row0 = y0 * fw;
        const row1 = y1 * fw;
        const rowOut = y * w;
        for (let x = 0; x < w; x++) {
          const sx = Math.min(maxX, Math.max(0, ((x + 0.5) / w) * fw - 0.5));
          const x0 = sx | 0;
          const x1 = x0 < maxX ? x0 + 1 : maxX;
          const fx = sx - x0;
          const top = (data[row0 + x0] ?? 0) * (1 - fx) + (data[row0 + x1] ?? 0) * fx;
          const bot = (data[row1 + x0] ?? 0) * (1 - fx) + (data[row1 + x1] ?? 0) * fx;
          const v = top * (1 - fy) + bot * fy;
          const light = Math.min(1, Math.max(0, (v - cut) * slope + 0.5));
          const at = (rowOut + x) * 4;
          out[at] = INK[0] + dr * light;
          out[at + 1] = INK[1] + dg * light;
          out[at + 2] = INK[2] + db * light;
          out[at + 3] = 255;
        }
      }
      c.putImageData(image, 0, 0);
    };
    repaint.current = paint;
    paint();
    const observer = new ResizeObserver(paint);
    observer.observe(el);
    return () => {
      repaint.current = () => {};
      observer.disconnect();
    };
  }, []);
  return <canvas ref={canvas} aria-hidden="true" />;
}

export function NotanSpecimen(props: SpecimenProps) {
  const control = usePictureControl({ min: 0, max: 1, step: 0.01, before: 0, after: 1 });
  const [plan, setPlan] = useState<{ field: Field; threshold: number; shapes: number }>();
  return (
    <PictureStage
      {...props}
      specimenId="studio3d-notan"
      source={NOTAN}
      control={control}
      values={[control.value]}
      handleAt={(value) => ({ x: 0.16 + 0.68 * value, y: 0.9 })}
      layout="twin"
      display={`${Math.round(48 - 36.5 * Math.min(1, control.value / 0.92))}°`}
      reading={plan ? String(plan.shapes) : ''}
      onProbe={(pixels, width, height) => {
        const field = blur(channel(pixels, width, height, 0), 1);
        const threshold = twoValueThreshold(field);
        setPlan({ field, threshold, shapes: countShapes(field, threshold, LEAST) });
      }}
      side={<div className="dv-pic-side">{plan && <TwoValues {...plan} />}</div>}
    />
  );
}
