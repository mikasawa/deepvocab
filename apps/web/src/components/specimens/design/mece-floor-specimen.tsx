import { useRef, useState, type KeyboardEvent } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { mixColors } from '@/lib/mix-colors';
import type { StageCopy } from '../shared/time-stage';
import {
  BROKEN,
  CHILD_END,
  FEW,
  FLUSH,
  MAX_AGE,
  SENIOR_START,
  VISITORS,
  groupsOf,
  heightCm,
  moveFloor,
  queue,
  spans,
} from './mece-model';
import { Person } from './mece-people';
import { dragHandlers, useDemo, useTicker } from './thinking-hooks';
import { ThinkStage, type Size } from './thinking-kit';

interface Copy {
  groups: readonly [string, string, string];
  twice: string;
  none: string;
  caption: string;
}

const COPY: StageCopy<Copy> = {
  en: {
    groups: ['Child', 'Adult', 'Senior'],
    twice: 'Counted twice',
    none: 'Left out',
    caption: 'Drag the yellow floor yourself.',
  },
  ru: {
    groups: ['Дети', 'Взрослые', 'Пожилые'],
    twice: 'Посчитаны дважды',
    none: 'Забыты',
    caption: 'Подвигай жёлтый пол.',
  },
  zh: {
    groups: ['儿童', '成人', '老人'],
    twice: '算了两次',
    none: '被漏掉',
    caption: '试着拖动黄色的地板。',
  },
  ja: {
    groups: ['こども', 'おとな', 'シニア'],
    twice: '二重に数えた',
    none: '数え忘れ',
    caption: '黄色い床を動かしてみましょう。',
  },
  es: {
    groups: ['Niños', 'Adultos', 'Mayores'],
    twice: 'Contados dos veces',
    none: 'Olvidados',
    caption: 'Arrastra tú el suelo amarillo.',
  },
  ko: {
    groups: ['어린이', '성인', '어르신'],
    twice: '두 번 셈',
    none: '빠짐',
    caption: '노란 바닥을 직접 끌어 보세요.',
  },
  fr: {
    groups: ['Enfants', 'Adultes', 'Seniors'],
    twice: 'Comptés deux fois',
    none: 'Oubliés',
    caption: 'Déplace toi-même le sol jaune.',
  },
  de: {
    groups: ['Kinder', 'Erwachsene', 'Senioren'],
    twice: 'Doppelt gezählt',
    none: 'Vergessen',
    caption: 'Zieh den gelben Boden selbst.',
  },
};
const COLORS = ['var(--g1)', 'var(--g2)', 'var(--g3)'] as const;
const INKS = ['var(--g1-ink)', 'var(--g2-ink)', 'var(--g3-ink)'] as const;
const WALL = 'var(--dv-plate)';
/** Three rows of feet, so the crowd has some depth. */
const ROWS = [0.012, 0.03, 0.02];

function layout({ w, h }: Size) {
  const ages = w < 620 ? FEW : VISITORS;
  const adult = Math.min(h * 0.46, (w / ages.length) * 4.3);
  const floor = h * 0.67;
  return {
    ages,
    adult,
    floor,
    step: h * 0.1,
    deep: h * 0.965,
    line: queue(ages),
    pad: adult * 0.12,
  };
}

/** Wide characters take a full letter square, the rest a little over half. */
const widthOf = (text: string, size: number) =>
  Array.from(text).reduce((sum, ch) => sum + (ch > '⺀' ? 1 : 0.58), 0) * size;

export function MeceFloorSpecimen({ theme, locale, paused }: SpecimenProps) {
  const copy = COPY[locale];
  const [start, setStart] = useState(BROKEN);
  const goal = useRef<number | null>(null);
  const grab = useRef(0);
  const nodes = useRef<(SVGGElement | null)[]>([]);
  const bodies = useRef(VISITORS.map(() => ({ y: Number.NaN, v: 0 })));
  const targets = useRef<number[]>([]);
  const gravity = useRef(2600);
  const laidOut = useRef('');

  const wake = useTicker((dt, jump) => {
    let busy = false;
    if (goal.current !== null) {
      const to = goal.current;
      const next = start + (to - start) * (jump ? 1 : 1 - Math.exp(-dt * 7));
      if (Math.abs(to - next) < 0.04) goal.current = null;
      else busy = true;
      setStart(goal.current === null ? to : next);
    }
    const g = gravity.current;
    for (const [i, body] of bodies.current.entries()) {
      const ground = targets.current[i] ?? 0;
      if (Number.isNaN(body.y) || jump) {
        body.y = ground;
        body.v = 0;
      } else if (Math.abs(body.y - ground) > 0.3 || Math.abs(body.v) > 8) {
        busy = true;
        // Standing below the floor: jump just high enough to land on it.
        if (body.y > ground + 1 && body.v > -60)
          body.v = -Math.sqrt(2 * g * (body.y - ground + 12));
        const steps = 3;
        for (let s = 0; s < steps; s++) {
          body.v += (g * dt) / steps;
          const y = body.y + (body.v * dt) / steps;
          if (body.v > 0 && y >= ground && body.y <= ground + 1) {
            body.y = ground;
            body.v = body.v > g * 0.1 ? -body.v * 0.24 : 0;
          } else body.y = y;
        }
      } else {
        body.y = ground;
        body.v = 0;
      }
      nodes.current[i]?.setAttribute('transform', `translate(0 ${body.y.toFixed(1)})`);
    }
    return busy;
  }, paused);

  const show = (to: number) => {
    goal.current = to;
    wake();
  };
  const demo = useDemo([[2400, () => show(FLUSH)]]);

  return (
    <ThinkStage
      theme={theme}
      locale={locale}
      phoneHeight={360}
      caption={copy.caption}
      after={start === FLUSH}
      setAfter={(after) => {
        demo.stop();
        show(after ? FLUSH : BROKEN);
      }}
    >
      {(size) => {
        const L = layout(size);
        const room = size.w - L.pad * 2;
        const at = (i: number) => L.pad + ((i + 0.5) / L.ages.length) * room;
        const x = (age: number) =>
          age <= 0 ? 0 : age >= MAX_AGE ? size.w : L.pad + L.line.placeOf(age) * room;
        const personH = (age: number) => (heightCm(age) / 173) * L.adult;
        const groups = L.ages.map((age) => groupsOf(age, start));
        gravity.current = L.adult * 13;
        targets.current = groups.map(
          (own, i) =>
            (own.length ? L.floor - (own.length - 1) * L.step : L.deep) +
            (ROWS[i % 3] ?? 0) * size.h,
        );
        // A resized window moves the floor, not the people: put everyone straight on it.
        const frame = `${size.w}x${size.h}`;
        if (laidOut.current !== frame) {
          laidOut.current = frame;
          for (const [i, body] of bodies.current.entries()) {
            body.y = targets.current[i] ?? 0;
            body.v = 0;
          }
        }
        const [, [from, to] = [0, 0]] = spans(start);
        // The moving floor lies on top wherever it meets another one.
        const floors = [
          { group: 0, from: 0, to: CHILD_END, up: 0 },
          { group: 2, from: SENIOR_START, to: MAX_AGE, up: 0 },
          { group: 1, from: Math.max(from, CHILD_END), to: Math.min(to, SENIOR_START), up: 0 },
          { group: 1, from, to: CHILD_END, up: 1 },
          { group: 1, from: SENIOR_START, to, up: 1 },
        ].filter((f) => f.to > f.from);
        const names = floors.filter((f) => !f.up);
        const wide = Math.min(
          size.h * 0.1,
          ...names.map((f) => {
            const name = copy.groups[f.group] ?? '';
            return ((x(f.to) - x(f.from)) * 0.86) / widthOf(name, 1);
          }),
        );
        const nameSize = Math.max(14, wide);
        const callSize = Math.max(17, Math.min(size.h * 0.05, size.w * 0.045));
        const call = (text: string, count: number, lift: number) => {
          const hit = L.ages.flatMap((age, i) => (groups[i]?.length === count ? [{ age, i }] : []));
          if (!hit.length) return null;
          const half = widthOf(text, callSize) / 2 + 12;
          const mid = hit.reduce((sum, { i }) => sum + at(i), 0) / hit.length;
          const head = Math.max(...hit.map(({ age }) => personH(age)));
          return (
            <text
              x={Math.max(half, Math.min(size.w - half, mid))}
              y={(count ? L.floor - lift : L.deep) - head - callSize * 0.7}
            >
              {text}
            </text>
          );
        };
        const move = (next: number, snap?: number) => {
          demo.stop();
          goal.current = null;
          setStart(moveFloor(next, snap));
          wake();
        };
        const onKeyDown = (event: KeyboardEvent) => {
          const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
          if (!by) return;
          event.preventDefault();
          move(Math.round(start) + by, 0);
        };
        const figure = ({ age, i }: { age: number; i: number }) => (
          <g key={age} transform={`translate(${at(i).toFixed(2)} 0)`}>
            <g
              ref={(node) => {
                nodes.current[i] = node;
                const body = bodies.current[i];
                if (!node || !body) return;
                if (Number.isNaN(body.y)) body.y = targets.current[i] ?? 0;
                node.setAttribute('transform', `translate(0 ${body.y.toFixed(1)})`);
                if (Math.abs(body.y - (targets.current[i] ?? 0)) > 0.3) wake();
              }}
            >
              <Person
                age={age}
                look={i}
                h={personH(age)}
                colors={(groups[i] ?? []).map((g) => COLORS[g] ?? '')}
                halo={groups[i]?.length ? WALL : 'var(--think-pit)'}
              />
            </g>
          </g>
        );
        const people = L.ages
          .map((age, i) => ({ age, i }))
          .sort((a, b) => (ROWS[a.i % 3] ?? 0) - (ROWS[b.i % 3] ?? 0));
        const fallen = people.filter(({ i }) => !groups[i]?.length);
        const standing = people.filter(({ i }) => groups[i]?.length);
        return (
          <svg className="think-fill" viewBox={`0 0 ${size.w} ${size.h}`}>
            <defs>
              <clipPath id="mece-left">
                <rect x={-500} y={-600} width={500} height={700} />
              </clipPath>
              <clipPath id="mece-right">
                <rect x={0} y={-600} width={500} height={700} />
              </clipPath>
            </defs>
            <g aria-hidden="true">
              <rect y={L.floor} width={size.w} height={size.h - L.floor} fill="var(--think-pit)" />
              {/* those without a floor stand in the pit, behind its walls */}
              {fallen.map(figure)}
              {floors.map((f) => {
                const top = L.floor - f.up * L.step;
                const box = { x: x(f.from) - 0.25, width: x(f.to) - x(f.from) + 0.5 };
                return (
                  <g key={`${f.group}-${f.from === from && f.up}`}>
                    <rect
                      {...box}
                      y={top}
                      height={f.up ? L.step + 0.5 : size.h - top}
                      fill={COLORS[f.group]}
                    />
                    <rect
                      {...box}
                      y={top}
                      height={size.h * 0.035}
                      fill={mixColors(COLORS[f.group] ?? WALL, 0.72, WALL)}
                    />
                  </g>
                );
              })}
              {names.map((f) => (
                <g
                  key={f.group}
                  transform={`translate(${(x(f.from) + x(f.to)) / 2} ${size.h * 0.835})`}
                  textAnchor="middle"
                  fill={INKS[f.group]}
                >
                  <text style={{ font: `700 ${nameSize}px var(--f-d)`, letterSpacing: '-0.035em' }}>
                    {copy.groups[f.group]}
                  </text>
                  <text
                    y={nameSize * 0.95 + 2}
                    style={{ font: `500 ${Math.max(14, nameSize * 0.6)}px var(--f-d)` }}
                  >
                    {f.group === 0
                      ? `0–${CHILD_END - 1}`
                      : f.group === 1
                        ? `${Math.round(from)}–${Math.round(to) - 1}`
                        : `${SENIOR_START}+`}
                  </text>
                </g>
              ))}
              {standing.map(figure)}
              <g
                style={{ font: `700 ${callSize}px var(--f-d)`, letterSpacing: '-0.03em' }}
                textAnchor="middle"
                fill="var(--dv-accent)"
              >
                {call(copy.twice, 2, L.step)}
                {call(copy.none, 0, 0)}
              </g>
            </g>
            <rect
              role="slider"
              tabIndex={0}
              aria-label={copy.groups[1]}
              aria-valuemin={3}
              aria-valuemax={32}
              aria-valuenow={Math.round(start)}
              aria-valuetext={`${Math.round(from)}–${Math.round(to) - 1}`}
              x={x(from)}
              y={L.floor - L.adult * 0.8}
              width={x(to) - x(from)}
              height={size.h - L.floor + L.adult * 0.8}
              fill="transparent"
              className="think-drag"
              onKeyDown={onKeyDown}
              {...dragHandlers<SVGRectElement>((px, _y, phase) => {
                if (phase === 'down') {
                  demo.stop();
                  grab.current = px - x(start);
                } else if (phase === 'move') move(L.line.ageAt((px - grab.current - L.pad) / room));
              })}
            />
          </svg>
        );
      }}
    </ThinkStage>
  );
}
