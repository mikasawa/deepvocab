import { useState, type CSSProperties } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { Slider } from '../shared/controls';
import { SplitStage } from '../shared/split-stage';
import type { StageCopy } from '../shared/time-stage';
import { SRGB, type RGB } from './color-math';
// oxlint-disable-next-line import/no-unassigned-import -- Vite injects this stylesheet.
import './dark-elevation.css';

interface Copy {
  before: string;
  after: string;
  step: string;
  rim: string;
  events: readonly [string, string, string, string, string, string, string, string, string];
  dinner: string;
  place: string;
  remind: string;
  menu: readonly [string, string, string, string];
  cancel: string;
  save: string;
}

const COPY: StageCopy<Copy> = {
  en: {
    before: 'Pure black',
    after: 'Higher is lighter',
    step: 'Step between layers',
    rim: 'Light on the top edge',
    events: [
      'Swimming',
      'Design review',
      'Dentist',
      'Piano lesson',
      'Farmers market',
      'Call Mum',
      'Team lunch',
      'Train to Porto',
      'Cinema',
    ],
    dinner: 'Dinner with Ana',
    place: 'Rio, by the window',
    remind: 'Remind me',
    menu: ['10 minutes before', '1 hour before', '1 day before', 'Never'],
    cancel: 'Cancel',
    save: 'Save',
  },
  ru: {
    before: 'Чистый чёрный',
    after: 'Выше и светлее',
    step: 'Шаг между слоями',
    rim: 'Свет на верхней кромке',
    events: [
      'Бассейн',
      'Обзор макетов',
      'Стоматолог',
      'Урок фортепиано',
      'Рынок',
      'Позвонить маме',
      'Обед с командой',
      'Поезд в Порту',
      'Кино',
    ],
    dinner: 'Ужин с Аней',
    place: '«Рио», у окна',
    remind: 'Напомнить',
    menu: ['За 10 минут', 'За час', 'За день', 'Не напоминать'],
    cancel: 'Отмена',
    save: 'Сохранить',
  },
  zh: {
    before: '纯黑',
    after: '越高越亮',
    step: '层与层的间隔',
    rim: '上边缘的光',
    events: [
      '游泳',
      '设计评审',
      '看牙医',
      '钢琴课',
      '逛集市',
      '给妈妈打电话',
      '团队午餐',
      '去波尔图的火车',
      '看电影',
    ],
    dinner: '和安娜吃晚饭',
    place: '里约餐厅，靠窗',
    remind: '提醒',
    menu: ['提前 10 分钟', '提前 1 小时', '提前 1 天', '不提醒'],
    cancel: '取消',
    save: '保存',
  },
  ja: {
    before: '真っ黒',
    after: '上の層ほど明るく',
    step: '層ごとの明るさの差',
    rim: '上端の光',
    events: [
      '水泳',
      'デザイン会議',
      '歯医者',
      'ピアノ',
      '朝市',
      '母に電話',
      'チームで昼食',
      'ポルト行きの電車',
      '映画',
    ],
    dinner: 'アナと夕食',
    place: 'リオ、窓際の席',
    remind: '通知',
    menu: ['10分前', '1時間前', '1日前', 'なし'],
    cancel: 'キャンセル',
    save: '保存',
  },
  es: {
    before: 'Negro puro',
    after: 'Más arriba, más claro',
    step: 'Salto entre capas',
    rim: 'Luz en el borde superior',
    events: [
      'Natación',
      'Revisar diseños',
      'Dentista',
      'Clase de piano',
      'Mercado',
      'Llamar a mamá',
      'Comida de equipo',
      'Tren a Oporto',
      'Cine',
    ],
    dinner: 'Cena con Ana',
    place: 'Rio, junto a la ventana',
    remind: 'Avisarme',
    menu: ['10 minutos antes', '1 hora antes', '1 día antes', 'Nunca'],
    cancel: 'Cancelar',
    save: 'Guardar',
  },
  ko: {
    before: '완전한 검정',
    after: '위로 갈수록 밝게',
    step: '층 사이 간격',
    rim: '위쪽 가장자리의 빛',
    events: [
      '수영',
      '디자인 리뷰',
      '치과',
      '피아노 레슨',
      '장보기',
      '엄마에게 전화',
      '팀 점심',
      '포르투행 기차',
      '영화',
    ],
    dinner: '아나와 저녁',
    place: '리오, 창가 자리',
    remind: '알림',
    menu: ['10분 전', '1시간 전', '1일 전', '없음'],
    cancel: '취소',
    save: '저장',
  },
  fr: {
    before: 'Noir pur',
    after: 'Plus haut, plus clair',
    step: 'Écart entre les couches',
    rim: 'Lumière sur le bord haut',
    events: [
      'Piscine',
      'Revue de design',
      'Dentiste',
      'Cours de piano',
      'Marché',
      'Appeler maman',
      'Déjeuner d’équipe',
      'Train pour Porto',
      'Cinéma',
    ],
    dinner: 'Dîner avec Ana',
    place: 'Rio, près de la fenêtre',
    remind: 'Me prévenir',
    menu: ['10 minutes avant', '1 heure avant', '1 jour avant', 'Jamais'],
    cancel: 'Annuler',
    save: 'Enregistrer',
  },
  de: {
    before: 'Reines Schwarz',
    after: 'Je höher, desto heller',
    step: 'Abstand der Ebenen',
    rim: 'Licht an der Oberkante',
    events: [
      'Schwimmen',
      'Entwürfe prüfen',
      'Zahnarzt',
      'Klavierstunde',
      'Wochenmarkt',
      'Mama anrufen',
      'Team-Mittagessen',
      'Zug nach Porto',
      'Kino',
    ],
    dinner: 'Abendessen mit Ana',
    place: 'Rio, am Fenster',
    remind: 'Erinnern',
    menu: ['10 Minuten vorher', '1 Stunde vorher', '1 Tag vorher', 'Nie'],
    cancel: 'Abbrechen',
    save: 'Sichern',
  },
};

/** Day of the week, first hour and length of every entry in `events`. */
const SLOTS = [
  [1, 1, 2],
  [1, 5, 4],
  [2, 2, 3],
  [2, 7, 3],
  [3, 1, 3],
  [4, 1, 2],
  [5, 2, 3],
  [6, 3, 5],
  [7, 6, 4],
] as const;
const MONDAY = Date.UTC(2026, 9, 12);
const DAYS = [0, 1, 2, 3, 4, 5, 6].map((day) => new Date(MONDAY + day * 864e5));
const HOURS = [9, 11, 13, 15, 17];

function Week({
  copy,
  locale,
  skin,
  style,
}: {
  copy: Copy;
  locale: string;
  skin: 'void' | 'layers';
  style?: CSSProperties;
}) {
  const say = (day: Date | undefined, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(day);
  return (
    <div className="night" data-skin={skin} style={style}>
      <div className="night-week">
        {DAYS.map((day, i) => (
          <p key={day.getTime()} data-day={i + 1} style={{ gridColumn: i + 2 }}>
            {say(day, { weekday: 'short' })} <b>{12 + i}</b>
          </p>
        ))}
        {HOURS.map((hour, i) => (
          <span key={hour} style={{ gridRow: i * 2 + 2 }}>
            {hour}:00
          </span>
        ))}
        {SLOTS.map(([day, hour, length], i) => (
          <div
            className="night-card"
            key={copy.events[i]}
            data-day={day}
            style={{ gridArea: `${hour + 1} / ${day + 1} / span ${length} / auto` }}
          >
            <b>{copy.events[i]}</b>
            <span>{8 + hour}:00</span>
          </div>
        ))}
      </div>
      <div className="night-dialog">
        <h3>{copy.dinner}</h3>
        <p>{say(DAYS[3], { weekday: 'long', day: 'numeric', month: 'long' })}, 19:30</p>
        <p>{copy.place}</p>
        <p className="night-field">{copy.remind}</p>
        <div className="night-ends">
          <span>{copy.cancel}</span>
          <b>{copy.save}</b>
        </div>
      </div>
      <ul className="night-menu">
        {copy.menu.map((item, i) => (
          <li key={item} data-on={i === 0 || undefined}>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** CIE lightness, 0 to 100: equal steps look equal. */
function lightness(rgb: RGB) {
  const y = SRGB.y(rgb);
  return y > 216 / 24389 ? 116 * Math.cbrt(y) - 16 : (24389 / 27) * y;
}

/** The blue-grey ink of a given lightness. */
function ink(target: number) {
  let low = 0;
  let high = 1;
  for (let i = 0; i < 14; i++) {
    const mid = (low + high) / 2;
    if (lightness(SRGB.hsl(222, 0.12, mid)) < target) low = mid;
    else high = mid;
  }
  return SRGB.css(SRGB.hsl(222, 0.12, high));
}

export function DarkElevationSpecimen(props: SpecimenProps) {
  const copy = COPY[props.locale];
  const [step, setStep] = useState(7);
  const [rim, setRim] = useState(14);
  const layer = (n: number) => ({
    [`--layer-${n}`]: ink(6 + n * step),
    [`--rim-${n}`]: ink(6 + n * step + rim),
  });
  return (
    <SplitStage
      {...props}
      domain="design"
      beforeLabel={copy.before}
      afterLabel={copy.after}
      before={<Week copy={copy} locale={props.locale} skin="void" />}
      after={
        <Week
          copy={copy}
          locale={props.locale}
          skin="layers"
          style={{ ...layer(0), ...layer(1), ...layer(2), ...layer(3) }}
        />
      }
      tuning={
        <>
          <Slider title={copy.step} value={step} min={0} max={10} step={0.5} set={setStep} />
          <Slider title={copy.rim} value={rim} min={0} max={30} set={setRim} />
        </>
      }
    />
  );
}
