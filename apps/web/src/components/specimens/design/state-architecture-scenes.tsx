import {
  HOG,
  LANE,
  LANES,
  PATCH,
  PITCH,
  lanesAt,
  spotAt,
  type Answer,
} from './state-architecture-model';

/** The same picture every time. */
function chance(seed: number) {
  let n = seed;
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}
const f = (n: number) => n.toFixed(1);

// ─── From above: the pitch, what is cut, the mower and the hedgehog ────────

const DOWN = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2;
  const b = a + Math.PI / 12;
  const c = a - Math.PI / 12;
  return `${i ? 'L' : 'M'}${f(1.6 * Math.cos(c))} ${f(2 * Math.sin(c))}L${f(2.3 * Math.cos(a))} ${f(2.8 * Math.sin(a))}L${f(1.6 * Math.cos(b))} ${f(2 * Math.sin(b))}`;
}).join('');

interface PitchProps {
  s: number;
  answer: Answer;
  /** Whether the hedgehog is on the pitch, and whether the mower has gone round it. */
  hog: boolean;
  round: boolean;
  night?: boolean;
  /** Standing on its short side. */
  tall?: boolean;
}

export function Pitch({ s, answer, hog, round, night, tall }: PitchProps) {
  const mower = spotAt(s, answer);
  return (
    <svg
      className="sa-pitch"
      viewBox={tall ? '-75 -4 82 113' : '-4 -7 113 82'}
      data-night={night || undefined}
      aria-hidden="true"
    >
      <g transform={tall ? 'rotate(90)' : undefined}>
        <rect className="sa-long" width={PITCH.w} height={PITCH.h} />
        {lanesAt(s).map(({ up, cut }, i) => (
          <rect
            key={i}
            className={up ? 'sa-up' : 'sa-down'}
            x={i * LANE}
            y={up ? PITCH.h - cut : 0}
            width={LANE + (i < LANES - 1 && cut >= PITCH.h ? 0.05 : 0)}
            height={cut}
          />
        ))}
        {round && <circle className="sa-long" cx={HOG.x} cy={HOG.y} r={PATCH} />}
        <path
          className="sa-lines"
          d="M0 0h105v68H0zM52.5 0v68M43.3 34a9.2 9.2 0 1 0 18.4 0a9.2 9.2 0 1 0-18.4 0M0 13.8h16.5v40.4H0M0 24.8h5.5v18.4H0M105 13.8H88.5v40.4H105M105 24.8h-5.5v18.4h5.5M16.5 26.7a9.2 9.2 0 0 1 0 14.6M88.5 26.7a9.2 9.2 0 0 0 0 14.6M0 30.3h-2.4v7.4H0M105 30.3h2.4v7.4H105"
        />
        {hog && (
          <g className="sa-hog-top" transform={`translate(${HOG.x} ${HOG.y})`}>
            <ellipse cx={0} cy={2.6} rx={1} ry={1.5} />
            <path d={DOWN} />
          </g>
        )}
        <g transform={`translate(${f(mower.x)} ${f(mower.y)}) rotate(${f(mower.turn)})`}>
          {night && <path className="sa-cone" d="M-1.2-3.4L-9-24Q0-29 9-24L1.2-3.4z" />}
          <rect className="sa-wheel" x={-3.3} y={-0.6} width={6.6} height={3.4} rx={0.7} />
          <path
            className="sa-shell"
            d="M-2.5 3.6V-1.4Q-2.5-4 0-4T2.5-1.4V3.6Q2.5 4.4 1.7 4.4H-1.7Q-2.5 4.4-2.5 3.6z"
          />
          <path className="sa-wheel" d="M-1.3.4h2.6v1.7h-2.6z" />
        </g>
      </g>
    </svg>
  );
}

// ─── From the side: the mower, the hedgehog and the grass ───────────────────

/** The mower stands on y = 0 and looks to the right; about 430 long. */
function Mower({ awake }: { awake: boolean }) {
  return (
    <g>
      <path className="sa-under" d="M-186-96H168L176-34Q176-24 166-24H-186z" />
      <path
        className="sa-shell"
        d="M-214-92V-168Q-214-206-176-214C-120-226-52-230-4-218C70-198 158-150 196-104Q206-90 200-74Q196-62 182-62H-184Q-214-62-214-92z"
      />
      <path
        className="sa-lid"
        d="M-172-214C-120-226-52-230-4-218C50-203 112-172 156-140H-30Q-54-140-68-158Q-84-180-112-180H-196Q-206-206-172-214z"
      />
      <rect className="sa-stop" x={-150} y={-238} width={52} height={22} rx={9} />
      <path className="sa-seam" d="M-30-140L-52-62" />
      <path
        className={awake ? 'sa-lamp' : 'sa-lamp-off'}
        d="M160-134Q190-114 199-92L178-90Q164-112 144-128z"
      />
      <g className="sa-tyre">
        <circle cx={-116} cy={-84} r={84} />
        <circle className="sa-rim" cx={-116} cy={-84} r={46} />
        <circle cx={-116} cy={-84} r={15} />
        <circle cx={128} cy={-36} r={36} />
        <circle className="sa-rim" cx={128} cy={-36} r={14} />
      </g>
    </g>
  );
}

const TONES = 4;
/**
 * The coat of the hedgehog. The body stands on y = 0 and looks to the left; spines grow
 * all over the dome behind the face, lie back from the brow and are lit by how much their
 * place faces the lamp in front.
 */
const SPINES = (() => {
  const random = chance(11);
  const spines: { far: number; tone: number; d: string }[] = [];
  for (let row = 0; row < 15; row++)
    for (let column = 0; column < 27; column++) {
      const x = -128 + (column + (row % 2) / 2 + (random() - 0.5) * 0.7) * 12.4;
      const y = -212 + (row + (random() - 0.5) * 0.7) * 13.4;
      const across = (x - 32) / 160;
      const up = (y + 66) / (y < -66 ? 148 : 74);
      if (across ** 2 + up ** 2 > 1 || x < -84 + (y + 150) * 0.72) continue;
      const far = Math.hypot(x + 104, y + 34);
      const lean = Math.atan2(y + 34, x + 104) + 0.12 + (random() - 0.5) * 0.36;
      const long = Math.min(58, 24 + far * 0.17) * (0.85 + random() * 0.35);
      const tip = { x: x + Math.cos(lean) * long, y: y + Math.sin(lean) * long };
      const nx = Math.sin(lean) * 5;
      const ny = -Math.cos(lean) * 5;
      const facing = 0.5 - 0.62 * across - 0.26 * up + (random() - 0.5) * 0.42;
      spines.push({
        far,
        tone: Math.max(0, Math.min(TONES - 1, Math.floor((1 - facing) * TONES))),
        d: `M${f(x + nx)} ${f(y + ny)}L${f(tip.x)} ${f(tip.y)}L${f(x - nx)} ${f(y - ny)}z`,
      });
    }
  // Those near the brow lie over the roots of those behind them.
  spines.sort((a, b) => b.far - a.far);
  const runs: { tone: number; d: string }[] = [];
  for (const { tone, d } of spines) {
    const last = runs[runs.length - 1];
    if (last?.tone === tone) last.d += d;
    else runs.push({ tone, d });
  }
  return runs;
})();

function Hedgehog() {
  return (
    <g className="sa-hog">
      <path
        className="sa-foot"
        d="M-86-14q-22 2-24 14h44v-16zM-20-14q-20 2-22 14h44v-16zM116-14q-20 2-22 14h44v-16z"
      />
      <path
        className="sa-coat"
        d="M-126-66C-120-160-50-214 34-212C122-210 190-150 190-66C190-26 160-8 110-8H-60C-96-8-124-30-126-66z"
      />
      <path
        className="sa-face"
        d="M-88-150C-122-140-140-108-154-84C-166-66-190-58-204-50C-214-44-212-32-202-29C-176-22-150-10-106-9H-10C10-40-10-130-88-150z"
      />
      <path className="sa-belly" d="M-106-9C-140-11-164-20-184-25C-150-34-100-46-20-40L-10-9z" />
      {SPINES.map(({ tone, d }, i) => (
        <path key={i} className={`sa-spine${tone}`} d={d} />
      ))}
      <path className="sa-ear" d="M-96-128q-4-34 24-36q28 2 22 34q-6 24-26 20q-16-2-20-18z" />
      <path className="sa-ear-in" d="M-86-128q-2-22 14-23q16 2 13 22q-4 14-15 12q-10-2-12-11z" />
      <g className="sa-eye">
        <circle cx={-131} cy={-80} r={10.5} />
        <circle className="sa-glint" cx={-135} cy={-84} r={3.6} />
      </g>
      <ellipse className="sa-nose" cx={-205} cy={-43} rx={12} ry={10.5} />
      <path className="sa-smile" d="M-192-31q14 9 34 4" />
    </g>
  );
}

/** Blades along a line, in one path. */
function blades(seed: number, from: number, to: number, y: number, tall: number, step: number) {
  const random = chance(seed);
  let d = '';
  for (let x = from; x < to; x += step * (0.6 + random() * 0.8)) {
    const h = tall * (0.55 + random() * 0.6);
    const lean = (random() - 0.45) * tall * 0.55;
    const w = step * 0.42;
    d += `M${f(x - w)} ${y}Q${f(x)} ${f(y - h * 0.6)} ${f(x + lean)} ${f(y - h)}Q${f(x + w)} ${f(y - h * 0.5)} ${f(x + w)} ${y}z`;
  }
  return d;
}
/** Behind the mower the grass is short, in front of it long. */
const GRASS = {
  back: blades(3, -10, 1010, 628, 44, 11),
  shortBack: blades(4, -10, 390, 634, 13, 9),
  lit: blades(5, 384, 1010, 668, 50, 12),
  short: blades(6, -10, 392, 668, 15, 9),
  front: blades(7, -10, 1010, 735, 64, 15),
  dark: blades(8, -10, 1010, 800, 78, 19),
};
const STARS = (() => {
  const random = chance(21);
  return Array.from({ length: 46 }, () => [
    random() * 1000,
    random() * 350,
    1 + random() * 1.7,
    // Not behind the question.
  ]).filter(([x = 0, y = 0]) => y > 270 || x > 900);
})();

/** The question: the mower has stopped, and this is why. */
export function NightScene({ leaving }: { leaving: boolean }) {
  return (
    <svg
      className="sa-scene sa-night"
      viewBox="0 0 1000 900"
      preserveAspectRatio="xMidYMid slice"
      data-leaving={leaving || undefined}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sa-beam" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#ffefb8" stopOpacity="0.72" />
          <stop offset="0.45" stopColor="#ffe9a6" stopOpacity="0.27" />
          <stop offset="1" stopColor="#ffe9a6" stopOpacity="0.04" />
        </linearGradient>
      </defs>
      {STARS.map(([x = 0, y = 0, r], i) => (
        <circle key={i} className="sa-star" cx={x} cy={y} r={r} />
      ))}
      <path
        className="sa-hill"
        d="M0 440C120 372 250 392 380 412S640 356 780 372S940 410 1000 384V640H0z"
      />
      <path
        className="sa-trees"
        d="M0 470V436q18-26 40-10q16-40 48-14q22-22 44 6q26-14 40 12q30-16 52 8q40-10 70 10q60-14 110 4q90-10 160 0q50-20 80-6q20-34 52-14q22-36 58-8q26-20 46 8q30-26 60-4q24-24 50-2q24-20 60-2L1010 438V480H0z"
      />
      <path
        className="sa-mast"
        d="M446 446V214M430 214h32v-26h-32zM955 446V262M943 262h24v-20h-24z"
      />
      <rect className="sa-ground" y={462} width={1000} height={440} />
      <path className="sa-chalk" d="M392 494L1000 476V482L392 502z" />
      <g className="sa-goal">
        <path
          className="sa-net"
          d="M452 392l12 74M476 388v78M500 388v78M524 388v78M548 388v78M572 388v78M596 392l-10 74M446 404h156M448 422h152M450 440h148"
        />
        <path d="M444 476V384H604V476" />
      </g>
      <path className="sa-uncut" d="M0 516C300 500 720 498 1010 506V910H318L392 640H0z" />
      <path
        className="sa-pool"
        d="M392 652C480 596 760 572 1010 586V716C760 724 520 712 392 668z"
      />
      <path className="sa-back" d={GRASS.back} />
      <path className="sa-short" d={GRASS.shortBack} />
      <path d="M336 526L1010 318V720C760 716 540 690 364 578z" fill="url(#sa-beam)" />
      <path
        className="sa-shade"
        d="M640 662C760 640 900 634 1010 640V690C880 694 740 690 640 670z"
      />
      <g transform="translate(168 664)">
        <Mower awake />
      </g>
      <g transform="translate(742 664)">
        <g className="sa-walk">
          <Hedgehog />
        </g>
      </g>
      <path className="sa-short" d={GRASS.short} />
      <path className="sa-lit" d={GRASS.lit} />
      <path className="sa-front" d={GRASS.front} />
      <rect className="sa-front" y={734} width={1000} height={180} />
      <path className="sa-dark" d={GRASS.dark} />
      <rect className="sa-dark" y={799} width={1000} height={110} />
    </svg>
  );
}

// ─── The morning after ──────────────────────────────────────────────────────

const EYE = { x: 560, y: 470, high: 4, far: 900 };
/** A point of the ground: metres to the right of the touchline, metres away. */
const ground = (x: number, z: number) =>
  `${f(EYE.x + ((x - 1.6) * EYE.far) / z)} ${f(EYE.y + (EYE.high * EYE.far) / z)}`;
const quad = (x1: number, x2: number, near: number, far: number) =>
  `M${ground(x1, near)}L${ground(x2, near)}L${ground(x2, far)}L${ground(x1, far)}z`;
const GOAL_LINE = 34;
const BANDS = [7, 10, 14, 19, 25.5, GOAL_LINE];
const post = (x: number) => {
  const foot = EYE.y + (EYE.high * EYE.far) / GOAL_LINE;
  return {
    x: EYE.x + ((x - 1.6) * EYE.far) / GOAL_LINE,
    foot,
    top: foot - (2.4 * EYE.far) / GOAL_LINE,
  };
};
const LEFT = post(-14.5);
const RIGHT = post(-8);

/** Nothing to do: the pitch in the first sun, and the mower on its plate. */
export function MorningScene({ hog }: { hog: boolean }) {
  return (
    <svg
      className="sa-scene sa-morning"
      viewBox="0 0 1000 900"
      preserveAspectRatio="xMaxYMax slice"
      aria-hidden="true"
    >
      <circle className="sa-sun" cx={792} cy={410} r={74} />
      <path className="sa-hill" d="M0 452C140 396 260 380 420 414S700 440 1000 372V560H0z" />
      <path className="sa-hill2" d="M0 486C200 440 420 470 560 462S860 430 1000 446V580H0z" />
      <path
        className="sa-trees"
        d="M0 560V500q20-46 58-26q22-50 66-20q38-30 62 14q36-16 54 16q40-14 64 14q46-6 70 6h520q18-30 46-16q26-28 60-2V560z"
      />
      <rect className="sa-ground" y={540} width={1000} height={370} />
      {BANDS.slice(1).map((far, i) => (
        <path
          key={far}
          className={i % 2 ? 'sa-down' : 'sa-up'}
          d={quad(-40, 0, BANDS[i] ?? 7, far)}
        />
      ))}
      <path
        className="sa-chalk"
        d={`${quad(-40, 0.12, GOAL_LINE, GOAL_LINE - 0.35)}${quad(-0.12, 0, 7, GOAL_LINE)}${quad(-17.5, -5, 28.3, 28)}${quad(-5.12, -5, 28, GOAL_LINE)}`}
      />
      <g className="sa-goal">
        <path
          className="sa-net"
          d={Array.from({ length: 13 }, (_, i) => {
            const x = LEFT.x + ((RIGHT.x - LEFT.x) * i) / 12;
            return `M${f(x)} ${f(LEFT.top)}V${f(LEFT.foot - 6)}`;
          }).join('')}
        />
        <path d={`M${f(LEFT.x)} ${f(LEFT.foot)}V${f(LEFT.top)}H${f(RIGHT.x)}V${f(RIGHT.foot)}`} />
      </g>
      <g transform={`translate(${ground(0, GOAL_LINE)})`} className="sa-flag">
        <path d="M0 0V-46" />
        <path d="M0-46L28-37L0-28z" />
      </g>
      <g transform="translate(840 806)">
        <path className="sa-cast" d="M-150 4H128L40 34H-250z" />
        <path
          className="sa-dock"
          d="M-132-4H128L142 16H-146zM96-4V-118Q96-128 106-128H122Q132-128 132-118V-4z"
        />
        <g transform="translate(0 -4) scale(.52)">
          <Mower awake={false} />
        </g>
      </g>
      {hog && (
        <g transform="translate(352 742) scale(.2)">
          <Hedgehog />
        </g>
      )}
    </svg>
  );
}
