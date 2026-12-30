import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { SplitStage } from '../shared/split-stage';
import type { StageCopy } from '../shared/time-stage';
import { COLUMNS, isOut, newPanel, stepPanel, type Panel } from './dark-cockpit-model';
import { useTicker } from './thinking-hooks';
// oxlint-disable-next-line import/no-unassigned-import -- Vite injects this stylesheet.
import './thinking.css';

interface Copy {
  caption: string;
  /** For a screen reader. */
  fine: string;
  fault: string;
}
const COPY: StageCopy<Copy> = {
  en: { caption: 'Drag the line. Press the fault to fix it.', fine: 'Fine', fault: 'Fault' },
  ru: {
    caption: 'Двигай линию. Нажми на поломку, чтобы починить.',
    fine: 'В порядке',
    fault: 'Поломка',
  },
  zh: { caption: '拖动分界线。点一下故障就能修好。', fine: '正常', fault: '故障' },
  ja: {
    caption: '線を動かして比べ、故障を押して直しましょう。',
    fine: '正常',
    fault: '故障',
  },
  es: {
    caption: 'Arrastra la línea. Pulsa el fallo para arreglarlo.',
    fine: 'Bien',
    fault: 'Fallo',
  },
  ko: { caption: '선을 끌어 보세요. 고장을 누르면 고쳐져요.', fine: '정상', fault: '고장' },
  fr: {
    caption: 'Déplace la ligne. Appuie sur la panne pour la réparer.',
    fine: 'Normal',
    fault: 'Panne',
  },
  de: {
    caption: 'Zieh die Linie. Drück auf die Störung, um sie zu beheben.',
    fine: 'In Ordnung',
    fault: 'Störung',
  },
};

/** Engraved on the instruments, on a 24 × 24 field. */
const SIGNS = [
  'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z', // fuel
  'M13 2L5 14h6l-1 8 9-13h-7z', // current
  'M10 4a2 2 0 0 1 4 0v9.5a4.5 4.5 0 1 1-4 0zM12 9v8', // temperature
  'M3 9h11a3 3 0 1 0-3-3M3 13h16a3 3 0 1 1-3 3M3 17h7a2 2 0 1 1-2 2', // air
  'M12 8.5a3.5 3.5 0 1 0 .01 0zM12 2v4M12 18v4M2 12h4M18 12h4M5 5l2.8 2.8M16.2 16.2L19 19M19 5l-2.8 2.8M7.8 16.2L5 19', // hydraulics
  'M3 8h16v9H3zM19 11h2.5v3H19M7 11v3M11 11v3', // battery
  'M12 22v-9M12 11a1 1 0 1 0 .01 0M7.8 16a6 6 0 1 1 8.4 0M5 19a9.6 9.6 0 1 1 14 0', // radio
  'M6 21V3h12v18zM14.5 12h.1M3 21h18', // door
] as const;
/** What an all-lights panel uses for "fine". One of them looks just like trouble. */
const LAMPS = ['green', 'blue', 'white', 'amber', 'green', 'blue', 'green'] as const;
const KINDS = ['dial', 'key', 'key', 'lever'] as const;

/** Which instrument fails next. The first one stands to the right of the line. */
const FAULTS = [13, 30, 7, 2, 20, 17, 27, 9];
/** A phone shows five columns. */
const PHONE_COLUMNS = 5;
const PHONE_FAULTS = [11, 28, 4, 2, 19, 17, 24, 9];

/** The needle: the normal range is the upper third of the dial, trouble is off to a side. */
const angle = (value: number) => Math.max(-125, Math.min(125, (value - 0.5) * 110));

interface Sim {
  panel: Panel;
  failing: { index: number; to: number } | null;
  round: number;
  carry: number;
  sinceCheck: number;
}

interface CockpitProps {
  columns: number;
  bad: number | undefined;
  /** Whether what is fine says so. */
  lit: boolean;
  copy: Copy;
  needle: (index: number, node: SVGElement | null) => void;
  press: (index: number) => void;
  /** The instrument the keyboard is on. Both panels show it, since the line may cover either. */
  focus: number | undefined;
  setFocus: (index: number | undefined) => void;
}

function Cockpit({ columns, bad, lit, copy, needle, press, focus, setFocus }: CockpitProps) {
  return (
    // One panel drawn twice: the keyboard and a screen reader get it once.
    <div
      className="ck"
      aria-hidden={lit || undefined}
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {KINDS.flatMap((kind, row) =>
        Array.from({ length: columns }, (_, column) => {
          const i = row * COLUMNS + column;
          const lamp = i === bad ? 'fault' : lit ? LAMPS[(i * 3 + row) % LAMPS.length] : 'off';
          const sign = <path className="ck-sign" d={SIGNS[(column + row * 3) % SIGNS.length]} />;
          return (
            <button
              type="button"
              key={i}
              data-kind={kind}
              data-lamp={lamp}
              data-focus={i === focus || undefined}
              // There is something to press only where something is wrong.
              tabIndex={!lit && i === bad ? 0 : -1}
              onFocus={(event) => {
                if (event.currentTarget.matches(':focus-visible')) setFocus(i);
              }}
              onBlur={() => setFocus(undefined)}
              aria-label={`${i + 1}. ${i === bad ? copy.fault : copy.fine}`}
              onClick={() => press(i)}
            >
              {kind === 'dial' ? (
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <circle className="ck-face" cx={50} cy={50} r={49} />
                  <path className="ck-scale" d="M16.2 69.5a39 39 0 1 1 67.6 0" />
                  <path className="ck-range" d="M18.1 27.6a39 39 0 0 1 63.8 0" />
                  <g transform="translate(38.5 67) scale(.96)">{sign}</g>
                  <path
                    className="ck-needle"
                    ref={(node) => needle(i, node)}
                    d="M50 58V17"
                    transform="rotate(0 50 50)"
                  />
                  <circle className="ck-pin" cx={50} cy={50} r={5} />
                </svg>
              ) : kind === 'key' ? (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  {sign}
                </svg>
              ) : (
                <svg viewBox="0 0 60 60" aria-hidden="true">
                  <rect className="ck-lamp" x={18} y={3} width={24} height={9} rx={4.5} />
                  <circle className="ck-face" cx={30} cy={40} r={17} />
                  <path className="ck-arm" d="M30 40V24" />
                </svg>
              )}
            </button>
          );
        }),
      )}
    </div>
  );
}

export function DarkCockpitSpecimen(props: SpecimenProps) {
  const { locale, paused, compact } = props;
  const copy = COPY[locale];
  const faults = compact ? PHONE_FAULTS : FAULTS;
  const [bad, setBad] = useState<number | undefined>(faults[0]);
  const [first] = useState(() => ({ index: faults[0] ?? 0, to: 1.75 }));
  const sim = useRef<Sim>({
    panel: newPanel(),
    failing: first,
    round: 0,
    carry: 0,
    sinceCheck: 0,
  });
  const needles = useRef(new Map<string, SVGElement>());
  const timer = useRef(0);
  const [focus, setFocus] = useState<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  /** A light comes on only as the result of this test. */
  const check = () => {
    const s = sim.current;
    s.sinceCheck = 0;
    const at = s.panel.findIndex(isOut);
    setBad(at < 0 ? undefined : at);
  };
  const wake = useTicker((dt, jump) => {
    const s = sim.current;
    s.carry += jump ? 1.5 : dt;
    while (s.carry > 0.05) {
      s.carry -= 0.05;
      stepPanel(s.panel, s.failing, 0.05, Math.random);
    }
    s.sinceCheck += dt;
    if (jump || s.sinceCheck > 0.25) check();
    for (const [key, node] of needles.current) {
      const value = s.panel[Number(key.slice(1))] ?? 0.5;
      node.setAttribute('transform', `rotate(${angle(value).toFixed(1)} 50 50)`);
    }
    return !jump;
  }, paused);

  // The other panel has other columns: what is wrong moves to a place that it has.
  const order = useRef(faults);
  useLayoutEffect(() => {
    if (order.current === faults) return;
    order.current = faults;
    const s = sim.current;
    if (!s.failing) return;
    const from = s.failing.index;
    const to = faults[s.round % faults.length] ?? 0;
    s.failing = { ...s.failing, index: to };
    const value = s.panel[from] ?? 0.5;
    s.panel[from] = 0.5;
    s.panel[to] = value;
    check();
    wake();
  });

  const press = (index: number) => {
    const s = sim.current;
    if (s.failing?.index !== index) return;
    s.failing = null;
    s.panel[index] = 0.5;
    check();
    wake();
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      s.round += 1;
      const next = order.current;
      s.failing = { index: next[s.round % next.length] ?? 0, to: s.round % 2 ? -0.75 : 1.75 };
      wake();
    }, 1400);
  };
  const side = (lit: boolean) => (
    <Cockpit
      columns={compact ? PHONE_COLUMNS : COLUMNS}
      lit={lit}
      bad={bad}
      copy={copy}
      press={press}
      focus={focus}
      setFocus={setFocus}
      needle={(index, node) => {
        const key = `${lit ? 'l' : 'd'}${index}`;
        if (node) needles.current.set(key, node);
        else needles.current.delete(key);
      }}
    />
  );
  return (
    <SplitStage
      {...props}
      domain="design"
      caption={copy.caption}
      before={side(true)}
      after={side(false)}
    />
  );
}
