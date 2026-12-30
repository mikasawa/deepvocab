/**
 * Flat specimens for the eye test. Each draws one familiar object from a single
 * number, so the two sides of a round share every other pixel. Once a round is
 * answered, `revealed` lays the correct construction over both in orange.
 */
import type { EyeCopy } from '@deepvocab/core/i18n/eye/en';
import type { EyeRound } from '@deepvocab/core/lib/eye-test';
import {
  apcaContrast,
  apcaY,
  oklch,
  SRGB,
  type RGB,
} from '@/components/specimens/design/color-math';

export interface EyeSpecimenProps {
  value: number;
  view: EyeRound['variation'];
  sample: EyeCopy['sample'];
  dark: boolean;
  revealed: boolean;
}

const VIEW_BOX = '0 0 480 360';
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Nested corners: a sunrise clock whose inner panel follows, or fights, the outer curve. */
export function RadiusSpecimen({ value, view, revealed }: EyeSpecimenProps) {
  const outer = 58 + Math.round(view[1] * 12);
  const gap = 24;
  const ideal = outer - gap;
  const inner = Math.max(0, ideal + (view[2] < 0.5 ? value : -value));
  const panel = { x: 40 + gap, y: 46 + gap, width: 400 - gap * 2, height: 268 - gap * 2 };
  const day = 0.18 + view[0] * 0.64;
  const sunX = 240 - 122 * Math.cos(Math.PI * day);
  const sunY = 214 - 104 * Math.sin(Math.PI * day);
  const minutes = Math.round((5.8 + day * 14.4) * 60);
  const clock = [Math.floor(minutes / 60), minutes % 60].map((n) => String(n).padStart(2, '0'));
  return (
    <svg className="sp" viewBox={VIEW_BOX} aria-hidden="true">
      <rect x="40" y="46" width="400" height="268" rx={outer} className="sp-mat" />
      <rect {...panel} rx={inner} className="sp-ink" />
      <path d="M118 214 A122 104 0 0 1 362 214" className="sp-on-line" opacity="0.28" />
      <path d={`M118 214 A122 104 0 0 1 ${sunX} ${sunY}`} className="sp-on-line" />
      <path d="M96 214 H384" className="sp-on-line" opacity="0.28" />
      <circle cx={sunX} cy={sunY} r="11" className="sp-on" />
      <text x="240" y="198" className="sp-on sp-time" fontSize="50" textAnchor="middle">
        {clock.join(':')}
      </text>
      <text x="104" y="250" className="sp-on" fontSize="19" opacity="0.62">
        05:48
      </text>
      <text x="376" y="250" className="sp-on" fontSize="19" opacity="0.62" textAnchor="end">
        20:12
      </text>
      {revealed && <rect {...panel} rx={ideal} className="sp-guide" />}
    </svg>
  );
}

/** A play button: the triangle's box and its weight have different centres. */
export function AlignmentSpecimen({ value, view, revealed }: EyeSpecimenProps) {
  const r = 132;
  const base = 120;
  const half = 69;
  const left = 240 - base / 2 + value;
  const played = 0.15 + view[0] * 0.7;
  const track = 2 * Math.PI * (r + 17);
  return (
    <svg className="sp" viewBox={VIEW_BOX} aria-hidden="true">
      <circle cx="240" cy="180" r={r + 17} className="sp-line" opacity="0.18" strokeWidth="5" />
      <circle
        cx="240"
        cy="180"
        r={r + 17}
        className="sp-line"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray={`${track * played} ${track}`}
        transform="rotate(-90 240 180)"
      />
      <circle cx="240" cy="180" r={r} className="sp-ink" />
      <path
        d={`M${left} ${180 - half} L${left + base} 180 L${left} ${180 + half} Z`}
        className="sp-on"
        stroke="var(--on-ink)"
        strokeWidth="9"
        strokeLinejoin="round"
      />
      {revealed && (
        <>
          <path d="M240 34 V326 M94 180 H386" className="sp-guide" strokeDasharray="5 5" />
          <circle cx={left + base / 3} cy="180" r="8" className="sp-signal" />
        </>
      )}
    </svg>
  );
}

/** Advance widths of Manrope SemiBold's default, proportional figures, in em. */
const FIGURES: Readonly<Record<string, number>> = {
  '0': 0.642,
  '1': 0.422,
  '2': 0.587,
  '3': 0.572,
  '4': 0.603,
  '5': 0.584,
  '6': 0.622,
  '7': 0.523,
  '8': 0.602,
  '9': 0.622,
  ',': 0.291,
  '.': 0.287,
};
const FULL = 0.642;
const NARROWEST = 100 * (1 - 0.422 / FULL);
const LEDGERS = [
  [1171.1, 948.06, 3111.71, 86.4],
  [2411.17, 718.11, 1190.08, 611.31],
  [817.11, 4111.6, 96.18, 1171.71],
  [1118.11, 60.94, 2711.17, 814.1],
] as const;

export function FiguresSpecimen({ value, view, revealed }: EyeSpecimenProps) {
  const size = 41;
  const right = 436;
  const amounts = LEDGERS[Math.floor(view[0] * LEDGERS.length)] ?? LEDGERS[0];
  const total = amounts.reduce((n, amount) => n + amount, 0);
  const natural = value / NARROWEST;
  const advance = (glyph: string) => {
    const own = FIGURES[glyph] ?? FULL;
    return size * (glyph >= '0' && glyph <= '9' ? lerp(FULL, own, natural) : own);
  };
  const first = 3 + Math.floor(view[1] * 6);
  const row = (amount: number, y: number) => {
    let x = right;
    const text = amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return Array.from(text)
      .reverse()
      .map((glyph, i) => {
        const width = advance(glyph);
        x -= width;
        return (
          // oxlint-disable-next-line react/no-array-index-key -- glyph slots are positional.
          <text key={i} x={x + width / 2} y={y} textAnchor="middle" fontSize={size}>
            {glyph}
          </text>
        );
      });
  };
  // Column edges of true tabular figures: d,ddd.dd counted from the right.
  const digit = FULL * size;
  const point = 0.287 * size;
  const edges = [1, 2, 2, 3, 4, 5].map(
    (n, i) => right - n * digit - (i > 1 ? point : 0) - (i > 5 ? point : 0),
  );
  return (
    <svg className="sp" viewBox={VIEW_BOX} aria-hidden="true">
      {revealed && (
        <path
          d={edges.map((x) => `M${x} 34 V330`).join(' ')}
          className="sp-guide"
          strokeWidth="1.5"
          opacity="0.75"
        />
      )}
      <g className="sp-ink sp-figures">
        {amounts.map((amount, i) => (
          <g key={amount}>
            <text x="44" y={76 + i * 55} fontSize="23" opacity="0.56">
              {String(first + i * 5).padStart(2, '0')}.03
            </text>
            {row(amount, 78 + i * 55)}
          </g>
        ))}
        <rect x="44" y="266" width="392" height="2.5" />
        {row(total, 316)}
      </g>
    </svg>
  );
}

/** Body text whose grey is solved for an exact APCA contrast against the page. */
export function ContrastSpecimen({ value, sample, dark }: EyeSpecimenProps) {
  const page: RGB = dark ? [19 / 255, 20 / 255, 23 / 255] : [1, 1, 1];
  const surface = apcaY(page);
  let low = dark ? 0.08 : 0;
  let high = 1;
  for (let i = 0; i < 18; i++) {
    const mid = (low + high) / 2;
    const reached = Math.abs(apcaContrast(apcaY([mid, mid, mid]), surface)) >= value;
    if (reached === dark) high = mid;
    else low = mid;
  }
  return (
    <div className="sp-page" aria-hidden="true">
      <b>{sample.heading}</b>
      <p style={{ color: SRGB.css([low, low, low]) }}>{sample.text}</p>
    </div>
  );
}

const TRAINS = [
  ['Wien Hbf', 'Trieste C.le', '22:04', 7, 12, 41],
  ['Porto Campanhã', 'Vigo', '08:13', 3, 5, 62],
  ['København H', 'Malmö C', '17:35', 6, 9, 18],
] as const;

/** A night-train ticket. Only the size ratio changes; weight and ink never do. */
export function HierarchySpecimen({ value, view, sample }: EyeSpecimenProps) {
  const [from, to, time, platform, coach, seat] =
    TRAINS[Math.floor(view[0] * TRAINS.length)] ?? TRAINS[0];
  const small = 22;
  const large = small * value;
  const block = small + 30 + large * 0.73 + 34 + small;
  const top = 180 - block / 2 + small * 0.8;
  const middle = top + 30 + large * 0.73;
  const columns = [
    [sample.platform, platform],
    [sample.coach, coach],
    [sample.seat, seat],
  ] as const;
  return (
    <svg className="sp" viewBox={VIEW_BOX} aria-hidden="true">
      <path
        d="M52 44 H428 A18 18 0 0 1 446 62 V222 A16 16 0 0 0 446 254 V298 A18 18 0 0 1 428 316 H52 A18 18 0 0 1 34 298 V254 A16 16 0 0 0 34 222 V62 A18 18 0 0 1 52 44 Z"
        className="sp-mat"
      />
      <g className="sp-ink" fontWeight="700" fontSize={small}>
        <text x="66" y={top}>
          {from} – {to}
        </text>
        <text x={66 - large * 0.045} y={middle} fontSize={large} className="sp-time">
          {time}
        </text>
        <text x="66" y={middle + 34 + small * 0.8}>
          {columns.map(([label, n], i) => (
            <tspan key={label} dx={i ? 24 : 0}>
              {label} {n}
            </tspan>
          ))}
        </text>
      </g>
    </svg>
  );
}

const FILES = [
  ['harbour.glb', '18.4'],
  ['lamp-02.glb', '6.1'],
  ['night-train.wav', '42.0'],
  ['pier.png', '2.7'],
  ['tide-table.csv', '0.3'],
  ['oak-table.glb', '11.9'],
  ['slate.png', '1.8'],
] as const;

const tone = (l: number, c = 0.006) => SRGB.css(oklch(l, c, 265));

/** An export menu over a dark file list; only the menu's lightness changes. */
export function ElevationSpecimen({ value, view }: EyeSpecimenProps) {
  const page = 0.195;
  const x = 176 + Math.round(view[0] * 44);
  const y = 74 + Math.round(view[1] * 26);
  const chosen = Math.floor(view[2] * 4);
  return (
    <div className="sp-fill" style={{ background: tone(page) }}>
      <svg className="sp" viewBox={VIEW_BOX} aria-hidden="true">
        {FILES.map(([name, size], i) => (
          <g key={name} fill={tone(0.62)} fontSize="19" fontWeight="600">
            <text x="34" y={48 + i * 47}>
              {name}
            </text>
            <text x="446" y={48 + i * 47} textAnchor="end">
              {size}
            </text>
            <rect x="34" y={63 + i * 47} width="412" height="1" fill={tone(0.27)} />
          </g>
        ))}
        <rect x={x} y={y} width="206" height="212" rx="16" fill={tone(page + value / 100, 0.008)} />
        {['PNG', 'SVG', 'WebP', 'PDF'].map((format, i) => (
          <g key={format} fill={tone(0.95)} fontSize="21" fontWeight="600">
            <text x={x + 24} y={y + 42 + i * 48}>
              {format}
            </text>
            {i === chosen && (
              <path
                d={`M${x + 160} ${y + 35 + i * 48} l6 7 l12 -14`}
                fill="none"
                stroke={tone(0.95)}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}

/** Hue and how far HSL's "same lightness" really lands from the average, in OKLCH L. */
const LINES = [
  [28, -0.03],
  [80, 0.27],
  [152, 0.17],
  [262, -0.2],
  [325, 0.05],
] as const;
/** Each route starts at the bullet that carries its number. */
const ROUTES = [
  [34, 92, 'H182 L262 172 H458'],
  [286, 34, 'V100 L118 268 H22'],
  [446, 84, 'H352 L214 222 V338'],
  [104, 34, 'V144 L228 268 H458'],
  [34, 180, 'H176 L334 338'],
] as const;
const STATIONS = [
  [92, 92],
  [152, 92],
  [222, 132],
  [340, 172],
  [410, 172],
  [52, 268],
  [162, 224],
  [286, 80],
  [382, 84],
  [304, 132],
  [214, 304],
  [104, 86],
  [350, 268],
  [418, 268],
  [98, 180],
  [262, 266],
  [296, 300],
] as const;
const CHANGES = [
  [246, 156],
  [180, 220],
] as const;

/** A metro map in five hues that either share one lightness or keep HSL's uneven ones. */
export function ColorSpecimen({ value, view, dark }: EyeSpecimenProps) {
  const base = dark ? 0.67 : 0.63;
  const turn = Math.floor(view[0] * LINES.length);
  return (
    <svg className="sp" viewBox={VIEW_BOX} aria-hidden="true">
      {ROUTES.map(([x, y, path], i) => {
        const [hue, uneven] = LINES[(i + turn) % LINES.length] ?? LINES[0];
        const light = Math.min(0.97, Math.max(0.24, base + (uneven * value) / 100));
        const color = SRGB.css(oklch(light, 0.145, hue));
        return (
          <g key={path}>
            <path
              d={`M${x} ${y} ${path}`}
              fill="none"
              stroke={color}
              strokeWidth="15"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx={x} cy={y} r="22" fill={color} />
            <text x={x} y={y + 10} fill="#fff" fontSize="28" fontWeight="800" textAnchor="middle">
              {i + 1}
            </text>
          </g>
        );
      })}
      {STATIONS.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="4.2" fill="#fff" />
      ))}
      {CHANGES.map(([x, y]) => (
        <circle
          key={x}
          cx={x}
          cy={y}
          r="12"
          className="sp-mat"
          stroke="var(--ink)"
          strokeWidth="4"
        />
      ))}
    </svg>
  );
}
