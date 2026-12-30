/**
 * What the pictures measure about themselves. Every function works on the bytes
 * of a scene's `probe()` pass, first row at the top.
 */

export interface Field {
  /** Values 0…1, row by row from the top. */
  data: Float32Array;
  width: number;
  height: number;
}

/** One channel of a WebGL read-back, flipped so that the first row is the top one. */
export function channel(
  pixels: Uint8Array,
  width: number,
  height: number,
  offset: 0 | 1 | 2,
): Field {
  const data = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    const from = (height - 1 - y) * width;
    for (let x = 0; x < width; x++) {
      data[y * width + x] = (pixels[(from + x) * 4 + offset] ?? 0) / 255;
    }
  }
  return { data, width, height };
}

/** Reads the field at fractional pixel coordinates, clamped to its border. */
export function sample({ data, width, height }: Field, x: number, y: number): number {
  const cx = Math.min(width - 1, Math.max(0, x));
  const cy = Math.min(height - 1, Math.max(0, y));
  const x0 = Math.floor(cx);
  const y0 = Math.floor(cy);
  const x1 = Math.min(width - 1, x0 + 1);
  const y1 = Math.min(height - 1, y0 + 1);
  const fx = cx - x0;
  const fy = cy - y0;
  const row0 = y0 * width;
  const row1 = y1 * width;
  return (
    ((data[row0 + x0] ?? 0) * (1 - fx) + (data[row0 + x1] ?? 0) * fx) * (1 - fy) +
    ((data[row1 + x0] ?? 0) * (1 - fx) + (data[row1 + x1] ?? 0) * fx) * fy
  );
}

/** Three passes of a box blur, close to a Gaussian. */
export function blur(field: Field, radius: number): Field {
  const { width, height } = field;
  let source = new Float32Array(field.data);
  let scratch = new Float32Array(source.length);
  const inv = 1 / (2 * radius + 1);
  for (let pass = 0; pass < 3; pass++) {
    for (const [step, count, lines, stride] of [
      [1, width, height, width],
      [width, height, width, 1],
    ] as const) {
      for (let line = 0; line < lines; line++) {
        const base = line * stride;
        for (let i = 0; i < count; i++) {
          let sum = 0;
          for (let k = -radius; k <= radius; k++) {
            const clamped = i + k < 0 ? 0 : i + k >= count ? count - 1 : i + k;
            sum += source[base + clamped * step] ?? 0;
          }
          scratch[base + i * step] = sum * inv;
        }
      }
      const swap = source;
      source = scratch;
      scratch = swap;
    }
  }
  return { data: source, width, height };
}

// ─── Notan ──────────────────────────────────────────────────────────────────

/** Otsu's threshold: the value that separates a picture into two groups best. */
export function twoValueThreshold({ data }: Field): number {
  const BINS = 64;
  const counts = new Float64Array(BINS);
  for (const v of data) {
    const bin = Math.min(BINS - 1, Math.floor(v * BINS));
    counts[bin] = (counts[bin] ?? 0) + 1;
  }
  let total = 0;
  for (let i = 0; i < BINS; i++) total += i * (counts[i] ?? 0);
  let below = 0;
  let belowSum = 0;
  let best = 0;
  let threshold = 0.5;
  for (let i = 0; i < BINS - 1; i++) {
    below += counts[i] ?? 0;
    belowSum += i * (counts[i] ?? 0);
    const above = data.length - below;
    if (!below || !above) continue;
    const gap = belowSum / below - (total - belowSum) / above;
    const spread = below * above * gap * gap;
    if (spread > best) {
      best = spread;
      threshold = (i + 1) / BINS;
    }
  }
  return threshold;
}

/** Connected dark and light areas that cover at least `share` of the picture. */
export function countShapes(
  { data, width, height }: Field,
  threshold: number,
  share: number,
): number {
  const seen = new Uint8Array(data.length);
  const stack: number[] = [];
  let shapes = 0;
  for (let start = 0; start < data.length; start++) {
    if (seen[start]) continue;
    const light = (data[start] ?? 0) > threshold;
    let size = 0;
    const visit = (at: number) => {
      if (seen[at] || (data[at] ?? 0) > threshold !== light) return;
      seen[at] = 1;
      stack.push(at);
    };
    visit(start);
    for (let at = stack.pop(); at !== undefined; at = stack.pop()) {
      size += 1;
      const x = at % width;
      if (x > 0) visit(at - 1);
      if (x < width - 1) visit(at + 1);
      if (at >= width) visit(at - width);
      if (at < width * (height - 1)) visit(at + width);
    }
    if (size >= share * data.length) shapes += 1;
  }
  return shapes;
}

// ─── Outlines ───────────────────────────────────────────────────────────────

export interface OutlinePoint {
  x: number;
  y: number;
  /** Unit normal, pointing out of the shape. */
  nx: number;
  ny: number;
}

/** Outline of a mask, traced through the half-way level and evenly spaced. */
export function traceOutline(mask: Field, level = 0.5): OutlinePoint[][] {
  const { width, height } = mask;
  const at = (x: number, y: number) => mask.data[y * width + x] ?? 0;
  // Marching squares: each cell links two of its crossed edges.
  const links = new Map<string, { x: number; y: number; next: string[] }>();
  const crossing = (x: number, y: number, dx: 0 | 1, dy: 0 | 1) => {
    const a = at(x, y);
    const b = at(x + dx, y + dy);
    if (a > level === b > level) return undefined;
    const key = `${x},${y},${dx}`;
    if (!links.has(key)) {
      const t = (level - a) / (b - a);
      links.set(key, { x: x + dx * t, y: y + dy * t, next: [] });
    }
    return key;
  };
  const join = (a?: string, b?: string) => {
    if (!a || !b) return;
    links.get(a)?.next.push(b);
    links.get(b)?.next.push(a);
  };
  for (let y = 0; y < height - 1; y++) {
    for (let x = 0; x < width - 1; x++) {
      const top = crossing(x, y, 1, 0);
      const bottom = crossing(x, y + 1, 1, 0);
      const left = crossing(x, y, 0, 1);
      const right = crossing(x + 1, y, 0, 1);
      const found = [top, right, bottom, left].filter((key) => key !== undefined);
      if (found.length === 2) join(found[0], found[1]);
      else if (found.length === 4) {
        join(top, left);
        join(right, bottom);
      }
    }
  }
  const used = new Set<string>();
  const outlines: OutlinePoint[][] = [];
  const walk = (start: string) => {
    const points: { x: number; y: number }[] = [];
    let key: string | undefined = start;
    while (key && !used.has(key)) {
      used.add(key);
      const node = links.get(key);
      if (!node) break;
      points.push(node);
      key = node.next.find((next) => !used.has(next));
    }
    if (points.length > 12) outlines.push(withNormals(points, mask));
  };
  // Open lines first, from their ends; closed loops afterwards.
  for (const [key, node] of links) if (node.next.length === 1 && !used.has(key)) walk(key);
  for (const key of links.keys()) if (!used.has(key)) walk(key);
  return outlines;
}

function withNormals(points: { x: number; y: number }[], mask: Field): OutlinePoint[] {
  const smooth = points.map((_, i) => {
    let x = 0;
    let y = 0;
    let n = 0;
    for (let k = -3; k <= 3; k++) {
      const p = points[i + k];
      if (!p) continue;
      x += p.x;
      y += p.y;
      n += 1;
    }
    return { x: x / n, y: y / n };
  });
  return smooth.map(({ x, y }, i) => {
    const a = smooth[Math.max(0, i - 2)] ?? { x, y };
    const b = smooth[Math.min(smooth.length - 1, i + 2)] ?? { x, y };
    const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    let nx = (b.y - a.y) / length;
    let ny = (a.x - b.x) / length;
    if (sample(mask, x + nx * 2, y + ny * 2) > sample(mask, x - nx * 2, y - ny * 2)) {
      nx = -nx;
      ny = -ny;
    }
    return { x, y, nx, ny };
  });
}

/** Difference in value across the outline at each point, 0…1. */
export function edgeContrast(
  outline: readonly OutlinePoint[],
  value: Field,
  reach: number,
): number[] {
  const raw = outline.map(({ x, y, nx, ny }) => {
    let inside = 0;
    let outside = 0;
    for (const k of [0.7, 1.1, 1.5]) {
      inside += sample(value, x - nx * reach * k, y - ny * reach * k) / 3;
      outside += sample(value, x + nx * reach * k, y + ny * reach * k) / 3;
    }
    return Math.abs(inside - outside);
  });
  return raw.map((_, i) => {
    let sum = 0;
    let n = 0;
    for (let k = -4; k <= 4; k++) {
      const v = raw[i + k];
      if (v === undefined) continue;
      sum += v;
      n += 1;
    }
    return sum / n;
  });
}

/**
 * Stretches where two outlines run side by side closer than `gap` pixels: the
 * shapes touch or line up instead of clearly overlapping or clearly parting.
 */
export function findTangents(
  a: readonly OutlinePoint[],
  b: readonly OutlinePoint[],
  gap: number,
  least: number,
): OutlinePoint[][] {
  const runs: OutlinePoint[][] = [];
  let run: OutlinePoint[] = [];
  let missed = 0;
  const close = () => {
    const first = run[0];
    const last = run.at(-1);
    if (first && last && Math.hypot(last.x - first.x, last.y - first.y) >= least) runs.push(run);
    run = [];
    missed = 0;
  };
  for (const p of a) {
    const touches = b.some(
      (q) => Math.hypot(q.x - p.x, q.y - p.y) < gap && Math.abs(p.nx * q.nx + p.ny * q.ny) > 0.93,
    );
    if (touches) {
      run.push(p);
      missed = 0;
    } else if (run.length && ++missed > 2) close();
  }
  close();
  return runs;
}

// ─── Values along the tower ─────────────────────────────────────────────────

export interface ValueRow {
  /** Height in the picture, 0 at the top … 1 at the bottom. */
  y: number;
  subject: number;
  ground: number;
}

/** Mean value of the subject and of what stands right beside it, row by row. */
export function valuesAlong(mask: Field, value: Field, beside: number): ValueRow[] {
  const { width, height } = mask;
  const rows: ValueRow[] = [];
  for (let y = 0; y < height; y++) {
    let left = -1;
    let right = -1;
    let sum = 0;
    let n = 0;
    for (let x = 0; x < width; x++) {
      if ((mask.data[y * width + x] ?? 0) < 0.5) continue;
      if (left < 0) left = x;
      right = x;
      sum += value.data[y * width + x] ?? 0;
      n += 1;
    }
    if (n < 4) continue;
    let ground = 0;
    for (let k = 2; k < 2 + beside; k++) {
      ground += sample(value, left - k, y) + sample(value, right + k, y);
    }
    rows.push({ y: (y + 0.5) / height, subject: sum / n, ground: ground / (2 * beside) });
  }
  return rows.map((row, i) => {
    let subject = 0;
    let ground = 0;
    let n = 0;
    for (let k = -2; k <= 2; k++) {
      const near = rows[i + k];
      if (!near) continue;
      subject += near.subject;
      ground += near.ground;
      n += 1;
    }
    return { y: row.y, subject: subject / n, ground: ground / n };
  });
}

// ─── Camera ─────────────────────────────────────────────────────────────────

export type Vec3 = readonly [number, number, number];

/**
 * The same camera as `lens()` in the shader kit. Returns the position in the
 * picture, 0…1 from the left and from the top.
 */
export function project(
  point: Vec3,
  from: Vec3,
  to: Vec3,
  fovTan: number,
  aspect: number,
): { x: number; y: number } {
  const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a: Vec3, b: Vec3): Vec3 => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = (a: Vec3): Vec3 => {
    const l = Math.hypot(...a);
    return [a[0] / l, a[1] / l, a[2] / l];
  };
  const forward = unit(sub(to, from));
  const right = unit(cross(forward, [0, 1, 0]));
  const up = cross(right, forward);
  const ray = sub(point, from);
  const depth = dot(ray, forward) * fovTan;
  return {
    x: 0.5 + dot(ray, right) / depth / aspect / 2,
    y: 0.5 - dot(ray, up) / depth / 2,
  };
}
