import { useState } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { SplitStage } from '../shared/split-stage';
import type { StageCopy } from '../shared/time-stage';
import { oklch, sample, SRGB, type RGB } from './color-math';
// oxlint-disable-next-line import/no-unassigned-import -- Vite injects this stylesheet.
import './oklch-color.css';

interface Copy {
  gray: string;
  /** In the order of `HUES`. */
  events: readonly [string, string, string, string, string, string];
}

const COPY: StageCopy<Copy> = {
  en: {
    gray: 'See it without color',
    events: ['Dentist', 'Lunch', 'Garden', 'Swimming', 'Work', 'Piano'],
  },
  ru: {
    gray: 'Посмотреть без цвета',
    events: ['Врач', 'Обед', 'Дача', 'Бассейн', 'Работа', 'Пианино'],
  },
  zh: { gray: '去掉颜色看看', events: ['牙医', '午饭', '园艺', '游泳', '工作', '钢琴'] },
  ja: {
    gray: '色をなくして見る',
    events: ['歯医者', 'ランチ', '庭いじり', '水泳', '仕事', 'ピアノ'],
  },
  es: {
    gray: 'Verlo sin color',
    events: ['Dentista', 'Comida', 'Jardín', 'Piscina', 'Trabajo', 'Piano'],
  },
  ko: { gray: '색 없이 보기', events: ['치과', '점심', '텃밭', '수영', '업무', '피아노'] },
  fr: {
    gray: 'Voir sans couleur',
    events: ['Dentiste', 'Déjeuner', 'Jardin', 'Piscine', 'Travail', 'Piano'],
  },
  de: {
    gray: 'Ohne Farbe ansehen',
    events: ['Zahnarzt', 'Essen', 'Garten', 'Schwimmen', 'Arbeit', 'Klavier'],
  },
};

/** Red, yellow, green, cyan, blue, purple: the same six as each colour space counts its circle. */
const HUES = [
  [2, 22],
  [55, 92],
  [125, 148],
  [180, 205],
  [240, 264],
  [292, 312],
] as const;
/** One lightness number for all six. */
const PALETTES: Record<'hsl' | 'oklch', RGB[]> = {
  hsl: HUES.map(([hue]) => SRGB.hsl(hue, 0.85, 0.5)),
  oklch: HUES.map(([, hue]) => oklch(0.62, 0.17, hue)),
};

const FIRST_HOUR = 9;
const HOURS = 9;
/** For each day from Monday: which event, when it starts, how long it takes. */
const WEEK: readonly (readonly (readonly [number, number, number])[])[] = [
  [
    [4, 9.25, 2.5],
    [1, 12, 1.25],
    [5, 13.5, 1.5],
    [3, 15.5, 2.25],
  ],
  [
    [0, 9.25, 1.5],
    [2, 11, 2.5],
    [4, 14, 3.75],
  ],
  [
    [3, 9.25, 1.75],
    [1, 11.5, 1.5],
    [4, 13.25, 2],
    [5, 15.5, 2.25],
  ],
  [
    [5, 9.25, 2],
    [1, 11.5, 2],
    [0, 13.75, 1.5],
    [2, 15.5, 2.25],
  ],
  [
    [4, 9.25, 2.5],
    [1, 12, 1.25],
    [3, 13.5, 1.75],
    [0, 15.5, 2.25],
  ],
  [
    [2, 9.25, 3],
    [1, 12.5, 1.75],
    [4, 14.5, 3.25],
  ],
  [
    [3, 9.25, 2],
    [5, 11.5, 2],
    [1, 13.75, 1.75],
    [2, 15.75, 2],
  ],
];
const TODAY = 2;

function Calendar({
  copy,
  locale,
  colors,
  gray,
}: {
  copy: Copy;
  locale: string;
  colors: RGB[];
  gray: boolean;
}) {
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' });
  const fills = colors.map((color) => sample(color)[gray ? 'gray' : 'color']);
  return (
    <div className="week">
      <div className="week-hours" aria-hidden="true">
        {Array.from({ length: HOURS }, (_, i) => (
          <span key={i} style={{ top: `${(i / HOURS) * 100}%` }}>
            {FIRST_HOUR + i}:00
          </span>
        ))}
      </div>
      {WEEK.map((events, day) => (
        <div key={day} className="week-day" data-today={day === TODAY || undefined}>
          <p>
            {/* 1 June 2026 is a Monday. */}
            {weekday.format(Date.UTC(2026, 5, day + 1))} <b>{day + 1}</b>
          </p>
          <div>
            {events.map(([event, from, length]) => (
              <span
                key={from}
                style={{
                  top: `${((from - FIRST_HOUR) / HOURS) * 100}%`,
                  height: `calc(${(length / HOURS) * 100}% - 3px)`,
                  background: fills[event],
                }}
              >
                {copy.events[event]}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** One week planner, its six colours picked by one lightness number in two colour spaces. */
export function OklchColorSpecimen(props: SpecimenProps) {
  const { locale } = props;
  const copy = COPY[locale];
  const [gray, setGray] = useState(false);
  const side = (space: 'hsl' | 'oklch') => (
    <Calendar copy={copy} locale={locale} colors={PALETTES[space]} gray={gray} />
  );
  return (
    <SplitStage
      {...props}
      domain="design"
      beforeLabel="HSL"
      afterLabel="OKLCH"
      before={side('hsl')}
      after={side('oklch')}
      tuning={
        <button type="button" className="dv-btn" aria-pressed={gray} onClick={() => setGray(!gray)}>
          {copy.gray}
        </button>
      }
    />
  );
}
