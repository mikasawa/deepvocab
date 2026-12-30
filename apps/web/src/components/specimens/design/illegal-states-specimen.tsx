import { useId, useState, type CSSProperties } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { useReduced } from '../shared/canvas-kit';
import type { StageCopy } from '../shared/time-stage';
import { ThinkPair } from './thinking-kit';

const STATES = ['loading', 'error', 'empty', 'ready'] as const;
type State = (typeof STATES)[number];

interface Copy {
  caption: string;
  title: string;
  error: string;
  retry: string;
  empty: string;
  things: readonly [string, string, string, string, string];
  states: Readonly<Record<State, string>>;
}

const COPY: StageCopy<Copy> = {
  en: {
    caption: 'Press the switches, then move the single handle.',
    title: 'Your orders',
    error: 'Could not load orders',
    retry: 'Try again',
    empty: 'No orders yet',
    things: ['Desk lamp', 'Enamel mug', 'Oak stool', 'Wall clock', 'Plant pot'],
    states: { loading: 'Loading', error: 'Error', empty: 'Empty', ready: 'Orders' },
  },
  ru: {
    caption: 'Пощёлкай выключателями, потом подвигай один рычажок.',
    title: 'Твои заказы',
    error: 'Не удалось загрузить',
    retry: 'Ещё раз',
    empty: 'Заказов пока нет',
    things: ['Лампа', 'Кружка', 'Табурет', 'Часы', 'Горшок'],
    states: { loading: 'Загрузка', error: 'Ошибка', empty: 'Пусто', ready: 'Заказы' },
  },
  zh: {
    caption: '先按几个开关，再移动那一个滑块。',
    title: '我的订单',
    error: '订单加载失败',
    retry: '重试',
    empty: '还没有订单',
    things: ['台灯', '搪瓷杯', '橡木凳', '挂钟', '花盆'],
    states: { loading: '加载中', error: '出错', empty: '空', ready: '订单' },
  },
  ja: {
    caption: 'スイッチを押したら、次は一つのつまみを動かしましょう。',
    title: '注文履歴',
    error: '読み込めませんでした',
    retry: 'もう一度',
    empty: 'まだ注文がありません',
    things: ['デスクランプ', 'マグカップ', 'スツール', '掛け時計', '植木鉢'],
    states: { loading: '読込中', error: 'エラー', empty: '空', ready: '注文' },
  },
  es: {
    caption: 'Pulsa los interruptores y luego mueve la única palanca.',
    title: 'Tus pedidos',
    error: 'No se pudo cargar',
    retry: 'Reintentar',
    empty: 'Aún no hay pedidos',
    things: ['Lámpara', 'Taza', 'Taburete', 'Reloj', 'Maceta'],
    states: { loading: 'Cargando', error: 'Error', empty: 'Vacío', ready: 'Pedidos' },
  },
  ko: {
    caption: '스위치를 눌러 본 다음, 하나뿐인 손잡이를 움직여 보세요.',
    title: '내 주문',
    error: '불러오지 못했어요',
    retry: '다시 시도',
    empty: '아직 주문이 없어요',
    things: ['책상 램프', '머그잔', '스툴', '벽시계', '화분'],
    states: { loading: '로딩', error: '오류', empty: '비어 있음', ready: '주문' },
  },
  fr: {
    caption: 'Appuie sur les interrupteurs, puis bouge l’unique curseur.',
    title: 'Tes commandes',
    error: 'Chargement impossible',
    retry: 'Réessayer',
    empty: 'Aucune commande',
    things: ['Lampe', 'Tasse', 'Tabouret', 'Horloge', 'Pot'],
    states: { loading: 'Attente', error: 'Erreur', empty: 'Vide', ready: 'Liste' },
  },
  de: {
    caption: 'Drück die Schalter, dann beweg den einen Regler.',
    title: 'Deine Bestellungen',
    error: 'Laden fehlgeschlagen',
    retry: 'Noch einmal',
    empty: 'Noch nichts bestellt',
    things: ['Lampe', 'Becher', 'Hocker', 'Wanduhr', 'Blumentopf'],
    states: { loading: 'Lädt', error: 'Fehler', empty: 'Leer', ready: 'Liste' },
  },
};

const PRICES = ['$84', '$14', '$120', '$46', '$22'];
/** The five things, on a 32 × 32 field. */
const SHAPES = [
  'M11 6h10l4 10H7zM15 16h2v8h-2zM10 24h12v2H10z',
  'M8 9h13v3h2.5a3.5 3.5 0 0 1 0 9H21v3H8zM21 14.5v4h2a2 2 0 0 0 0-4z',
  'M7 8h18v4H7zM9 12h3l-1.5 14h-2.5zM20 12h3l1 14h-2.5z',
  'M16 6a10 10 0 1 0 .01 0zM15 10h2v5.5l4 2.5-1.2 1.7L15 16.7z',
  'M8 13h16v4H8zM10 17h12l-1.5 9h-9zM15 13C15 9 12 7 9 7c0 4 2 6 6 6zM17 13c0-5 3-8 7-8 0 5-3 8-7 8z',
];

/** The order page. Every state that is on paints its own layer: that is all this code knows. */
function Screen({ on, copy, still }: { on: readonly State[]; copy: Copy; still: boolean }) {
  return (
    <div className="il-screen">
      <h3>{copy.title}</h3>
      <div className="il-body">
        {on.includes('ready') && (
          <ul>
            {copy.things.map((name, i) => (
              <li key={name}>
                <svg viewBox="0 0 32 32" aria-hidden="true">
                  <path d={SHAPES[i]} fillRule="evenodd" />
                </svg>
                <span>{name}</span>
                {PRICES[i]}
              </li>
            ))}
          </ul>
        )}
        {on.includes('empty') && (
          <div className="il-layer">
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <path d="M6 18h36v22H6zM6 18l7-10h22l7 10M17 18v6h14v-6" />
            </svg>
            <p>{copy.empty}</p>
          </div>
        )}
        {on.includes('error') && (
          <div className="il-layer" data-error>
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <path d="M24 6l20 35H4zM24 19v10M24 34.5v.5" />
            </svg>
            <p>{copy.error}</p>
            <span>{copy.retry}</span>
          </div>
        )}
        {on.includes('loading') && (
          <div className="il-layer">
            <svg viewBox="0 0 48 48" aria-hidden="true" data-still={still || undefined}>
              <circle cx={24} cy={24} r={19} />
              <path d="M24 5a19 19 0 0 1 19 19" />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}

export function IllegalStatesSpecimen({ theme, locale, paused }: SpecimenProps) {
  const copy = COPY[locale];
  const still = useReduced() || Boolean(paused);
  const name = useId();
  const [flags, setFlags] = useState<readonly State[]>(['loading', 'error', 'ready']);
  const [state, setState] = useState<State>('ready');
  const stop: CSSProperties & Record<'--stop', number> = { '--stop': STATES.indexOf(state) };
  return (
    <ThinkPair
      theme={theme}
      locale={locale}
      phoneHeight={600}
      className="il"
      caption={copy.caption}
      before={
        <>
          <Screen on={flags} copy={copy} still={still} />
          <div className="il-knobs" data-clash={flags.length > 1 || undefined}>
            {STATES.map((key) => (
              <button
                key={key}
                type="button"
                role="switch"
                aria-checked={flags.includes(key)}
                onClick={() =>
                  setFlags((on) => (on.includes(key) ? on.filter((k) => k !== key) : [...on, key]))
                }
              >
                <i />
                {copy.states[key]}
              </button>
            ))}
          </div>
        </>
      }
      after={
        <>
          <Screen on={[state]} copy={copy} still={still} />
          <div className="il-knobs" data-single style={stop}>
            {STATES.map((key) => (
              <label key={key} data-on={state === key || undefined}>
                <input
                  type="radio"
                  name={name}
                  checked={state === key}
                  onChange={() => setState(key)}
                />
                {copy.states[key]}
              </label>
            ))}
            <i />
          </div>
        </>
      }
    />
  );
}
