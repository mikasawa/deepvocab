import { describe, expect, it } from 'vite-plus/test';
import {
  blur,
  channel,
  countShapes,
  edgeContrast,
  findTangents,
  project,
  traceOutline,
  twoValueThreshold,
  valuesAlong,
  type Field,
} from '@/components/specimens/graphics/pictures/analysis';

const W = 80;
const H = 60;

function paint(value: (x: number, y: number) => number): Field {
  const data = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) data[y * W + x] = value(x, y);
  return { data, width: W, height: H };
}
const disc = (cx: number, cy: number, r: number) =>
  blur(
    paint((x, y) => Number(Math.hypot(x - cx, y - cy) < r)),
    1,
  );

describe('picture analysis', () => {
  it('reads a channel with the top row first', () => {
    // Two rows of one pixel; WebGL hands the bottom one over first.
    const field = channel(new Uint8Array([255, 0, 0, 255, 0, 255, 0, 255]), 1, 2, 0);
    expect([...field.data]).toEqual([0, 1]);
  });

  it('splits a two-tone picture between its tones and counts the shapes', () => {
    const field = paint((x, y) =>
      Math.hypot(x - 20, y - 30) < 8 || Math.hypot(x - 60, y - 30) < 8 ? 0.2 : 0.8,
    );
    const threshold = twoValueThreshold(field);
    expect(threshold).toBeGreaterThan(0.2);
    expect(threshold).toBeLessThan(0.8);
    // Two dark discs on one light ground.
    expect(countShapes(field, threshold, 0.001)).toBe(3);
    // Neither disc fills a tenth of the picture.
    expect(countShapes(field, threshold, 0.1)).toBe(1);
  });

  it('traces a disc as one closed outline with normals that point away from it', () => {
    const outlines = traceOutline(disc(40, 30, 15));
    expect(outlines).toHaveLength(1);
    for (const p of outlines[0] ?? []) {
      expect(Math.abs(Math.hypot(p.x - 40, p.y - 30) - 15)).toBeLessThan(1);
      expect(p.nx * (p.x - 40) + p.ny * (p.y - 30)).toBeGreaterThan(0);
    }
  });

  it('finds no contrast where the ground has the value of the shape', () => {
    const mask = disc(40, 30, 15);
    const outline = traceOutline(mask).flat();
    // The ground matches the disc on the right half only.
    const value = paint((x, y) => (Math.hypot(x - 40, y - 30) < 15 || x > 40 ? 0.7 : 0.1));
    const contrast = edgeContrast(outline, value, 1);
    outline.forEach((p, i) => {
      if (p.x > 48) expect(contrast[i]).toBeLessThan(0.05);
      if (p.x < 32) expect(contrast[i]).toBeGreaterThan(0.4);
    });
  });

  it('reports outlines that graze, not ones that overlap or stand apart', () => {
    const left = traceOutline(disc(25, 30, 14)).flat();
    const touching = (cx: number) =>
      findTangents(left, traceOutline(disc(cx, 30, 14)).flat(), 2, 4);
    expect(touching(53.5)).toHaveLength(1);
    expect(touching(38)).toHaveLength(0);
    expect(touching(62)).toHaveLength(0);
  });

  it('compares a tower with what stands beside it, row by row', () => {
    const mask = paint((x) => Number(x > 35 && x < 45));
    const value = paint((x, y) => (x > 35 && x < 45 ? 0.8 : y < 30 ? 0.8 : 0.2));
    const rows = valuesAlong(mask, value, 4);
    expect(rows).toHaveLength(H);
    expect(Math.abs((rows[5]?.subject ?? 0) - (rows[5]?.ground ?? 1))).toBeLessThan(0.01);
    expect((rows[50]?.subject ?? 0) - (rows[50]?.ground ?? 1)).toBeCloseTo(0.6, 2);
  });

  it('projects the point the camera looks at to the middle of the picture', () => {
    const at = project([0, 1, 0], [0, 1, 10], [0, 1, 0], 0.25, 1.6);
    expect(at.x).toBeCloseTo(0.5);
    expect(at.y).toBeCloseTo(0.5);
    // Half a picture height up is tan(fov) times the distance.
    expect(project([0, 3.5, 0], [0, 1, 10], [0, 1, 0], 0.25, 1.6).y).toBeCloseTo(0);
  });
});
