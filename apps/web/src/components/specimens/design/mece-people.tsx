import { memo, type ReactNode } from 'react';

interface FigureProps {
  age: number;
  /** Which of the hand-drawn variations to use. */
  look: number;
  /** Height in pixels; the feet stand on 0,0. */
  h: number;
  /** Extra thickness, for the halo behind a figure and for hollow outlines. */
  grow: number;
  color: string;
}

/** Isotype-style figure with proportions that change with age. */
const Figure = memo(function Figure({ age, look, h, grow, color }: FigureProps) {
  const child = Math.max(0, Math.min(1, (18 - age) / 16));
  const old = Math.max(0, Math.min(1, (age - 64) / 16));
  const r = h * (0.076 + 0.055 * child);
  const top = -h + r * 2 + h * 0.022;
  const hip = -h * (0.47 - 0.09 * child);
  const shoulder = h * (0.112 + 0.022 * child);
  const waist = h * (0.078 + 0.03 * child);
  const leg = h * (0.074 + 0.022 * child);
  const arm = h * (0.05 + 0.012 * child);
  const dress = look % 3 === 1;
  const hem = hip * (dress ? 0.55 : 1);
  const hemHalf = dress ? shoulder * 1.32 : waist;
  const hand = hip * (look % 4 === 2 ? 1.28 : 0.98);
  const reach = look % 4 === 2 ? shoulder * 1.62 : shoulder * 1.2;
  const lean = old * 7;
  const stroke = {
    stroke: color,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };
  const hair: ReactNode =
    look % 5 === 1 ? (
      <circle cx={-r * 0.95} cy={-h + r * 0.75} r={r * 0.42 + grow} />
    ) : look % 5 === 3 && age > 9 && age < 70 ? (
      <path
        d={`M${-r * 0.98} ${-h + r} L${-r * 1.02} ${-h + r * 2.5} L${r * 0.1} ${-h + r * 2.2} Z`}
        stroke={color}
        strokeWidth={r * 0.3 + grow * 2}
        strokeLinejoin="round"
      />
    ) : look % 5 === 4 ? (
      <path
        d={`M${-r * 1.02} ${-h + r * 0.62} L${r * 1.5} ${-h + r * 0.62}`}
        stroke={color}
        strokeWidth={r * 0.26 + grow * 2}
        strokeLinecap="round"
      />
    ) : null;
  return (
    <g fill={color}>
      <g {...stroke} strokeWidth={leg + grow * 2}>
        <line x1={-leg * 0.58} y1={hip} x2={-leg * 0.72} y2={-leg / 2} />
        <line x1={leg * 0.58} y1={hip} x2={leg * 0.72} y2={-leg / 2} />
      </g>
      {old > 0.3 && (
        <path
          {...stroke}
          strokeWidth={h * 0.024 + grow * 2}
          d={`M${shoulder * 1.75} ${-h * 0.45} L${shoulder * 1.95} ${-h * 0.012}`}
        />
      )}
      <g transform={`rotate(${lean} 0 ${hip})`}>
        <path
          d={`M${-shoulder + arm * 0.6} ${top + arm * 0.7} L${shoulder - arm * 0.6} ${top + arm * 0.7} L${hemHalf - leg * 0.2} ${hem} L${-hemHalf + leg * 0.2} ${hem} Z`}
          stroke={color}
          strokeWidth={arm * 1.3 + grow * 2}
          strokeLinejoin="round"
        />
        <g {...stroke} strokeWidth={arm + grow * 2}>
          <path d={`M${-shoulder} ${top + arm * 0.8} L${-reach} ${hand}`} />
          <path
            d={
              old > 0.3
                ? `M${shoulder} ${top + arm * 0.8} L${shoulder * 1.5} ${-h * 0.46}`
                : `M${shoulder} ${top + arm * 0.8} L${reach} ${hand}`
            }
          />
        </g>
        <circle cx={r * 0.06} cy={-h + r} r={r + grow} />
        {hair}
      </g>
    </g>
  );
});

export interface PersonProps {
  age: number;
  look: number;
  h: number;
  /** Colours of the groups this person belongs to, in order. Empty means none. */
  colors: readonly string[];
  halo: string;
}

/** Solid in their group's colour, split when they have two, hollow when they have none. */
export const Person = memo(function Person({ age, look, h, colors, halo }: PersonProps) {
  const shape = { age, look, h };
  if (colors.length === 0)
    return (
      <>
        <Figure {...shape} grow={h * 0.0075} color="var(--dv-ink)" />
        <Figure {...shape} grow={0} color={halo} />
      </>
    );
  return (
    <>
      <Figure {...shape} grow={h * 0.006} color={halo} />
      {colors.length === 1 ? (
        <Figure {...shape} grow={0} color={colors[0] ?? ''} />
      ) : (
        <>
          <g clipPath="url(#mece-left)">
            <Figure {...shape} grow={0} color={colors[0] ?? ''} />
          </g>
          <g clipPath="url(#mece-right)">
            <Figure {...shape} grow={0} color={colors[1] ?? ''} />
          </g>
        </>
      )}
    </>
  );
});
