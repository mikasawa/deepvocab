import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { useReduced } from '../shared/canvas-kit';
import { Segments } from '../shared/controls';
import { COPY, type StateCopy } from './state-architecture-copy';
import {
  END,
  LANES,
  NIGHT,
  STEP,
  STOP,
  STOPPED_AT,
  WAIT,
  batteryAt,
  clock,
  cutAt,
  minutesAt,
  routeAt,
  type Answer,
} from './state-architecture-model';
import { MorningScene, NightScene, Pitch } from './state-architecture-scenes';
import { useTicker } from './thinking-hooks';
import { ThinkPair } from './thinking-kit';
// oxlint-disable-next-line import/no-unassigned-import -- Vite injects this stylesheet.
import './state-architecture.css';

const MOMENTS = ['resting', 'working', 'question', 'details'] as const;
type Moment = (typeof MOMENTS)[number];

/** The night played fast: metres of route in one second. */
const PACE = 46;
/** Where "Working" starts: a few lanes before the hedgehog. */
const EARLIER = STOP - 5.2 * PACE;
/** How long the hedgehog needs to walk out of the picture. */
const LEAVES = 1700;
const MORNING = 9.5 * 60;
/** The minute it was home again. */
const DAWN = Math.round(NIGHT);
/** The minute the pitch was half done: a few minutes before the hedgehog. */
const HALF = (() => {
  let minute = 0;
  while (cutAt(routeAt(minute), 'wait') < 0.5) minute++;
  return minute;
})();
/** The battery over the night, on a field of 100 by 100. */
const DRAIN = [0, STOPPED_AT, STOPPED_AT + WAIT, NIGHT]
  .map((at) => `L${(at / NIGHT) * 100} ${100 - batteryAt(routeAt(at))}`)
  .join('');

interface Night {
  moment: Moment;
  /** Metres of the route so far. */
  s: number;
  answer: Answer;
  answered: boolean;
}

const minuteOf = ({ moment, s, answered }: Night) =>
  moment === 'resting' || moment === 'details' ? MORNING : minutesAt(s, answered);

const eventsOf = (copy: StateCopy, answer: Answer) => [
  { at: 0, text: copy.log.left },
  { at: HALF, text: copy.log.half },
  { at: STOPPED_AT, text: copy.log.stop },
  { at: STOPPED_AT + WAIT, text: copy.log[answer] },
  { at: DAWN, text: copy.log.home },
];

interface ScreenProps {
  night: Night;
  copy: StateCopy;
}

// ─── Before: one dashboard for every moment ─────────────────────────────────

const WEEK = [62, 88, 40, 0, 95, 74];

interface DashboardProps extends ScreenProps {
  start: () => void;
  home: () => void;
}

function Dashboard({ night, copy, start, home }: DashboardProps) {
  const { s, answer, answered, moment } = night;
  const now = minuteOf(night);
  const round = answered && answer === 'round';
  const percent = Math.round(cutAt(s, answer) * 100);
  const battery = moment === 'resting' || moment === 'details' ? 100 : batteryAt(s);
  const status = copy.status[moment === 'details' ? 'resting' : moment];
  return (
    <div className="sa-dash">
      <header>
        <b>{copy.name}</b>
        <time>{clock(now)}</time>
      </header>
      <div className="sa-card sa-map">
        <Pitch
          s={s}
          answer={answer}
          hog={moment === 'question' || (moment === 'working' && round)}
          round={round}
        />
      </div>
      <div className="sa-card sa-state">
        <span className="sa-chip" data-is={moment}>
          {status}
        </span>
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <circle cx={32} cy={32} r={27} />
          <circle
            className="sa-ring"
            cx={32}
            cy={32}
            r={27}
            pathLength={100}
            strokeDasharray={battery < 100 ? `${battery} 100` : undefined}
            transform="rotate(-90 32 32)"
          />
        </svg>
        <p>
          {copy.battery}
          <b>{battery}%</b>
        </p>
      </div>
      {[
        [copy.area, `${percent}%`],
        [copy.outside, moment === 'resting' || moment === 'details' ? '14 °C' : '9 °C'],
        [copy.blades, '84%'],
      ].map(([name, value]) => (
        <p key={name} className="sa-card sa-stat">
          {name}
          <b>{value}</b>
        </p>
      ))}
      <div className="sa-card sa-week">
        <p>{copy.week}</p>
        <div>
          {[...WEEK, percent].map((height, i) => (
            <i key={i} style={{ height: `${Math.max(4, height)}%` }} />
          ))}
        </div>
      </div>
      <div className="sa-card sa-log">
        <p>{copy.history}</p>
        <ul>
          {eventsOf(copy, answer)
            .filter((event) => event.at <= now + 0.5)
            .slice(-2)
            .reverse()
            .map((event) => (
              <li key={event.at}>
                <time>{clock(event.at)}</time> {event.text}
              </li>
            ))}
        </ul>
      </div>
      <div className="sa-card sa-do">
        <button type="button" onClick={start}>
          {copy.start}
        </button>
        <button type="button" onClick={home}>
          {copy.home}
        </button>
      </div>
    </div>
  );
}

// ─── After: a screen for each moment ────────────────────────────────────────

function Resting({ night, copy, look }: ScreenProps & { look: () => void }) {
  return (
    <div className="sa-screen sa-rest">
      <MorningScene hog={night.answer === 'round'} />
      <div className="sa-say">
        <h3>{copy.ready}</h3>
        <p>{copy.calm}</p>
        <button type="button" onClick={look}>
          {copy.lastNight}
        </button>
      </div>
    </div>
  );
}

function Working({ night: { s, answer, answered }, copy }: ScreenProps) {
  const round = answered && answer === 'round';
  return (
    <div className="sa-screen sa-work">
      <div className="sa-say">
        <h3>
          {Math.round(cutAt(s, answer) * 100)}%<span> {copy.mown}</span>
        </h3>
        <p>
          {copy.homeBy} {clock(minutesAt(END, answered))}
        </p>
      </div>
      <Pitch night s={s} answer={answer} hog={round} round={round} />
    </div>
  );
}

interface QuestionProps extends ScreenProps {
  leaving: boolean;
  reply: (answer: Answer) => void;
}

function Question({ night, copy, leaving, reply }: QuestionProps) {
  return (
    <div className="sa-screen sa-ask">
      <NightScene leaving={leaving} />
      <div className="sa-say">
        <time>{clock(minuteOf(night))}</time>
        <h3>{copy.question}</h3>
      </div>
      <div className="sa-answers">
        <button type="button" onClick={() => reply('wait')}>
          {copy.wait}
        </button>
        <button type="button" onClick={() => reply('round')}>
          {copy.round}
        </button>
      </div>
    </div>
  );
}

/** The whole night, minute by minute. The bars are the lanes, as light and dark as on the pitch. */
function CloserLook({ night: { answer }, copy, tall }: ScreenProps & { tall?: boolean }) {
  const [minute, setMinute] = useState(STOPPED_AT);
  const s = routeAt(minute);
  const events = eventsOf(copy, answer);
  const current = events.reduce((found, event, i) => (event.at <= minute ? i : found), 0);
  const past = minute >= STOPPED_AT + WAIT;
  const share = (minutes: number) => `${(minutes / NIGHT) * 100}%`;
  const style: CSSProperties & Record<'--at', string> = { '--at': share(minute) };
  return (
    <div className="sa-screen sa-look">
      <h3>{copy.waited}</h3>
      <Pitch
        tall={tall}
        s={s}
        answer={answer}
        hog={minute >= STOPPED_AT && (!past || answer === 'round')}
        round={past && answer === 'round'}
      />
      <ol>
        {events.map((event, i) => (
          <li key={event.at}>
            <button
              type="button"
              aria-pressed={i === current}
              data-stop={event.at === STOPPED_AT || undefined}
              onClick={() => setMinute(event.at)}
            >
              <time>{clock(event.at)}</time>
              {event.text}
            </button>
          </li>
        ))}
      </ol>
      <div className="sa-strip" style={style} data-late={minute > NIGHT * 0.62 || undefined}>
        <p>
          {copy.battery} <b>{batteryAt(s)}%</b>
        </p>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d={`M0 100${DRAIN}V100z`} />
          <path d={`M0 0${DRAIN}`} />
        </svg>
        <div aria-hidden="true">
          {Array.from({ length: LANES }, (_, i) => {
            const from = minutesAt(STEP * i, false);
            // A lane and the turn after it; the last one has none.
            const wide = minutesAt(Math.min(STEP, END - STEP * i), false);
            // The wait splits the lane it happened in.
            const late = (from >= STOPPED_AT ? WAIT : 0) / NIGHT;
            const held = from < STOPPED_AT && from + wide > STOPPED_AT ? WAIT : 0;
            return (
              <i
                key={i}
                data-up={i % 2 === 0 || undefined}
                style={{
                  left: `calc(${share(from)} + ${late * 100}%)`,
                  width: share(wide + held),
                }}
              />
            );
          })}
          <b style={{ left: share(STOPPED_AT), width: share(WAIT) }} />
        </div>
        <input
          type="range"
          min={0}
          max={DAWN}
          value={Math.round(minute)}
          aria-label={copy.time}
          aria-valuetext={`${clock(minute)}, ${events[current]?.text ?? ''}`}
          onChange={(event) => setMinute(event.currentTarget.valueAsNumber)}
        />
        <output>{clock(minute)}</output>
      </div>
    </div>
  );
}

export function StateArchitectureSpecimen({ theme, locale, paused, compact }: SpecimenProps) {
  const copy = COPY[locale];
  const reduced = useReduced();
  const [night, setNight] = useState<Night>({
    moment: 'question',
    s: STOP,
    answer: 'wait',
    answered: false,
  });
  const [leaving, setLeaving] = useState(false);
  const timer = useRef(0);
  const after = useRef<HTMLDivElement>(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const wake = useTicker((dt, jump) => {
    if (night.moment !== 'working' || jump) return false;
    const s = night.s + dt * PACE;
    if (!night.answered && s >= STOP) setNight({ ...night, moment: 'question', s: STOP });
    else if (s >= END) setNight({ ...night, moment: 'resting', s: END });
    else setNight({ ...night, s });
    return true;
  }, paused);
  useEffect(() => {
    if (night.moment === 'working') wake();
  }, [night.moment, wake]);

  const go = (next: Night) => {
    window.clearTimeout(timer.current);
    setLeaving(false);
    // The pressed button is about to go: the keyboard stays on this screen.
    if (after.current?.contains(document.activeElement)) after.current.focus();
    setNight(next);
  };
  const choose = (moment: Moment) => {
    if (moment === 'question' || moment === 'working')
      go({ moment, s: moment === 'question' ? STOP : EARLIER, answer: 'wait', answered: false });
    else go({ ...night, moment, s: END, answered: true });
  };
  const reply = (answer: Answer) => {
    if (leaving) return;
    const next: Night = { moment: 'working', s: STOP, answer, answered: true };
    if (answer === 'round' || reduced) {
      go(next);
      return;
    }
    setLeaving(true);
    timer.current = window.setTimeout(() => go(next), LEAVES);
  };

  return (
    <ThinkPair
      theme={theme}
      locale={locale}
      phoneHeight={780}
      className="sa"
      caption={copy.caption}
      before={
        <Dashboard
          night={night}
          copy={copy}
          start={() => {
            if (night.moment === 'question') reply('wait');
            // At work already: there is nothing to start.
            else if (night.moment !== 'working') choose('working');
          }}
          home={() => choose('resting')}
        />
      }
      after={
        <div className="sa-after" ref={after} tabIndex={-1}>
          {night.moment === 'resting' && (
            <Resting night={night} copy={copy} look={() => choose('details')} />
          )}
          {night.moment === 'working' && <Working night={night} copy={copy} />}
          {night.moment === 'question' && (
            <Question night={night} copy={copy} leaving={leaving} reply={reply} />
          )}
          {night.moment === 'details' && <CloserLook night={night} copy={copy} tall={compact} />}
        </div>
      }
    >
      <Segments
        items={[...copy.moments]}
        value={MOMENTS.indexOf(night.moment)}
        set={(i) => choose(MOMENTS[i] ?? 'question')}
      />
    </ThinkPair>
  );
}
