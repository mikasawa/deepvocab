import { useState, type CSSProperties } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { Slider } from '../shared/controls';
import { SplitStage } from '../shared/split-stage';
import type { StageCopy } from '../shared/time-stage';
import { SRGB } from './color-math';
// oxlint-disable-next-line import/no-unassigned-import -- Vite injects this stylesheet.
import './tonal-layering.css';

interface Copy {
  before: string;
  after: string;
  step: string;
  line: string;
  menu: readonly [string, string, string, string];
  tiles: readonly [string, string, string];
}

const COPY: StageCopy<Copy> = {
  en: {
    before: 'Borders and shadows',
    after: 'Shades',
    step: 'Step between shades',
    line: 'Thin lines',
    menu: ['Today', 'Orders', 'Customers', 'Stock'],
    tiles: ['Sales', 'Orders', 'Returns'],
  },
  ru: {
    before: 'Рамки и тени',
    after: 'Оттенки',
    step: 'Шаг между оттенками',
    line: 'Тонкие линии',
    menu: ['Сегодня', 'Заказы', 'Покупатели', 'Склад'],
    tiles: ['Продажи', 'Заказы', 'Возвраты'],
  },
  zh: {
    before: '边框和阴影',
    after: '深浅色阶',
    step: '色阶间隔',
    line: '细线',
    menu: ['今天', '订单', '客户', '库存'],
    tiles: ['销售额', '订单', '退货'],
  },
  ja: {
    before: '枠線と影',
    after: '濃淡',
    step: '濃淡の差',
    line: '細い線',
    menu: ['今日', '注文', '顧客', '在庫'],
    tiles: ['売上', '注文', '返品'],
  },
  es: {
    before: 'Bordes y sombras',
    after: 'Tonos',
    step: 'Salto entre tonos',
    line: 'Líneas finas',
    menu: ['Hoy', 'Pedidos', 'Clientes', 'Almacén'],
    tiles: ['Ventas', 'Pedidos', 'Devoluciones'],
  },
  ko: {
    before: '테두리와 그림자',
    after: '명암',
    step: '명암 간격',
    line: '가는 선',
    menu: ['오늘', '주문', '고객', '재고'],
    tiles: ['매출', '주문', '반품'],
  },
  fr: {
    before: 'Bordures et ombres',
    after: 'Nuances',
    step: 'Écart entre nuances',
    line: 'Lignes fines',
    menu: ['Aujourd’hui', 'Commandes', 'Clients', 'Stock'],
    tiles: ['Ventes', 'Commandes', 'Retours'],
  },
  de: {
    before: 'Rahmen und Schatten',
    after: 'Farbstufen',
    step: 'Abstand der Stufen',
    line: 'Feine Linien',
    menu: ['Heute', 'Bestellungen', 'Kunden', 'Lager'],
    tiles: ['Umsatz', 'Bestellungen', 'Retouren'],
  },
};

const VALUES = ['$4,820', '126', '3'];
const DAYS = [38, 52, 45, 61, 57, 74, 48, 66, 59, 81, 70, 92];
const PEOPLE = [
  ['Mira Olsen', '$86'],
  ['Theo Grant', '$142'],
  ['Ana Ruiz', '$39'],
  ['Kenji Mori', '$210'],
  ['Lena Vogt', '$64'],
  ['Omar Said', '$118'],
  ['Ines Costa', '$27'],
  ['Paul Weber', '$95'],
  ['Noor Haddad', '$73'],
  ['Erik Lund', '$156'],
  ['Sara Kim', '$48'],
  ['Ivo Petrov', '$82'],
] as const;

type Skin = CSSProperties &
  Record<'--base' | '--card' | '--well', string> &
  Partial<Record<'--hairline' | '--fence' | '--shade', string>>;

function Shop({ copy, skin, style }: { copy: Copy; skin: 'boxes' | 'shades'; style: Skin }) {
  return (
    <div className="tonal" data-skin={skin} style={style}>
      <ul>
        {copy.menu.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
      <div className="tonal-main">
        <div className="tonal-tiles">
          {copy.tiles.map((name, i) => (
            <div className="tonal-card" key={name}>
              <p>{name}</p>
              <b>{VALUES[i]}</b>
            </div>
          ))}
        </div>
        <div className="tonal-card tonal-chart">
          <p>{copy.tiles[0]}</p>
          <div className="tonal-well">
            {DAYS.map((day, i) => (
              <i
                key={day}
                style={{ height: `${day}%` }}
                data-now={i === DAYS.length - 1 || undefined}
              />
            ))}
          </div>
        </div>
        <ul className="tonal-card tonal-list">
          {PEOPLE.map(([name, sum]) => (
            <li key={name}>
              <span>{name}</span>
              {sum}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const css = ([r, g, b]: readonly [number, number, number]) =>
  `rgb(${[r, g, b].map((v) => Math.round(v * 255)).join(' ')})`;

export function TonalLayeringSpecimen(props: SpecimenProps) {
  const { locale, theme } = props;
  const copy = COPY[locale];
  const [step, setStep] = useState(4);
  const [line, setLine] = useState(5);
  const dark = theme === 'dark';

  // Three surfaces one exact lightness step apart. Lighter is nearer in both themes:
  // the card stands a step above the page, the well sinks a step below it.
  const base = dark ? 0.12 : 0.985 - step / 100;
  const tone = (steps: number) =>
    css(
      SRGB.quantize(
        SRGB.hsl(
          dark ? 220 : 45,
          dark ? 0.1 : 0.12,
          Math.max(0.02, base + (steps * step * (dark ? 1.25 : 1)) / 100),
        ),
      ),
    );
  const flat = dark ? 'rgb(28 30 34)' : 'rgb(255 255 255)';
  return (
    <SplitStage
      {...props}
      domain="design"
      beforeLabel={copy.before}
      afterLabel={copy.after}
      before={
        <Shop
          copy={copy}
          skin="boxes"
          style={{
            '--base': flat,
            '--card': flat,
            '--well': flat,
            '--fence': dark ? 'rgb(90 93 102)' : 'rgb(150 153 160)',
            '--shade': dark ? '0.6' : '0.3',
          }}
        />
      }
      after={
        <Shop
          copy={copy}
          skin="shades"
          style={{
            '--base': tone(0),
            '--card': tone(1),
            '--well': tone(-1),
            '--hairline': dark ? `rgb(242 242 238 / ${line}%)` : `rgb(13 14 16 / ${line}%)`,
          }}
        />
      }
      tuning={
        <>
          <Slider
            title={copy.step}
            value={step}
            min={0}
            max={8}
            step={0.5}
            display={`${step} %`}
            set={setStep}
          />
          <Slider
            title={copy.line}
            value={line}
            min={0}
            max={20}
            display={`${line} %`}
            set={setLine}
          />
        </>
      }
    />
  );
}
