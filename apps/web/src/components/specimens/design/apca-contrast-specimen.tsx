import { useState } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { Slider } from '../shared/controls';
import { SplitStage } from '../shared/split-stage';
import type { StageCopy } from '../shared/time-stage';
import { apcaContrast, apcaY, SRGB, type RGB } from './color-math';
// oxlint-disable-next-line import/no-unassigned-import -- Vite injects this stylesheet.
import './apca-contrast.css';

interface Copy {
  before: string;
  after: string;
  page: string;
  stops: readonly [string, string, string, string, string];
  facts: readonly [string, string, string, string];
  note: string;
  button: string;
}

const COPY: StageCopy<Copy> = {
  en: {
    before: 'Passes the old check',
    after: 'Passes APCA',
    page: 'Background lightness',
    stops: ['Lisbon', 'Pombal', 'Coimbra', 'Aveiro', 'Porto'],
    facts: ['Coach', 'Seat', 'Platform', 'Train'],
    note: 'Doors close two minutes before departure. Keep your ID at hand, a photo of it is not enough. If you miss this train, the ticket works on the next one today.',
    button: 'Show ticket',
  },
  ru: {
    before: 'Старая проверка',
    after: 'Проверка APCA',
    page: 'Светлота фона',
    stops: ['Лиссабон', 'Помбал', 'Коимбра', 'Авейру', 'Порту'],
    facts: ['Вагон', 'Место', 'Путь', 'Поезд'],
    note: 'Двери закроются за две минуты до отправления. Держи паспорт под рукой, фото не подойдёт. Если опоздаешь, билет подойдёт на следующий поезд сегодня.',
    button: 'Показать билет',
  },
  zh: {
    before: '旧标准：通过',
    after: 'APCA：通过',
    page: '背景明度',
    stops: ['里斯本', '蓬巴尔', '科英布拉', '阿威罗', '波尔图'],
    facts: ['车厢', '座位', '站台', '车次'],
    note: '发车前两分钟关门。请随身携带证件原件，照片无效。如果错过这趟车，可凭此票乘坐今天的下一班。',
    button: '出示车票',
  },
  ja: {
    before: '従来の基準で合格',
    after: 'APCAで合格',
    page: '背景の明るさ',
    stops: ['リスボン', 'ポンバル', 'コインブラ', 'アヴェイロ', 'ポルト'],
    facts: ['号車', '座席', 'ホーム', '列車'],
    note: 'ドアは発車の2分前に閉まります。身分証は原本をお持ちください。写真では乗車できません。乗り遅れた場合は、今日の次の列車に乗れます。',
    button: '切符を表示',
  },
  es: {
    before: 'Pasa la norma vieja',
    after: 'Pasa APCA',
    page: 'Claridad del fondo',
    stops: ['Lisboa', 'Pombal', 'Coímbra', 'Aveiro', 'Oporto'],
    facts: ['Coche', 'Asiento', 'Andén', 'Tren'],
    note: 'Las puertas se cierran dos minutos antes de la salida. Lleva tu documento a mano, una foto no basta. Si pierdes este tren, el billete vale para el siguiente de hoy.',
    button: 'Mostrar billete',
  },
  ko: {
    before: '예전 기준 통과',
    after: 'APCA 통과',
    page: '배경 밝기',
    stops: ['리스본', '폼발', '코임브라', '아베이루', '포르투'],
    facts: ['호차', '좌석', '승강장', '열차'],
    note: '문은 출발 2분 전에 닫힙니다. 신분증 원본을 준비하세요. 사진은 인정되지 않습니다. 이 열차를 놓치면 오늘 다음 열차에 탈 수 있습니다.',
    button: '승차권 보기',
  },
  fr: {
    before: 'Ancienne règle : oui',
    after: 'APCA : oui',
    page: 'Clarté du fond',
    stops: ['Lisbonne', 'Pombal', 'Coimbra', 'Aveiro', 'Porto'],
    facts: ['Voiture', 'Place', 'Voie', 'Train'],
    note: 'Les portes ferment deux minutes avant le départ. Garde ta pièce d’identité à portée de main, une photo ne suffit pas. Si tu rates ce train, le billet reste valable pour le prochain aujourd’hui.',
    button: 'Voir le billet',
  },
  de: {
    before: 'Alte Regel: passt',
    after: 'APCA: passt',
    page: 'Helligkeit des Grunds',
    stops: ['Lissabon', 'Pombal', 'Coimbra', 'Aveiro', 'Porto'],
    facts: ['Wagen', 'Platz', 'Gleis', 'Zug'],
    note: 'Die Türen schließen zwei Minuten vor der Abfahrt. Halte deinen Ausweis bereit, ein Foto reicht nicht. Verpasst du diesen Zug, gilt das Ticket heute auch im nächsten.',
    button: 'Ticket zeigen',
  },
};

const TIMES = ['08:12', '09:26', '09:58', '10:27', '11:03'];
const FACTS = ['12', '34A', '4', '523'];

/** The old formula, WCAG 2: a plain ratio, the same for light on dark and dark on light. */
function ratio(text: RGB, page: RGB) {
  const a = SRGB.y(text);
  const b = SRGB.y(page);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
const lc = (text: RGB, page: RGB) => Math.abs(apcaContrast(apcaY(text), apcaY(page)));

const grey = (lightness: number) => SRGB.quantize(SRGB.hsl(220, 0.07, lightness));

/** The quietest grey, lighter than the page, that a formula still lets through. */
function quietest(page: RGB, from: number, score: typeof ratio, goal: number) {
  for (let l = from; l < 1; l += 0.005) if (score(grey(l), page) >= goal) return SRGB.css(grey(l));
  return SRGB.css(grey(1));
}

const SIGNAL: RGB = [224 / 255, 79 / 255, 22 / 255];
const WHITE: RGB = [1, 1, 1];
const BLACK: RGB = [12 / 255, 13 / 255, 14 / 255];
/** Black or white on the button: whichever the formula scores higher. */
const onSignal = (score: typeof ratio) =>
  SRGB.css(score(WHITE, SIGNAL) > score(BLACK, SIGNAL) ? WHITE : BLACK);

function Trip({ copy, style }: { copy: Copy; style: Record<string, string> }) {
  return (
    <div className="trip" style={style}>
      <div className="trip-ends">
        <time>{TIMES[0]}</time>
        <time>{TIMES[4]}</time>
      </div>
      <ol>
        {copy.stops.map((name, i) => (
          <li key={name}>
            <b>{name}</b>
            {i % 4 > 0 && <span>{TIMES[i]}</span>}
          </li>
        ))}
      </ol>
      <dl>
        {copy.facts.map((name, i) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{FACTS[i]}</dd>
          </div>
        ))}
      </dl>
      <p>{copy.note}</p>
      <b className="trip-button">{copy.button}</b>
    </div>
  );
}

export function ApcaContrastSpecimen(props: SpecimenProps) {
  const copy = COPY[props.locale];
  const [lightness, setLightness] = useState(9);
  const from = lightness / 100;
  const page = grey(from);
  const old = quietest(page, from, ratio, 4.5);
  const base = { '--page': SRGB.css(page), '--button': SRGB.css(SIGNAL) };
  return (
    <SplitStage
      {...props}
      domain="design"
      beforeLabel={copy.before}
      afterLabel={copy.after}
      before={
        <Trip
          copy={copy}
          style={{
            ...base,
            '--head': old,
            '--body': old,
            '--label': old,
            '--on-button': onSignal(ratio),
          }}
        />
      }
      after={
        <Trip
          copy={copy}
          style={{
            ...base,
            '--head': quietest(page, from, lc, 90),
            '--body': quietest(page, from, lc, 90),
            '--label': quietest(page, from, lc, 75),
            '--on-button': onSignal(lc),
          }}
        />
      }
      tuning={
        <Slider
          title={copy.page}
          value={lightness}
          min={0}
          max={24}
          display={`${lightness} %`}
          set={setLightness}
        />
      }
    />
  );
}
