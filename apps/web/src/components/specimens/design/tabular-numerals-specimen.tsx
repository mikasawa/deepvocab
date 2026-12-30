import { useEffect, useRef, useState } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { useReduced } from '../shared/canvas-kit';
import { Caption } from '../shared/slots';
import type { StageCopy } from '../shared/time-stage';
// oxlint-disable-next-line import/no-unassigned-import -- Vite injects this shared stylesheet.
import '../specimens.css';
// oxlint-disable-next-line import/no-unassigned-import -- Vite injects this stylesheet.
import './tabular-numerals.css';

const COPY: StageCopy<{ before: string; after: string; lap: string; caption: string }> = {
  en: {
    before: 'Each digit its own width',
    after: 'Every digit the same width',
    lap: 'Lap',
    caption: 'Press a stopwatch to stop both.',
  },
  ru: {
    before: 'Цифры разной ширины',
    after: 'Цифры одной ширины',
    lap: 'Круг',
    caption: 'Нажми на секундомер, чтобы остановить оба.',
  },
  zh: {
    before: '数字宽窄不一',
    after: '数字一样宽',
    lap: '圈',
    caption: '点一下秒表，两个会同时停下。',
  },
  ja: {
    before: '数字の幅がばらばら',
    after: '数字の幅がすべて同じ',
    lap: 'ラップ',
    caption: 'ストップウォッチを押すと両方止まるよ。',
  },
  es: {
    before: 'Cada cifra con su ancho',
    after: 'Todas las cifras igual de anchas',
    lap: 'Vuelta',
    caption: 'Pulsa un cronómetro para parar los dos.',
  },
  ko: {
    before: '숫자마다 다른 너비',
    after: '모두 같은 너비',
    lap: '랩',
    caption: '스톱워치를 누르면 둘 다 멈춰요.',
  },
  fr: {
    before: 'Chaque chiffre a sa largeur',
    after: 'Tous les chiffres ont la même largeur',
    lap: 'Tour',
    caption: 'Appuie sur un chrono pour arrêter les deux.',
  },
  de: {
    before: 'Jede Ziffer anders breit',
    after: 'Alle Ziffern gleich breit',
    lap: 'Runde',
    caption: 'Drück auf eine Stoppuhr, um beide anzuhalten.',
  },
};

const LAPS = [68_840, 71_110, 80_060, 71_710];
/** Where the clock starts, and where it stands when motion is off. */
const START = 71_170;

const two = (n: number) => String(Math.floor(n)).padStart(2, '0');
function split(ms: number): [string, string, string] {
  return [String(Math.floor(ms / 60_000)), two((ms / 1000) % 60), two((ms / 10) % 100)];
}

function Time({ ms }: { ms: number }) {
  const [minutes, seconds, hundredths] = split(ms);
  return (
    <>
      <span>{minutes}</span>
      <i>:</i>
      <span>{seconds}</span>
      <i>.</i>
      <span>{hundredths}</span>
    </>
  );
}

export function TabularNumeralsSpecimen({ locale, theme, paused }: SpecimenProps) {
  const copy = COPY[locale];
  const reduced = useReduced();
  const [stopped, setStopped] = useState<boolean>();
  const stage = useRef<HTMLDivElement>(null);
  const elapsed = useRef(START);
  const running = !paused && !(stopped ?? reduced);

  useEffect(() => {
    if (!running) return undefined;
    const clocks = [...(stage.current?.querySelectorAll('.tnum-clock') ?? [])].map((clock) =>
      clock.querySelectorAll('span'),
    );
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      elapsed.current = (elapsed.current + (last ? now - last : 0)) % 600_000;
      last = now;
      const parts = split(elapsed.current);
      for (const digits of clocks)
        digits.forEach((group, i) => {
          group.textContent = parts[i] ?? '';
        });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  return (
    <div className="dv-specimen" data-domain="design" data-theme={theme} lang={locale}>
      <div ref={stage} className="dv-specimen-stage tnum">
        {(['proportional-nums', 'tabular-nums'] as const).map((digits) => (
          <div key={digits} className="tnum-side" style={{ fontVariantNumeric: digits }}>
            <p>{digits === 'tabular-nums' ? copy.after : copy.before}</p>
            <button
              type="button"
              className="tnum-clock"
              aria-pressed={running}
              onClick={() => setStopped(running)}
            >
              <Time ms={START} />
            </button>
            <ol>
              {LAPS.map((ms, i) => (
                <li key={ms}>
                  {copy.lap} {i + 1}
                  <b>
                    <Time ms={ms} />
                  </b>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
      <Caption>{copy.caption}</Caption>
    </div>
  );
}
