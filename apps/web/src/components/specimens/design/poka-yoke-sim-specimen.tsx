import { useLayoutEffect, useRef, useState } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { mixColors } from '@/lib/mix-colors';
import { useReduced } from '../shared/canvas-kit';
import type { StageCopy } from '../shared/time-stage';
import {
  CARD_H,
  CARD_W,
  CUT,
  HOLDS,
  RIGHT,
  collision,
  fits,
  holdAt,
  outline,
  toPath,
} from './poka-yoke-model';
import { dragHandlers, useDemo, useTicker, type Demo } from './thinking-hooks';
import { ThinkStage, type Size } from './thinking-kit';

interface Copy {
  caption: string;
  card: string;
  wrong: string;
  right: string;
}

const COPY: StageCopy<Copy> = {
  en: {
    caption: 'Drag the card in. Press it to turn it.',
    card: 'SIM card',
    wrong: 'No signal',
    right: 'Connected',
  },
  ru: {
    caption: 'Вставь карту. Нажми, чтобы повернуть.',
    card: 'Сим-карта',
    wrong: 'Нет сети',
    right: 'Сеть есть',
  },
  zh: {
    caption: '把卡拖进去，点一下可以翻转。',
    card: 'SIM 卡',
    wrong: '无信号',
    right: '已连接',
  },
  ja: {
    caption: 'カードを入れてみましょう。押すと向きが変わります。',
    card: 'SIMカード',
    wrong: '圏外',
    right: '接続しました',
  },
  es: {
    caption: 'Mete la tarjeta. Púlsala para girarla.',
    card: 'Tarjeta SIM',
    wrong: 'Sin señal',
    right: 'Conectado',
  },
  ko: {
    caption: '카드를 끌어 넣어 보세요. 누르면 돌아가요.',
    card: 'SIM 카드',
    wrong: '신호 없음',
    right: '연결됨',
  },
  fr: {
    caption: 'Glisse la carte. Appuie dessus pour la tourner.',
    card: 'Carte SIM',
    wrong: 'Pas de réseau',
    right: 'Connecté',
  },
  de: {
    caption: 'Schieb die Karte hinein. Drück sie zum Drehen.',
    card: 'SIM-Karte',
    wrong: 'Kein Netz',
    right: 'Verbunden',
  },
};

/** On its way, stopped on the rim of the tray, or lying in it. */
type Phase = 'free' | 'jammed' | 'seated';
interface CardState {
  cut: number;
  hold: number;
  phase: Phase;
}
/** The wrong way round, as people pick it up. */
const WRONG = 1;
const settle = (card: CardState): CardState => ({
  ...card,
  phase: fits(card.cut, holdAt(card.hold)) ? 'seated' : 'jammed',
});

interface Pose {
  /** 0 beside the tray, 1 over it. */
  at: number;
  /** Where the hand has carried the card from there, in pixels. */
  dx: number;
  dy: number;
  lift: number;
  tilt: number;
  turn: number;
  flip: number;
}

const POSE = ['at', 'dx', 'dy', 'lift', 'tilt', 'turn', 'flip'] as const;

/** Contacts on the face, plain plastic on the back. */
function Card({ s, cut, back }: { s: number; cut: number; back: boolean }) {
  const cw = 5.1 * s;
  const ch = 5.6 * s;
  const cx = (1.5 - CARD_W / 2) * s;
  const cy = -ch / 2;
  const face = back ? mixColors('var(--g1)', 0.62, 'var(--dv-surface)') : 'var(--g1)';
  return (
    <g strokeLinejoin="round">
      <path d={toPath(outline(cut), s)} fill={face} stroke={face} strokeWidth={s * 0.5} />
      {!back && (
        <>
          <rect x={cx} y={cy} width={cw} height={ch} rx={s * 0.7} fill="var(--g2)" />
          <path
            d={`M${cx} ${cy + ch / 3}h${cw * 0.33}M${cx} ${cy + (ch * 2) / 3}h${cw * 0.33}M${cx + cw} ${cy + ch / 3}h${-cw * 0.33}M${cx + cw} ${cy + (ch * 2) / 3}h${-cw * 0.33}M${cx + cw * 0.33} ${cy}v${ch}M${cx + cw * 0.67} ${cy}v${ch}`}
            stroke="var(--g1)"
            strokeWidth={s * 0.2}
            fill="none"
          />
        </>
      )}
    </g>
  );
}

const RIM = 1.35;

function layout({ w, h }: Size) {
  const tall = w < 620;
  const s = tall ? Math.min(w * 0.049, h * 0.043) : Math.min(w * 0.0325, h * 0.075);
  const tray = { w: (CARD_W + RIM * 2) * s, h: (CARD_H + RIM * 2) * s };
  if (tall) {
    const phone = { x: w * 0.08, y: -60, w: w * 0.84, h: h * 0.37 + 60 };
    const edge = h * 0.37;
    // The clock, the bars and the news fill what is left of the screen above its rounded end.
    const unit = Math.min(phone.w / 100, (edge - 34) / 54.5);
    const slot = { x: w / 2, y: edge + tray.h / 2 + s * 0.9 };
    return {
      tall,
      s,
      tray,
      phone,
      slot,
      home: { x: w / 2 - s, y: slot.y + s * 4.5 },
      clock: 14 + unit * 19.5,
      unit,
    };
  }
  const phone = { x: w * 0.665, y: h * 0.07, w: w * 0.275, h: h * 1.2 };
  const slot = { x: phone.x - tray.w / 2 - s * 0.9, y: h * 0.5 };
  return {
    tall,
    s,
    tray,
    phone,
    slot,
    // Held over the near end of the tray, about to go in.
    home: { x: Math.max(s * 6.8, slot.x - s * 8.4), y: slot.y + s * 0.9 },
    clock: h * 0.36,
    unit: phone.w / 100,
  };
}

export function PokaYokeSimSpecimen({ theme, locale, paused }: SpecimenProps) {
  const copy = COPY[locale];
  const still = useReduced();
  const [card, setCard] = useState<CardState>({
    cut: 0,
    hold: WRONG,
    phase: still ? 'seated' : 'free',
  });
  const [pose, setPose] = useState<Pose>({
    at: still ? 1 : 0,
    dx: 0,
    dy: 0,
    lift: still ? 0 : 1,
    tilt: still ? 0 : -9,
    turn: 180,
    flip: 0,
  });
  const hand = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  const wake = useTicker((dt, jump) => {
    const { turned, faceDown } = holdAt(card.hold);
    const jammed = card.phase === 'jammed';
    const held = hand.current?.moved ?? false;
    const to = (from: number, target: number, speed: number, eps: number) =>
      jump || Math.abs(target - from) < eps
        ? target
        : from + (target - from) * (1 - Math.exp(-dt * speed));
    const goal: Pose = {
      at: held ? pose.at : card.phase === 'free' ? 0 : 1,
      dx: held ? pose.dx : 0,
      dy: held ? pose.dy : 0,
      lift: held || card.phase === 'free' ? 1 : jammed ? 0.45 : 0,
      tilt: jammed ? -5 : card.phase === 'free' ? -9 : 0,
      turn: turned ? 180 : 0,
      flip: faceDown ? 180 : 0,
    };
    const next: Pose = {
      at: to(pose.at, goal.at, 7, 0.002),
      dx: to(pose.dx, goal.dx, 14, 0.3),
      dy: to(pose.dy, goal.dy, 14, 0.3),
      lift: to(pose.lift, goal.lift, 14, 0.01),
      tilt: to(pose.tilt, goal.tilt, 14, 0.05),
      turn: to(pose.turn, goal.turn, 9, 0.3),
      flip: to(pose.flip, goal.flip, 9, 0.3),
    };
    setPose(next);
    return POSE.some((key) => next[key] !== goal[key]);
  }, paused);
  useLayoutEffect(() => wake(), [card, wake]);

  const lay = (cut: number) => () => setCard({ cut, hold: WRONG, phase: 'free' });
  const push = () => setCard(settle);
  const turnRight = () => setCard((c) => settle({ ...c, hold: RIGHT }));
  const plain: Demo = [
    [0, lay(0)],
    [600, push],
  ];
  const cornered: Demo = [
    [0, lay(CUT)],
    [700, push],
    [1100, turnRight],
  ];
  const demo = useDemo([...plain, [2300, lay(CUT)], ...cornered.slice(1)]);

  const turn = () =>
    setCard((c) => {
      if (c.phase === 'seated') return { ...c, phase: 'free' };
      const next = { ...c, hold: (c.hold + 1) % HOLDS.length };
      return c.phase === 'jammed' ? settle(next) : next;
    });

  const seated = card.phase === 'seated' && pose.at > 0.97;
  const good = card.hold === RIGHT;
  const news = seated ? (good ? copy.right : copy.wrong) : '';

  return (
    <ThinkStage
      theme={theme}
      locale={locale}
      phoneHeight={470}
      caption={copy.caption}
      after={card.cut > 0}
      setAfter={(after) => demo.play(after ? cornered : plain)}
    >
      {(size) => {
        const { tall, s, tray, phone, slot, home, clock, unit } = layout(size);
        const way = { x: slot.x - home.x, y: slot.y - home.y };
        const x = home.x + way.x * pose.at + pose.dx;
        const y = home.y + way.y * pose.at + pose.dy;
        const flip = Math.cos((pose.flip * Math.PI) / 180);
        const spin = `rotate(${(pose.turn + pose.tilt).toFixed(2)}) scale(${(Math.abs(flip) < 0.02 ? 0.02 : flip).toFixed(3)} 1)`;
        const up = pose.lift * s * 0.9;
        const jam = card.phase === 'jammed' ? collision(card.cut, holdAt(card.hold)) : [];
        const bezel = Math.max(7, phone.w * 0.026);
        const round = phone.w * 0.12;
        const ink = seated && !good ? 'var(--dv-accent)' : 'var(--dv-ink)';
        const handlers = dragHandlers<SVGRectElement>((px, py, phase) => {
          if (phase === 'down') {
            demo.stop();
            hand.current = { x: px - x, y: py - y, moved: false };
            return;
          }
          const held = hand.current;
          if (!held) return;
          const to = { x: px - held.x, y: py - held.y };
          if (phase === 'move') {
            if (!held.moved && Math.hypot(to.x - x, to.y - y) < 5) return;
            held.moved = true;
            if (card.phase !== 'free') setCard({ ...card, phase: 'free' });
            setPose((p) => ({ ...p, at: 0, dx: to.x - home.x, dy: to.y - home.y }));
            wake();
            return;
          }
          hand.current = null;
          if (!held.moved) turn();
          else if (Math.hypot(to.x - slot.x, to.y - slot.y) < tray.w * 0.55) {
            setPose((p) => ({ ...p, at: 1, dx: to.x - slot.x, dy: to.y - slot.y }));
            push();
          } else wake();
        });
        return (
          <svg className="think-fill" viewBox={`0 0 ${size.w} ${size.h}`}>
            <g aria-hidden="true">
              {/* the tray, pulled out of the side of the phone */}
              <g transform={`translate(${slot.x} ${slot.y})`}>
                <rect
                  x={-tray.w / 2}
                  y={-tray.h / 2 - (tall ? s * 3 : 0)}
                  width={tray.w + (tall ? 0 : s * 3)}
                  height={tray.h + (tall ? s * 3 : 0)}
                  rx={s * 0.9}
                  fill="var(--dv-secondary)"
                />
                <path
                  d={toPath(outline(card.cut, 0.2), s)}
                  fill="var(--dv-plate)"
                  stroke="var(--dv-plate)"
                  strokeWidth={s * 0.5}
                  strokeLinejoin="round"
                />
                {/* the pins its contacts have to meet */}
                <g fill="var(--dv-rule-2)">
                  {[-1.85, 0, 1.85].flatMap((py) =>
                    [-3.8, -0.55].map((px) => (
                      <rect
                        key={`${px}${py}`}
                        x={(px - 0.75) * s}
                        y={(py - 0.55) * s}
                        width={1.3 * s}
                        height={1.1 * s}
                        rx={0.2 * s}
                      />
                    )),
                  )}
                </g>
              </g>

              <rect {...box(phone)} rx={round} fill="var(--dv-ink)" />
              <rect
                x={phone.x + bezel}
                y={phone.y + bezel}
                width={phone.w - bezel * 2}
                height={phone.h - bezel * 2}
                rx={Math.max(0, round - bezel)}
                fill="var(--dv-surface)"
              />
              <g textAnchor="middle" transform={`translate(${phone.x + phone.w / 2} ${clock})`}>
                <text
                  fill="var(--dv-ink)"
                  style={{ font: `600 ${unit * 27}px var(--f-d)`, letterSpacing: '-0.05em' }}
                >
                  9:41
                </text>
                <g transform={`translate(${-unit * 14} ${unit * (tall ? 20 : 40)})`}>
                  {[0, 1, 2, 3].map((i) => (
                    <rect
                      key={i}
                      x={unit * i * 7.6}
                      y={-unit * (5 + i * 4)}
                      width={unit * 5.2}
                      height={unit * (5 + i * 4)}
                      rx={unit}
                      fill={seated && good ? 'var(--dv-ink)' : 'var(--dv-rule-2)'}
                    />
                  ))}
                  {seated && !good && (
                    <path
                      d={`M${-unit * 1} ${unit * 2}L${unit * 29} ${-unit * 19}`}
                      stroke="var(--dv-accent)"
                      strokeWidth={unit * 2.6}
                      strokeLinecap="round"
                    />
                  )}
                </g>
                <text
                  y={unit * (tall ? 32 : 56)}
                  fill={ink}
                  style={{ font: `650 ${unit * 9.5}px var(--f-d)`, letterSpacing: '-0.03em' }}
                >
                  {news}
                </text>
              </g>

              <g
                transform={`translate(${(x + up * 0.5).toFixed(2)} ${(y + up).toFixed(2)}) ${spin}`}
                opacity={card.phase === 'seated' ? 0 : 0.25}
              >
                <path
                  d={toPath(outline(card.cut), s)}
                  stroke="#000"
                  strokeWidth={s * 0.5}
                  strokeLinejoin="round"
                />
              </g>
              <g transform={`translate(${x.toFixed(2)} ${(y - up).toFixed(2)})`}>
                <g transform={`${spin} scale(${1 + pose.lift * 0.03})`}>
                  <Card s={s} cut={card.cut} back={flip < 0} />
                </g>
                {jam.length > 0 && pose.at > 0.9 && (
                  <path
                    d={toPath(jam, s)}
                    transform={`rotate(${pose.tilt.toFixed(2)})`}
                    fill="var(--dv-accent)"
                    stroke="var(--dv-accent)"
                    strokeWidth={s * 0.5}
                    strokeLinejoin="round"
                  />
                )}
              </g>
            </g>
            <rect
              role="button"
              tabIndex={0}
              aria-label={news ? `${copy.card}. ${news}` : copy.card}
              x={x - (CARD_W / 2 + 0.6) * s}
              y={y - (CARD_H / 2 + 0.6) * s}
              width={(CARD_W + 1.2) * s}
              height={(CARD_H + 1.2) * s}
              rx={s}
              fill="transparent"
              className="think-drag"
              onKeyDown={(event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return;
                event.preventDefault();
                demo.stop();
                if (card.phase === 'free') push();
                else turn();
              }}
              {...handlers}
            />
          </svg>
        );
      }}
    </ThinkStage>
  );
}

const box = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => ({
  x,
  y,
  width: w,
  height: h,
});
