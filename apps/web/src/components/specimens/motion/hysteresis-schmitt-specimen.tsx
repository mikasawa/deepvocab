import { memo, useEffect, useRef, useState, type RefObject } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { useTicker } from '../design/thinking-hooks';
import { Slider } from '../shared/controls';
import { SplitStage } from '../shared/split-stage';
import { lerp, mix } from '../shared/time-kit';
import type { StageCopy } from '../shared/time-stage';
import { DAY, daylight, LAMPS, street } from './hysteresis';
// oxlint-disable-next-line import/no-unassigned-import -- Vite injects this stylesheet.
import './hysteresis.css';

interface Copy {
  one: string;
  two: string;
  gap: string;
}

const COPY: StageCopy<Copy> = {
  en: { one: 'One threshold', two: 'Two thresholds', gap: 'Gap between on and off' },
  ru: { one: 'Один порог', two: 'Два порога', gap: 'Зазор между «вкл» и «выкл»' },
  zh: { one: '一个阈值', two: '两个阈值', gap: '开与关之间的间隔' },
  ja: { one: 'しきい値が1つ', two: 'しきい値が2つ', gap: '点灯と消灯の間隔' },
  es: { one: 'Un umbral', two: 'Dos umbrales', gap: 'Distancia entre encender y apagar' },
  ko: { one: '기준점 하나', two: '기준점 둘', gap: '켜짐과 꺼짐 사이 간격' },
  fr: { one: 'Un seul seuil', two: 'Deux seuils', gap: 'Écart entre allumer et éteindre' },
  de: { one: 'Eine Schwelle', two: 'Zwei Schwellen', gap: 'Abstand zwischen An und Aus' },
};

/** Night, the moment lamps change, day. */
const TONES = {
  sky: ['#10182e', '#51577f', '#a9c9dc'],
  sun: ['#c4785a', '#f0a077', '#fff3cf'],
  far: ['#17213b', '#454c72', '#8badc3'],
  wall: ['#0d1428', '#2b3254', '#56708c'],
  pane: ['#18223d', '#3d4569', '#7e99b2'],
  road: ['#0a0f1f', '#1e2440', '#3f556f'],
  post: ['#05080f', '#0e1224', '#1d2b3e'],
} as const;

const between = ([night, change, day]: readonly [string, string, string], light: number) =>
  light < 0.5 ? mix(night, change, light * 2) : mix(change, day, light * 2 - 1);

export function HysteresisSchmittSpecimen(props: SpecimenProps) {
  const copy = COPY[props.locale];
  const [gap, setGap] = useState(60);
  const before = useRef<SVGSVGElement>(null);
  const after = useRef<SVGSVGElement>(null);
  const [town] = useState(street);
  const time = useRef({ now: 0, next: 0, shown: -1 });

  function show(light: number) {
    for (const [picture, kind] of [
      [before.current, 'single'],
      [after.current, 'double'],
    ] as const) {
      if (!picture) continue;
      picture
        .querySelectorAll('.dusk-lamp')
        .forEach((lamp, i) => lamp.toggleAttribute('data-on', town.lamps[i]?.[kind]));
      // The sky changes too slowly to be painted again on every frame.
      if (Math.abs(light - time.current.shown) < 0.003) continue;
      for (const [name, tones] of Object.entries(TONES))
        picture.style.setProperty(`--${name}`, between(tones, light));
      picture.style.setProperty('--sun-y', `${lerp(700, 60, light).toFixed(1)}px`);
    }
    if (Math.abs(light - time.current.shown) >= 0.003) time.current.shown = light;
  }

  const wake = useTicker((dt, still) => {
    const t = time.current;
    t.now = still ? 0.4 : (t.now + dt) % (DAY * 100);
    const light = daylight(t.now);
    if (still) for (let i = 0; i < 4; i++) town.next(light, gap / 200);
    else if ((t.next -= dt) <= 0) {
      t.next += town.pause;
      town.next(light, gap / 200);
    } else return true;
    show(light);
    return true;
  }, props.paused);
  // Without motion a new gap has to be tried out at once.
  useEffect(() => {
    if (gap >= 0) wake();
  }, [gap, wake]);

  return (
    <SplitStage
      {...props}
      domain="motion"
      beforeLabel={copy.one}
      afterLabel={copy.two}
      before={<Street picture={before} />}
      after={<Street picture={after} />}
      tuning={
        <Slider
          title={copy.gap}
          min={0}
          max={100}
          step={5}
          value={gap}
          display={`${gap} %`}
          set={setGap}
        />
      }
    />
  );
}

/** Left edge, width and height of each house, and whether its roof is pitched. */
const HOUSES = [
  [-20, 250, 330, false],
  [230, 210, 410, true],
  [440, 270, 300, true],
  [710, 220, 440, false],
  [930, 260, 340, true],
  [1190, 200, 460, true],
  [1390, 290, 320, false],
  [1680, 220, 400, true],
] as const;
const GROUND = 740;

/** Drawn once; the ticker changes only its colours and which lamps are on. */
const Street = memo(function Street({ picture }: { picture: RefObject<SVGSVGElement | null> }) {
  return (
    <svg
      ref={picture}
      className="dusk"
      viewBox="0 0 1860 846"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <path fill="var(--sky)" d="M-400-900h2660v1800H-400z" />
      <circle
        cx="1010"
        r="92"
        fill="var(--sun)"
        style={{ transform: 'translateY(var(--sun-y))' }}
      />
      <path
        fill="var(--far)"
        d="M0 760V430h120v-60h90v90h110V340h70v-60h40v60h60v130h150V390h130v60h90V320h110v90h120V280h50l30-70 30 70h50v150h140v-70h120v90h110V350h130v110h110v300z"
      />
      {HOUSES.map(([x, wide, tall, pitched]) => {
        const top = GROUND - tall;
        const columns = Math.round(wide / 72);
        const rows = Math.floor((tall - 130) / 92);
        const step = wide / columns;
        return (
          <g key={x}>
            <path
              fill="var(--wall)"
              d={`M${x} ${GROUND}V${top}${pitched ? `l${wide / 2}-84 ${wide / 2} 84` : `h${wide}`}V${GROUND}z`}
            />
            <path
              fill="var(--pane)"
              d={Array.from({ length: rows * columns }, (_, i) => {
                const px = x + step * (i % columns) + step / 2 - 17;
                return `M${px} ${top + 38 + Math.floor(i / columns) * 92}h34v52h-34z`;
              }).join('')}
            />
          </g>
        );
      })}
      <path fill="var(--road)" d={`M-400 ${GROUND}h2660v200H-400z`} />
      {Array.from({ length: LAMPS }, (_, i) => (
        <g className="dusk-lamp" key={i} transform={`translate(${155 + i * 310} ${GROUND + 34})`}>
          <g className="light" fill="#ffbe55">
            <path opacity="0.24" d="M-26-520h52L150 0h-300z" />
            <ellipse opacity="0.75" rx="150" ry="17" />
          </g>
          <path
            fill="var(--post)"
            d="M-7-490H7l3 440h8v26h8V0h-52v-24h8v-26h8zM-34-600 0-632l34 32v10h-68zM-24-500h48l6 14h-60z"
          />
          <path fill="var(--pane)" d="M-28-590h56l-8 90h-40z" />
          <path className="bulb" fill="#ffe3a3" d="M-28-590h56l-8 90h-40z" />
        </g>
      ))}
    </svg>
  );
});
