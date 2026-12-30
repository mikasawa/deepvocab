import { useLayoutEffect, useRef, useState } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { clamp, dot, line, type Pen } from '../shared/canvas-kit';
import { Slider } from '../shared/controls';
import { SplitStage } from '../shared/split-stage';
import type { StageCopy } from '../shared/time-stage';

const COPY: StageCopy<{ glow: string }> = {
  en: { glow: 'Amount of glow' },
  ru: { glow: 'Сила свечения' },
  zh: { glow: '光晕强度' },
  ja: { glow: '光のにじみの強さ' },
  es: { glow: 'Cantidad de resplandor' },
  ko: { glow: '빛 번짐 정도' },
  fr: { glow: 'Force du halo' },
  de: { glow: 'Stärke des Leuchtens' },
};

type Fill = string | CanvasGradient;
const STEEL = ['#11151c', '#79838a', '#202730', '#080b10', '#3e454e', '#13161b'];
const RIM = ['#9da5ae', '#525760', '#1b2029', '#060709'];

/**
 * The front of a tube amplifier, `width` × 440 units. Light sources have their own
 * coverage buffer, so ink, glass and paper never emit.
 */
function amplifier(c: Pen, light: Pen, width: number) {
  function box(x: number, y: number, w: number, h: number, r: number, fill: Fill) {
    c.fillStyle = fill;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  }
  function metal(x: number, y: number, length: number, colors: string[], vertical = false) {
    const gradient = c.createLinearGradient(
      x,
      y,
      vertical ? x : x + length,
      vertical ? y + length : y,
    );
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
    return gradient;
  }
  function text(t: string, x: number, y: number, size: number, color: string) {
    c.fillStyle = color;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `700 ${size}px Manrope, system-ui, sans-serif`;
    c.fillText(t, x, y);
  }
  function disc(fill: Fill, x: number, y: number, r: number) {
    c.fillStyle = fill;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  /** Draws a part around its own origin, on both layers. */
  function part(x: number, y: number, size: number, draw: () => void) {
    for (const pen of [c, light]) {
      pen.save();
      pen.translate(x, y);
      pen.scale(size, size);
    }
    draw();
    for (const pen of [c, light]) pen.restore();
  }

  /** Recessed, backlit moving-coil meter. The origin is the middle of its top edge. */
  const meter = () => {
    box(-129, 0, 258, 185, 15, '#07090e');
    box(-127, 0, 254, 178, 14, metal(0, 0, 178, RIM, true));
    box(-123, 4, 246, 171, 11, '#090b0e');
    box(-114, 13, 228, 147, 6, metal(0, 13, 147, ['#64523c', '#d7b986', '#97704b'], true));
    const cy = 174;
    const polar = (angle: number, r: number) =>
      [r * Math.sin(angle), cy - r * Math.cos(angle)] as const;
    light.strokeStyle = '#ffae47';
    light.lineWidth = 7;
    light.beginPath();
    light.arc(0, cy, 135, -Math.PI / 2 - 0.77, -Math.PI / 2 + 0.77);
    light.stroke();
    for (let i = 0; i <= 36; i++) {
      const a = -0.76 + (1.52 * i) / 36;
      line(
        c,
        i > 24 ? '#a12912' : '#211c15',
        ...polar(a, 130),
        ...polar(a, i % 6 === 0 ? 114 : 122),
        i % 6 === 0 ? 3 : 1.6,
      );
      if (i % 6 === 0)
        text(
          ['−20', '−10', '−5', '−3', '0', '+1', '+3'][i / 6] ?? '',
          ...polar(a, 101),
          13,
          '#201810',
        );
    }
    text('VU', 0, 111, 27, '#27211b');
    line(c, '#341d16', 0, cy - 8, ...polar(0.42, 129), 3);
    c.fillStyle = '#15191c';
    c.beginPath();
    c.arc(0, 170, 32, Math.PI, 0);
    c.fill();
    box(-115, 157, 230, 17, 2, '#090b0e');
    box(-114, 14, 228, 24, 4, metal(0, 14, 24, ['#ffffff40', '#ffffff00'], true));
  };

  /** Vacuum tube with twin supports and a folded filament. The origin is the top of the glass. */
  const tube = () => {
    box(-66, 0, 132, 216, 58, '#06080b');
    box(
      -58,
      2,
      116,
      194,
      51,
      metal(-58, 0, 116, ['#63616a', '#302421', '#130f0f', '#181419', '#424550']),
    );
    box(-48, 28, 96, 165, 22, '#140f0f');
    for (const x of [-33, 33]) {
      box(x - 4, 41, 8, 148, 4, metal(x - 4, 0, 8, RIM));
      line(c, '#dc8750', x, 63, x, 150, 1.3);
    }
    for (const y of [47, 161]) box(-43, y, 86, 10, 3, metal(-43, 0, 86, STEEL));
    light.lineWidth = 5;
    light.lineCap = 'round';
    light.lineJoin = 'round';
    light.strokeStyle = '#ff8a35';
    light.beginPath();
    light.moveTo(-23, 161);
    for (let j = 0; j < 5; j++) light.lineTo(-22 + j * 11, j % 2 ? 147 : 65);
    light.lineTo(23, 161);
    light.stroke();
    box(-53, 46, 4, 99, 2, '#fff6db82');
    box(50, 48, 2, 106, 1, '#ffeee950');
    box(-61, 176, 122, 40, 7, metal(-61, 0, 122, STEEL));
    for (let j = 0; j < 3; j++) line(c, '#080a0c', -59, 184 + j * 10, 59, 184 + j * 10, 2);
  };

  const knob = (turn: number) => () => {
    dot(c, '#050609', 0, 3, 55);
    disc(metal(-49, 0, 98, STEEL), 0, 0, 49);
    disc(metal(0, -46, 90, ['#505761', '#13171e'], true), 0, 0, 43);
    for (let j = 0; j < 25; j++) {
      const a = (j * Math.PI) / 15 + 0.62;
      const [u, v] = [-Math.sin(a), Math.cos(a)];
      line(c, '#a4a8ae', 58 * u, 58 * v, 63 * u, 63 * v, 1.6);
    }
    const [u, v] = [Math.sin(turn), -Math.cos(turn)];
    line(c, '#e5e3dd', 20 * u, 20 * v, 40 * u, 40 * v, 4);
  };

  const lamp = (color: string) => () => {
    disc(metal(0, -21, 42, RIM, true), 0, 0, 22);
    dot(c, '#040709', 0, 0, 19);
    dot(light, color, 0, 0, 13);
  };

  /** White paper in full light, and still no lamp: it must not glow. */
  const sticker = () => {
    box(-71, -45, 144, 93, 3, '#050608');
    box(-72, -48, 144, 92, 2, '#f6f6f6');
    text('0417', 0, -23, 24, '#101722');
    for (let j = 0; j < 23; j++) {
      c.fillStyle = '#101722';
      c.fillRect(-57 + 5 * j, -2, j % 3 ? 2 : 4, 33);
    }
  };

  c.fillStyle = metal(0, 0, 440, ['#363a41', '#1c2129', '#0d1016'], true);
  c.fillRect(0, 0, width, 440);
  let seed = 5;
  for (let j = 0; j < width * 7; j++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    c.fillStyle = j % 2 ? '#ffffff08' : '#00000012';
    c.fillRect((seed % 4096) * (width / 4096) - 30, (seed >>> 12) % 440, 5 + (seed % 63), 0.65);
  }
  const mid = width / 2;
  const wide = width > 720;
  // Both halves of the front carry the same lamps, so the line always has one on each side.
  const size = wide ? 1.42 : 1.02;
  const far = wide ? 292 : 198;
  part(mid, wide ? 26 : 30, wide ? 1.36 : 0.94, meter);
  for (const side of [-1, 1]) {
    part(mid + side * far, wide ? 52 : 28, size, tube);
    if (wide) {
      for (const [i, color] of ['#05daff', '#ff2a03', '#ffae47'].entries())
        part(mid + side * 435, 120 + i * 92, 1.15, lamp(color));
      part(mid + side * 118, 356, 0.96, side < 0 ? knob(0.62) : sticker);
    } else {
      part(mid + side * 74, 318, 1.05, lamp(side < 0 ? '#05daff' : '#ff2a03'));
      part(mid + side * 186, 322, 0.94, side < 0 ? knob(0.62) : sticker);
    }
  }
}

/** How many times brighter than white paper the lamps are. */
const POWER = 7;
const LEVELS = 6;

/** Draws the front once: `canvas` as a screen without glow shows it, `hdr` as the light really is. */
function photograph(w: number, h: number) {
  const step = 2 ** LEVELS;
  const width = step * Math.ceil(w / step);
  const height = step * Math.ceil(h / step);
  const layer = () => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas.getContext('2d', { willReadFrequently: true });
  };
  const c = layer();
  const light = layer();
  if (!c || !light) return undefined;
  for (const pen of [c, light]) pen.setTransform((width * h) / (w * 440), 0, 0, height / 440, 0, 0);
  amplifier(c, light, (w / h) * 440);
  const pixels = c.getImageData(0, 0, width, height);
  const lights = light.getImageData(0, 0, width, height).data;
  const hdr = new Float32Array(width * height * 3);
  const linear = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2);
  linear[246] = 0.92;
  for (let i = 0; i < width * height; i++) {
    const alpha = (lights[4 * i + 3] ?? 0) / 255;
    const lamp = [0, 1, 2].map((k) => linear[lights[4 * i + k] ?? 0] ?? 0);
    const [r = 0, g = 0, b = 0] = lamp;
    const gain = (alpha * POWER) / Math.max(1e-6, 0.2126 * r + 0.7152 * g + 0.0722 * b);
    for (let k = 0; k < 3; k++) {
      const value =
        (1 - alpha) * (linear[pixels.data[4 * i + k] ?? 0] ?? 0) + gain * (lamp[k] ?? 0);
      hdr[3 * i + k] = value;
      if (alpha) pixels.data[4 * i + k] = 255 * Math.min(1, value) ** (1 / 2.2);
    }
  }
  c.putImageData(pixels, 0, 0);
  return { canvas: c.canvas, pixels, hdr };
}
type Photo = NonNullable<ReturnType<typeof photograph>>;

interface Mip {
  w: number;
  h: number;
  rgb: Float32Array;
}

// Box decimation followed by a separable tent reconstruction. Each level
// has unit DC gain. Accumulate from coarse to fine and take the mean.
function scatter(source: Photo) {
  const { hdr, canvas } = source;
  const bright = new Float32Array(hdr.length);
  for (let i = 0; i < hdr.length; i += 3) {
    const l = 0.2126 * (hdr[i] ?? 0) + 0.7152 * (hdr[i + 1] ?? 0) + 0.0722 * (hdr[i + 2] ?? 0);
    // Only what is brighter than white paper spills over.
    if (l <= 1) continue;
    for (let k = i; k < i + 3; k++) bright[k] = ((hdr[k] ?? 0) * (l - 1)) / l;
  }
  const mips: Mip[] = [{ w: canvas.width, h: canvas.height, rgb: bright }];
  for (let level = 0; level < LEVELS; level++) {
    const prev = mips[level];
    if (!prev) break;
    const w = prev.w / 2,
      h = prev.h / 2,
      rgb = new Float32Array(w * h * 3),
      row = 3 * prev.w;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const first = 2 * (y * row + 3 * x);
        for (let k = 0; k < 3; k++) {
          const i = first + k;
          rgb[(y * w + x) * 3 + k] =
            0.25 *
            ((prev.rgb[i] ?? 0) +
              (prev.rgb[i + 3] ?? 0) +
              (prev.rgb[i + row] ?? 0) +
              (prev.rgb[i + row + 3] ?? 0));
        }
      }
    mips.push({ w, h, rgb });
  }
  // Give the coarsest level a wider footprint for the lens veil.
  const coarse = mips[LEVELS];
  if (coarse) {
    const { w, h, rgb } = coarse;
    const spread = new Float32Array(rgb.length);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        for (let k = 0; k < 3; k++) {
          let sum = 0;
          for (let v = -1; v <= 1; v++)
            for (let u = -1; u <= 1; u++) {
              const i = (clamp(y + v, 0, h - 1) * w + clamp(x + u, 0, w - 1)) * 3 + k;
              sum += (rgb[i] ?? 0) * (2 - Math.abs(u)) * (2 - Math.abs(v));
            }
          spread[(y * w + x) * 3 + k] = sum / 16;
        }
      }
    coarse.rgb = spread;
  }
  for (let level = LEVELS; level > 0; level--) {
    const src = mips[level],
      dest = mips[level - 1];
    if (!src || !dest) continue;
    const weight = (level === 1 ? 1 / LEVELS : 1) / 16;
    if (level === 1) dest.rgb.fill(0);
    const stride = src.w * 3;
    const row = new Float32Array(stride);
    for (let y = 0; y < dest.h; y++) {
      const cy = y >> 1,
        ny = clamp(cy + (y % 2 ? 1 : -1), 0, src.h - 1);
      const offset = (ny - cy) * src.w * 3;
      // Reconstruct a full scanline vertically first. Horizontal quarter-
      // pixel taps share that row and use the same clamped edge policy.

      for (let j = 0; j < stride; j++) {
        const i = cy * stride + j;
        row[j] = (3 * (src.rgb[i] ?? 0) + (src.rgb[i + offset] ?? 0)) * weight;
      }
      for (let x = 0; x < src.w; x++) {
        const i = x * 3,
          left = Math.max(i - 3, 0),
          right = Math.min(i + 3, stride - 3);
        const j = (y * src.w + x) * 6;
        for (let k = 0; k < 3; k++) {
          const mid = 3 * (row[i + k] ?? 0);
          dest.rgb[j + k] = (dest.rgb[j + k] ?? 0) + mid + (row[left + k] ?? 0);
          dest.rgb[j + k + 3] = (dest.rgb[j + k + 3] ?? 0) + mid + (row[right + k] ?? 0);
        }
      }
    }
  }
  return bright;
}

const GAMMA = Uint8ClampedArray.from({ length: 4097 }, (_, i) => 255 * (i / 4096) ** (1 / 2.2));

/** The same light through a lens that scatters some of it, on film. */
function develop({ hdr, pixels }: Photo, glow: Float32Array, strength: number) {
  for (let i = 0, j = 0; i < hdr.length; i += 3, j += 4) {
    const l = 0.2126 * (hdr[i] ?? 0) + 0.7152 * (hdr[i + 1] ?? 0) + 0.0722 * (hdr[i + 2] ?? 0);
    // Redistribute only the excess radiance, leaving diffuse detail intact.
    const retain = l > 1 ? 1 - (strength * (l - 1)) / l : 1;
    for (let k = 0; k < 3; k++) {
      const x = (hdr[i + k] ?? 0) * retain + strength * (glow[i + k] ?? 0);
      const mapped = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);
      pixels.data[j + k] = GAMMA[Math.min(4096, Math.round(mapped * 4096))] ?? 0;
    }
  }
  return pixels;
}

export function BloomHdrSpecimen(props: SpecimenProps) {
  const [strength, setStrength] = useState(42);
  const before = useRef<HTMLCanvasElement>(null);
  const after = useRef<HTMLCanvasElement>(null);
  const [shot, setShot] = useState<{ photo: Photo; glow: Float32Array }>();

  useLayoutEffect(() => {
    const canvas = before.current;
    if (!canvas) return undefined;
    let size = '';
    const take = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      if (!w || !h || size === `${w}/${h}`) return;
      size = `${w}/${h}`;
      // About two million pixels are enough for a picture this soft.
      const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2e6 / (w * h)));
      const photo = photograph(w * dpr, h * dpr);
      if (!photo) return;
      canvas.width = photo.canvas.width;
      canvas.height = photo.canvas.height;
      const glow = scatter(photo);
      // The same film without the glow, so nothing else tells the two apart.
      canvas.getContext('2d')?.putImageData(develop(photo, glow, 0), 0, 0);
      setShot({ photo, glow });
    };
    take();
    const observer = new ResizeObserver(take);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const canvas = after.current;
    if (!canvas || !shot) return;
    const pixels = develop(shot.photo, shot.glow, strength / 100);
    canvas.width = pixels.width;
    canvas.height = pixels.height;
    canvas.getContext('2d')?.putImageData(pixels, 0, 0);
  }, [shot, strength]);

  return (
    <SplitStage
      {...props}
      domain="graphics"
      before={<canvas ref={before} style={{ height: '100%' }} />}
      after={<canvas ref={after} style={{ height: '100%' }} />}
      tuning={
        <Slider
          title={COPY[props.locale].glow}
          min={0}
          max={100}
          value={strength}
          display={`${strength} %`}
          set={setStrength}
        />
      }
    />
  );
}
