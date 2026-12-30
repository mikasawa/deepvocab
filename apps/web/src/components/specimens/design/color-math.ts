import { clamp } from '../shared/canvas-kit';

export type RGB = [number, number, number];
const byte = (x: number) => Math.round(clamp(x) * 255) / 255;
const encode = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
const decode = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);

// The colour labs measure the same displayed, quantized sRGB triples.
export const SRGB = {
  decode,
  hsl(h: number, s: number, l: number): RGB {
    const a = s * Math.min(l, 1 - l);
    const channel = (n: number) => {
      const k = (n + h / 30) % 12;
      return l - a * clamp(Math.min(k - 3, 9 - k), -1, 1);
    };
    return [channel(0), channel(8), channel(4)];
  },
  y([r, g, b]: RGB) {
    return 0.2126 * decode(r) + 0.7152 * decode(g) + 0.0722 * decode(b);
  },
  css(rgb: RGB) {
    return 'rgb(' + rgb.map((v) => Math.round(clamp(v) * 255)).join(' ') + ')';
  },
  quantize([r, g, b]: RGB): RGB {
    return [byte(r), byte(g), byte(b)];
  },
};

export function oklch(l: number, chroma: number, hue: number): RGB {
  const angle = (hue * Math.PI) / 180;
  function linear(ch: number): RGB {
    const a = ch * Math.cos(angle),
      b = ch * Math.sin(angle);
    const x = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const y = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const z = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [
      4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z,
      -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z,
      -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z,
    ];
  }
  // Reduce chroma at fixed hue and L when outside the sRGB gamut.
  const inside = (channels: RGB) => channels.every((v) => v >= 0 && v <= 1);
  let rgb = linear(chroma);
  if (!inside(rgb)) {
    let low = 0,
      high = chroma;
    for (let i = 0; i < 14; i++) {
      const mid = (low + high) / 2;
      if (inside(linear(mid))) low = mid;
      else high = mid;
    }
    rgb = linear(low);
  }
  return [encode(rgb[0]), encode(rgb[1]), encode(rgb[2])];
}
export function sample(value: RGB) {
  const rgb = SRGB.quantize(value);
  const y = SRGB.y(rgb),
    gray = encode(y);
  return { y, color: SRGB.css(rgb), gray: SRGB.css([gray, gray, gray]) };
}

// APCA-W3 0.0.98G-4g (SA98G), https://github.com/Myndex/apca-w3
// APCA uses a direct display exponent, independent of WCAG's piecewise sRGB EOTF.
export function apcaY([r, g, b]: RGB) {
  const y = 0.2126729 * r ** 2.4 + 0.7151522 * g ** 2.4 + 0.072175 * b ** 2.4;
  return y + Math.max(0, 0.022 - y) ** (1414 / 1000); // SA98G black clamp exponent is exactly 1.414.
}
export function apcaContrast(text: number, surface: number) {
  if (Math.abs(text - surface) < 0.0005) return 0;
  const dark = surface > text;
  const sapc = 1.14 * (dark ? surface ** 0.56 - text ** 0.57 : surface ** 0.65 - text ** 0.62);
  if (Math.abs(sapc) < 0.1) return 0;
  return 100 * (sapc - Math.sign(sapc) * 0.027);
}
