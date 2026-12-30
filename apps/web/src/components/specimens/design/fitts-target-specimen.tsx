import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { clamp, useReduced } from '../shared/canvas-kit';
import { Caption } from '../shared/slots';
import type { StageCopy } from '../shared/time-stage';
// oxlint-disable-next-line import/no-unassigned-import -- Vite injects this shared stylesheet.
import '../specimens.css';
// oxlint-disable-next-line import/no-unassigned-import -- Vite injects this stylesheet.
import './fitts-target.css';

interface Copy {
  far: string;
  near: string;
  alarm: string;
  took: string;
  stop: string;
  second: string;
  caption: string;
}

const COPY: StageCopy<Copy> = {
  en: {
    far: 'Small and far away',
    near: 'Big and close',
    alarm: 'Alarm',
    took: 'Stopped in',
    stop: 'Stop',
    second: ' s',
    caption: 'Press a clock, then stop it as fast as you can.',
  },
  ru: {
    far: 'Маленькая и далеко',
    near: 'Большая и рядом',
    alarm: 'Будильник',
    took: 'Выключен за',
    stop: 'Стоп',
    second: ' с',
    caption: 'Нажми на часы и поскорее выключи будильник.',
  },
  zh: {
    far: '又小又远',
    near: '又大又近',
    alarm: '闹钟',
    took: '关掉用时',
    stop: '停止',
    second: ' 秒',
    caption: '点一下时间，再尽快关掉闹钟。',
  },
  ja: {
    far: '小さくて遠い',
    near: '大きくて近い',
    alarm: 'アラーム',
    took: '止めるまで',
    stop: '停止',
    second: ' 秒',
    caption: '時計を押して、できるだけ速く止めてみよう。',
  },
  es: {
    far: 'Pequeño y lejos',
    near: 'Grande y cerca',
    alarm: 'Alarma',
    took: 'Apagada en',
    stop: 'Parar',
    second: ' s',
    caption: 'Pulsa un reloj y apágalo lo antes posible.',
  },
  ko: {
    far: '작고 멀다',
    near: '크고 가깝다',
    alarm: '알람',
    took: '끄기까지',
    stop: '중지',
    second: '초',
    caption: '시계를 누른 뒤 최대한 빨리 꺼 보세요.',
  },
  fr: {
    far: 'Petit et loin',
    near: 'Grand et proche',
    alarm: 'Réveil',
    took: 'Arrêté en',
    stop: 'Stop',
    second: ' s',
    caption: 'Appuie sur une heure, puis arrête vite le réveil.',
  },
  de: {
    far: 'Klein und weit weg',
    near: 'Groß und nah',
    alarm: 'Wecker',
    took: 'Gestoppt nach',
    stop: 'Stopp',
    second: ' s',
    caption: 'Drück auf eine Uhr und stopp sie schnell.',
  },
};

interface Point {
  x: number;
  y: number;
}

/** Fitts's law in Shannon's form, with the usual constants of a mouse, in seconds. */
const moveTime = (distance: number, size: number) => 0.1 + 0.15 * Math.log2(distance / size + 1);
/** The speed of a reaching hand: it leaves and arrives at rest (minimum jerk). */
const reach = (t: number) => t ** 3 * (10 - 15 * t + 6 * t * t);

/** A point of a button, as a share of its width and height. */
function spot(el: Element, within: DOMRect, x: number, y: number): Point {
  const box = el.getBoundingClientRect();
  return { x: box.left + box.width * x - within.left, y: box.top + box.height * y - within.top };
}

interface AlarmProps {
  copy: Copy;
  locale: string;
  near: boolean;
  paused: boolean;
}

/** One alarm. A pointer stops it once by itself; after that it is the visitor's turn. */
function Alarm({ copy, locale, near, paused }: AlarmProps) {
  const reduced = useReduced();
  const side = useRef<HTMLDivElement>(null);
  const clock = useRef<HTMLButtonElement>(null);
  const stop = useRef<HTMLButtonElement>(null);
  const hand = useRef<SVGSVGElement>(null);
  const since = useRef(0);
  const [ringing, setRinging] = useState(true);
  const [took, setTook] = useState<number>();
  const [misses, setMisses] = useState<Point[]>([]);
  const [yours, setYours] = useState(false);

  useEffect(() => {
    if (yours || paused) return undefined;
    let frame = 0;
    let began = 0;
    const run = (now: number) => {
      if (!side.current || !clock.current || !stop.current || !hand.current) return;
      began ||= now;
      const within = side.current.getBoundingClientRect();
      const from = spot(clock.current, within, 0.5, 0.5);
      // Beside the word, so that it stays readable.
      const to = spot(stop.current, within, 0.74, 0.62);
      const target = stop.current.getBoundingClientRect();
      const total = moveTime(
        Math.hypot(to.x - from.x, to.y - from.y),
        Math.min(target.width, target.height),
      );
      const t = reduced ? total : clamp((now - began) / 1000 - 1.1, 0, total);
      const at = reach(t / total);
      hand.current.style.transform = `translate(${from.x + (to.x - from.x) * at}px, ${from.y + (to.y - from.y) * at}px)`;
      if (t < total) frame = requestAnimationFrame(run);
      else {
        setRinging(false);
        setTook(total);
      }
    };
    frame = requestAnimationFrame(run);
    // The resting pointer stays on its button when the window changes.
    const again = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(run);
    });
    if (side.current) again.observe(side.current);
    return () => {
      cancelAnimationFrame(frame);
      again.disconnect();
    };
  }, [yours, paused, reduced]);

  function ring() {
    since.current = performance.now();
    setYours(true);
    setMisses([]);
    setTook(undefined);
    setRinging(true);
  }
  function silence() {
    if (!ringing || !yours) return;
    setTook((performance.now() - since.current) / 1000);
    setRinging(false);
  }
  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    const pressed = event.target as Node;
    if (stop.current?.contains(pressed)) silence();
    else if (clock.current?.contains(pressed)) ring();
    else if (ringing && yours) {
      const box = event.currentTarget.getBoundingClientRect();
      const miss = { x: event.clientX - box.left, y: event.clientY - box.top };
      setMisses((all) => [...all, miss]);
    }
  }

  const seconds = took?.toLocaleString(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  return (
    <div
      ref={side}
      className="fitts-side"
      data-near={near || undefined}
      data-ringing={ringing || undefined}
      onPointerDown={onPointerDown}
    >
      <Dawn asleep={!near} />
      <p className="fitts-name">{near ? copy.near : copy.far}</p>
      {/* A pointer acts on the way down, so the time is the hand's; a click is the keyboard's. */}
      <button
        ref={clock}
        type="button"
        className="fitts-clock"
        onClick={(event) => event.detail === 0 && ring()}
      >
        <b>7:00</b>
        <span>
          {seconds ? `${copy.took} ` : copy.alarm}
          {seconds && (
            <strong>
              {seconds}
              {copy.second}
            </strong>
          )}
        </span>
      </button>
      <button
        ref={stop}
        type="button"
        className="fitts-stop"
        onClick={(event) => event.detail === 0 && silence()}
      >
        {copy.stop}
      </button>
      {misses.map(({ x, y }, i) => (
        <i key={i} className="fitts-miss" style={{ left: x, top: y }} />
      ))}
      {!yours && (
        <svg ref={hand} className="fitts-hand" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2 1.5v18.2l4.7-4.4 3 7 3.6-1.6-3-6.8h6.5z" />
        </svg>
      )}
    </div>
  );
}

/** What the alarm shows behind the hour: a house that is still asleep. */
function Dawn({ asleep }: { asleep: boolean }) {
  return (
    <svg
      className="fitts-dawn"
      viewBox="0 0 930 846"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <circle data-c="sun" cx="150" cy="676" r="92" />
      <path
        data-c="far"
        d="M0 676c120-60 230-74 350-34 130 44 220 20 330-30 90-40 170-44 250-22v256H0z"
      />
      <path data-c="hill" d="M0 752c170-70 330-60 480-22 160 40 300 10 450-46v162H0z" />
      <path data-c="near" d="M0 812c210-34 420-40 930-8v42H0z" />
      {/* the big button would cover the house */}
      {asleep && (
        <g transform="translate(150 0)">
          <path
            data-c="tree"
            d="M640 724V612c0-34 14-58 26-58s26 24 26 58v112zM700 716v-76c0-26 11-44 20-44s20 18 20 44v72z"
          />
          <path data-c="wall" d="M470 662h146v82H470z" />
          <path data-c="tree" d="m452 668 40-56h102l40 56zM574 592h20v40h-20z" />
          <path data-c="lamp" d="M494 686h28v28h-28zM562 686h28v28h-28z" />
        </g>
      )}
    </svg>
  );
}

export function FittsTargetSpecimen({ locale, theme, paused = false }: SpecimenProps) {
  const copy = COPY[locale];
  return (
    <div className="dv-specimen" data-domain="design" data-theme={theme} lang={locale}>
      <div className="dv-specimen-stage fitts">
        {[false, true].map((near) => (
          <Alarm key={String(near)} copy={copy} locale={locale} near={near} paused={paused} />
        ))}
      </div>
      <Caption>{copy.caption}</Caption>
    </div>
  );
}
