import { useRef } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { useTicker } from '../design/thinking-hooks';
import { useReduced } from '../shared/canvas-kit';
import { Pair } from '../shared/pair';
import { Caption } from '../shared/slots';
import { smooth } from '../shared/time-kit';
import type { StageCopy } from '../shared/time-stage';
// oxlint-disable-next-line import/no-unassigned-import -- Vite injects this shared stylesheet.
import '../specimens.css';
// oxlint-disable-next-line import/no-unassigned-import -- Vite injects this stylesheet.
import './interruptible-motion.css';

interface Copy {
  press: string;
  song: string;
  say: string;
}

const COPY: StageCopy<Copy> = {
  en: {
    press: 'Press, then press again while it is still moving.',
    song: 'The Sea',
    say: 'A music app twice. A press opens or closes the player. Pressed again halfway, the left one jumps, the right one turns around.',
  },
  ru: {
    press: 'Нажми и тут же ещё раз, пока движется.',
    song: 'Море',
    say: 'Одно музыкальное приложение дважды. Нажатие открывает или закрывает плеер. Если нажать на полпути, левый прыгает, а правый плавно разворачивается.',
  },
  zh: {
    press: '点一下，趁它还在动再点一下。',
    song: '大海',
    say: '同一个音乐应用的两份。点一下打开或收起播放器。中途再点，左边会跳一下，右边平稳地掉头。',
  },
  ja: {
    press: '押して、動いているうちにもう一度。',
    song: '海',
    say: '同じ音楽アプリが2つ。押すとプレーヤーが開閉する。途中でもう一度押すと、左は飛び、右はなめらかに引き返す。',
  },
  es: {
    press: 'Pulsa, y vuelve a pulsar mientras se mueve.',
    song: 'El mar',
    say: 'Una app de música dos veces. Al pulsar, el reproductor se abre o se cierra. Si pulsas a mitad de camino, el de la izquierda salta y el de la derecha da la vuelta.',
  },
  ko: {
    press: '누르고, 움직이는 동안 한 번 더 눌러 보세요.',
    song: '바다',
    say: '같은 음악 앱 두 개. 누르면 플레이어가 열리거나 닫힌다. 중간에 다시 누르면 왼쪽은 튀고 오른쪽은 부드럽게 되돌아간다.',
  },
  fr: {
    press: 'Appuie, puis encore une fois pendant qu’il bouge.',
    song: 'La mer',
    say: 'Une appli de musique en double. Un appui ouvre ou ferme le lecteur. Appuyé à mi-chemin, celui de gauche saute, celui de droite fait demi-tour.',
  },
  de: {
    press: 'Drück, und gleich noch mal, solange es fährt.',
    song: 'Das Meer',
    say: 'Eine Musik-App, zweimal. Ein Druck öffnet oder schließt den Player. Noch einmal auf halbem Weg gedrückt, springt der linke, der rechte kehrt um.',
  },
};

/** Both take about as long from end to end. */
const TIMER = 0.6;
const RESPONSE = 0.92;
const DAMPING = 0.86;
/** When the picture presses by itself, in seconds, and how long one round is. */
const PRESSES = [0.5, 0.78, 2.6, 2.88, 3.14, 5.4];
const ROUND = 7;

const closed = () => ({
  goal: 0,
  /** Seconds since the last press. */
  since: 9,
  /** The spring: where the sheet is and how fast it moves. A press changes only its goal. */
  at: 0,
  speed: 0,
  /** Where each sheet was when a press caught it on its way. */
  caught: [0, 0] as [number, number],
  mark: 0,
});
type Sheet = ReturnType<typeof closed>;

/** A CSS keyframe animation: whatever happens, it starts from its own first frame. */
const keyframes = (s: Sheet) => {
  const t = smooth(s.since / TIMER);
  return s.goal ? t : 1 - t;
};

function press(s: Sheet) {
  s.caught = [keyframes(s), s.at];
  s.mark = s.since < TIMER ? 1 : 0;
  s.goal = 1 - s.goal;
  s.since = 0;
}

function advance(s: Sheet, dt: number) {
  const omega = (2 * Math.PI) / RESPONSE;
  const steps = Math.max(1, Math.round(dt * 480));
  for (let i = 0; i < steps; i++) {
    s.speed += ((omega * omega * (s.goal - s.at) - 2 * DAMPING * omega * s.speed) * dt) / steps;
    s.at += (s.speed * dt) / steps;
  }
  s.since += dt;
}

export function InterruptibleMotionSpecimen({ locale, theme, paused }: SpecimenProps) {
  const copy = COPY[locale];
  const reduced = useReduced();
  const stage = useRef<HTMLDivElement>(null);
  const sheet = useRef(closed());
  /** Seconds into the round that plays by itself; below zero after someone pressed. */
  const round = useRef(0);

  function show() {
    const s = sheet.current;
    const mark = s.mark * (1 - smooth((s.since - 0.8) / 0.5));
    stage.current?.querySelectorAll<HTMLElement>('.catch-app').forEach((app, i) => {
      app.style.setProperty('--at', (i ? s.at : keyframes(s)).toFixed(4));
      app.style.setProperty('--caught', (s.caught[i] ?? 0).toFixed(4));
      app.style.setProperty('--mark', mark.toFixed(3));
      app.style.setProperty('--tap', (1 - smooth((s.since - 0.12) / 0.2)).toFixed(3));
    });
  }

  useTicker((dt, still) => {
    const s = sheet.current;
    if (still) {
      // One moment after a press halfway up: one sheet is suddenly at the top, the other in hand.
      Object.assign(s, closed());
      press(s);
      while (s.at < 0.5) advance(s, 1 / 240);
      press(s);
    } else {
      const before = round.current;
      round.current = before + dt;
      if (PRESSES.some((at) => before < at && round.current >= at)) press(s);
      if (round.current > ROUND) round.current = 0;
      advance(s, dt);
    }
    show();
    return true;
  }, paused);

  return (
    <div className="dv-specimen" data-domain="motion" data-theme={theme} lang={locale}>
      <div className="dv-specimen-stage catch" ref={stage}>
        {[0, 1].map((side) => (
          <div className="catch-app" key={side} aria-hidden="true">
            <div className="catch-shelf">
              {COVERS.map((cover) => (
                <svg key={cover} viewBox="0 0 60 60" fill="currentColor">
                  <path fillRule="evenodd" d={cover} />
                </svg>
              ))}
            </div>
            <div className="catch-sheet">
              <div className="catch-head">
                <b>{copy.song}</b>
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M5 3h5v18H5zM14 3h5v18h-5z" />
                </svg>
              </div>
              <div className="catch-art">
                <svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice">
                  <path fill="#f3e3c3" d="M0 0h160v100H0z" />
                  <circle cx="80" cy="50" r="27" fill="#eeb13c" />
                  <path fill="#2f6f7e" d="M0 55h160v45H0z" />
                  <path
                    fill="none"
                    stroke="#eeb13c"
                    strokeWidth="3"
                    strokeLinecap="round"
                    d="M58 62h44M64 70h32M70 78h20M75 86h10"
                  />
                  <path fill="#f8f4e8" d="M118 52V24l17 28zM115 52V32l-10 20z" />
                  <path fill="#17323b" d="M102 54h36l-6 8h-24z" />
                </svg>
              </div>
              <div className="catch-time">
                1:12
                <i />
                3:40
              </div>
            </div>
            <div className="catch-mark" />
            <div className="catch-finger" />
          </div>
        ))}
        <Pair locale={locale} />
        <button
          type="button"
          className="catch-press"
          aria-label={copy.say}
          disabled={reduced}
          onPointerDown={(event) => {
            if (event.button !== 0 || !event.isPrimary) return;
            round.current = -8;
            press(sheet.current);
          }}
          onClick={(event) => {
            // A click without a pointer comes from the keyboard.
            if (event.detail) return;
            round.current = -8;
            press(sheet.current);
          }}
        />
      </div>
      {!reduced && <Caption>{copy.press}</Caption>}
    </div>
  );
}

/** Record covers on the shelf behind, each a single shape. */
const COVERS = [
  'M30 8a22 22 0 1 0 0 44 22 22 0 0 0 0-44zm0 15a7 7 0 1 1 0 14 7 7 0 0 1 0-14z',
  'M0 60 30 14l30 46z',
  'M0 6h60v8H0zM0 22h60v8H0zM0 38h60v8H0zM0 54h60v6H0z',
  'M0 0a30 30 0 0 0 30 30A30 30 0 0 0 0 60zM60 0a30 30 0 0 1-30 30 30 30 0 0 1 30 30z',
  'M0 60V30a30 30 0 0 1 60 0v30H46V30a16 16 0 0 0-32 0v30z',
  'M10 10h16v16H10zM34 10h16v16H34zM10 34h16v16H10zM34 34h16v16H34z',
  'M0 42c10-12 20-12 30 0s20 12 30 0v18H0zM12 20a9 9 0 1 0 18 0 9 9 0 0 0-18 0z',
  'M30 0v30H0A30 30 0 0 1 30 0zM60 30a30 30 0 0 1-30 30V30z',
  'M27 6h6v21h21v6H33v21h-6V33H6v-6h21z',
];
