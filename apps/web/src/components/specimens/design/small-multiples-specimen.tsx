import { useRef, useState, type KeyboardEvent } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { mixColors } from '@/lib/mix-colors';
import { clamp } from '../shared/canvas-kit';
import type { StageCopy } from '../shared/time-stage';
import { oklch, SRGB } from './color-math';
import { MONTHS, PLACES, SHOPS, heightOf, isFalling } from './small-multiples-model';
import { dragHandlers, useDemo, useTicker } from './thinking-hooks';
import { ThinkStage, type Size } from './thinking-kit';

interface Copy {
  caption: string;
  /** What the lines are, for a screen reader. */
  about: string;
  cities: readonly string[];
}

const COPY: StageCopy<Copy> = {
  en: {
    caption: 'Drag the drawing sideways to pull the lines apart.',
    about: 'Sales of twelve shops over three years',
    cities: [
      'London',
      'Paris',
      'Rome',
      'Berlin',
      'Madrid',
      'Vienna',
      'Oslo',
      'Lisbon',
      'Prague',
      'Athens',
      'Dublin',
      'Warsaw',
    ],
  },
  ru: {
    caption: 'Тяни рисунок вбок, чтобы разделить линии.',
    about: 'Продажи двенадцати магазинов за три года',
    cities: [
      'Лондон',
      'Париж',
      'Рим',
      'Берлин',
      'Мадрид',
      'Вена',
      'Осло',
      'Лиссабон',
      'Прага',
      'Афины',
      'Дублин',
      'Варшава',
    ],
  },
  zh: {
    caption: '左右拖动图表，把线条分开。',
    about: '十二家店三年的销售额',
    cities: [
      '伦敦',
      '巴黎',
      '罗马',
      '柏林',
      '马德里',
      '维也纳',
      '奥斯陆',
      '里斯本',
      '布拉格',
      '雅典',
      '都柏林',
      '华沙',
    ],
  },
  ja: {
    caption: '図を横に動かすと、線がほどけます。',
    about: '12店舗の3年間の売上',
    cities: [
      'ロンドン',
      'パリ',
      'ローマ',
      'ベルリン',
      'マドリード',
      'ウィーン',
      'オスロ',
      'リスボン',
      'プラハ',
      'アテネ',
      'ダブリン',
      'ワルシャワ',
    ],
  },
  es: {
    caption: 'Arrastra el dibujo a un lado para separar las líneas.',
    about: 'Ventas de doce tiendas en tres años',
    cities: [
      'Londres',
      'París',
      'Roma',
      'Berlín',
      'Madrid',
      'Viena',
      'Oslo',
      'Lisboa',
      'Praga',
      'Atenas',
      'Dublín',
      'Varsovia',
    ],
  },
  ko: {
    caption: '그림을 옆으로 끌면 선이 하나씩 나뉘어요.',
    about: '열두 매장의 3년 매출',
    cities: [
      '런던',
      '파리',
      '로마',
      '베를린',
      '마드리드',
      '빈',
      '오슬로',
      '리스본',
      '프라하',
      '아테네',
      '더블린',
      '바르샤바',
    ],
  },
  fr: {
    caption: 'Fais glisser le dessin pour séparer les lignes.',
    about: 'Ventes de douze boutiques sur trois ans',
    cities: [
      'Londres',
      'Paris',
      'Rome',
      'Berlin',
      'Madrid',
      'Vienne',
      'Oslo',
      'Lisbonne',
      'Prague',
      'Athènes',
      'Dublin',
      'Varsovie',
    ],
  },
  de: {
    caption: 'Zieh das Bild zur Seite, um die Linien zu trennen.',
    about: 'Umsatz von zwölf Läden in drei Jahren',
    cities: [
      'London',
      'Paris',
      'Rom',
      'Berlin',
      'Madrid',
      'Wien',
      'Oslo',
      'Lissabon',
      'Prag',
      'Athen',
      'Dublin',
      'Warschau',
    ],
  },
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const toPath = (points: readonly (readonly [number, number])[]) =>
  'M' + points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
const between = (a: Box, b: Box, t: number): Box => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  w: lerp(a.w, b.w, t),
  h: lerp(a.h, b.h, t),
});
const curve = (values: readonly number[], b: Box) =>
  toPath(
    values.map((v, m) => [b.x + (b.w * m) / (MONTHS - 1), b.y + b.h * (1 - heightOf(v))] as const),
  );

function layout({ w, h }: Size) {
  const narrow = w < 620;
  const columns = narrow ? 3 : 4;
  const rows = SHOPS.length / columns;
  const name = clamp(h * 0.036, 13.5, 28);
  const gap = clamp(h * 0.016, 6, 14);
  const card = { w: (w - gap * (columns - 1)) / columns, h: (h - gap * (rows - 1)) / rows };
  const pad = name * 0.8;
  return {
    narrow,
    name,
    whole: { x: pad, y: h * 0.05, w: w - pad * 2 - name * 5, h: h * 0.9 },
    card: (place: number): Box => ({
      x: (place % columns) * (card.w + gap),
      y: Math.floor(place / columns) * (card.h + gap),
      ...card,
    }),
    /** Where the line runs inside its card, under the name. */
    inside: (c: Box): Box => ({
      x: c.x + pad,
      y: c.y + pad + name * 1.1,
      w: c.w - pad * 2,
      h: c.h - pad * 1.6 - name * 1.1,
    }),
    pad,
  };
}

export function SmallMultiplesSpecimen({ theme, locale, paused }: SpecimenProps) {
  const copy = COPY[locale];
  const [pull, setPull] = useState(0);
  const goal = useRef<number | null>(null);
  const grab = useRef({ x: 0, from: 0 });
  const t = ease(pull);

  const wake = useTicker((dt, jump) => {
    if (goal.current === null) return false;
    const next = pull + (goal.current - pull) * (jump ? 1 : 1 - Math.exp(-dt * 5));
    const there = Math.abs(goal.current - next) < 0.003;
    setPull(there ? goal.current : next);
    if (there) goal.current = null;
    return !there;
  }, paused);
  const go = (to: number) => {
    goal.current = to;
    wake();
  };
  const demo = useDemo([[1900, () => go(1)]]);

  const onKeyDown = (event: KeyboardEvent) => {
    const to = {
      ArrowRight: pull + 0.1,
      ArrowUp: pull + 0.1,
      ArrowLeft: pull - 0.1,
      ArrowDown: pull - 0.1,
      Home: 0,
      End: 1,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    demo.stop();
    goal.current = null;
    setPull(clamp(to));
  };

  return (
    <ThinkStage
      theme={theme}
      locale={locale}
      phoneHeight={500}
      caption={copy.caption}
      after={pull > 0.5}
      setAfter={(after) => {
        demo.stop();
        go(after ? 1 : 0);
      }}
    >
      {(size) => {
        const L = layout(size);
        const cards = PLACES.map(L.card);
        const boxes = cards.map((card) => between(L.whole, L.inside(card), t));
        const stroke = Math.max(2, size.h * 0.0052);
        // Everybody else's lines, faint behind each card: the same path for all of them.
        const [unit] = boxes;
        const crowd =
          unit && t > 0.6
            ? SHOPS.map((shop) => curve(shop.values, { ...unit, x: 0, y: 0 })).join('')
            : '';
        return (
          <svg className="think-fill" viewBox={`0 0 ${size.w} ${size.h}`}>
            <g aria-hidden="true">
              {cards.map((card, i) => {
                const box = between({ x: 0, y: 0, w: size.w, h: size.h }, card, t);
                const b = boxes[i];
                return (
                  <g key={copy.cities[i]} opacity={t}>
                    <rect
                      x={box.x}
                      y={box.y}
                      width={box.w}
                      height={box.h}
                      rx={6}
                      fill="var(--dv-surface)"
                    />
                    {crowd && b && (
                      <path
                        d={crowd}
                        transform={`translate(${b.x} ${b.y})`}
                        className="sm-line"
                        stroke="var(--dv-ink)"
                        strokeWidth={stroke * 0.3}
                        opacity={(t - 0.6) * 0.32}
                      />
                    )}
                  </g>
                );
              })}
              {SHOPS.map((shop, i) => {
                const b = boxes[i];
                const card = cards[i];
                if (!b || !card) return null;
                const falling = isFalling(shop);
                const hue = SRGB.css(
                  oklch(theme === 'dark' ? 0.76 : 0.6, 0.16, (i * 360) / SHOPS.length + 20),
                );
                const color = mixColors(falling ? 'var(--dv-accent)' : 'var(--dv-ink)', t, hue);
                const last = shop.values.at(-1) ?? 0;
                return (
                  <g key={copy.cities[i]}>
                    <path
                      d={curve(shop.values, b)}
                      className="sm-line"
                      stroke={color}
                      strokeWidth={stroke}
                    />
                    <text
                      x={lerp(b.x + b.w + L.name * 0.5, card.x + L.pad, t)}
                      y={lerp(b.y + b.h * (1 - heightOf(last)), card.y + L.pad + L.name * 0.45, t)}
                      dominantBaseline="central"
                      fill={color}
                      style={{ font: `650 ${L.name}px var(--f-d)`, letterSpacing: '-0.025em' }}
                    >
                      {copy.cities[i]}
                    </text>
                    {falling && t > 0.7 && (
                      <text
                        // On a phone the name needs its whole line; the fall leaves room below.
                        x={L.narrow ? card.x + L.pad : card.x + card.w - L.pad}
                        y={
                          L.narrow
                            ? card.y + card.h - L.pad - L.name * 0.45
                            : card.y + L.pad + L.name * 0.45
                        }
                        textAnchor={L.narrow ? 'start' : 'end'}
                        dominantBaseline="central"
                        fill="var(--dv-accent)"
                        opacity={(t - 0.7) / 0.3}
                        style={{ font: `650 ${L.name}px var(--f-d)`, letterSpacing: '-0.025em' }}
                      >
                        {`−${Math.round(-shop.change * 100)}%`}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
            <rect
              role="slider"
              tabIndex={0}
              aria-label={copy.about}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(pull * 100)}
              x={2}
              y={2}
              width={size.w - 4}
              height={size.h - 4}
              rx={5}
              fill="transparent"
              className="think-drag"
              onKeyDown={onKeyDown}
              {...dragHandlers<SVGRectElement>((x, _y, phase) => {
                const g = grab.current;
                if (phase === 'down') {
                  demo.stop();
                  goal.current = null;
                  grab.current = { x, from: pull };
                } else if (phase === 'move') {
                  // Either direction works: away from here is towards the other state.
                  const way = g.from > 0.5 ? -1 : 1;
                  setPull(clamp(g.from + (way * Math.abs(x - g.x)) / (size.w * 0.45)));
                } else go(pull > 0.5 ? 1 : 0);
              })}
            />
          </svg>
        );
      }}
    </ThinkStage>
  );
}
