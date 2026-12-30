import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { clamp, useReduced } from '../shared/canvas-kit';
import { Caption } from '../shared/slots';
import { PIER_STORY } from './type-measure-story';
// oxlint-disable-next-line import/no-unassigned-import -- Vite injects this shared stylesheet.
import '../specimens.css';
// oxlint-disable-next-line import/no-unassigned-import -- Vite injects this stylesheet.
import './type-measure.css';

/** Characters in a line: too few below the first, best at the second, too many above the third. */
const LATIN = [45, 66, 80] as const;
/** A Chinese, Japanese or Korean character says about twice as much. */
const CJK = [22, 34, 42] as const;
const NARROWEST = 0.3;

/** The article lies over the picture like a sheet of paper; its edge is the length of the line. */
export function TypeMeasureRhythmSpecimen({ locale, theme, paused }: SpecimenProps) {
  const story = PIER_STORY[locale];
  const [short, best, long] = ['zh', 'ja', 'ko'].includes(locale) ? CJK : LATIN;
  const reduced = useReduced();
  const stage = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const ruler = useRef<HTMLElement>(null);
  const [room, setRoom] = useState({ stage: 0, margins: 0, letter: 1 });
  const [glide, setGlide] = useState(0);
  const [held, setHeld] = useState<number>();

  useLayoutEffect(() => {
    const box = stage.current;
    const column = text.current;
    const page = column?.parentElement;
    const em = ruler.current;
    const pen = document.createElement('canvas').getContext('2d');
    if (!box || !column || !page || !em || !pen) return undefined;
    const measure = () => {
      const { fontWeight, fontFamily } = getComputedStyle(column);
      pen.font = `${fontWeight} ${em.getBoundingClientRect().width / 10}px ${fontFamily}`;
      const words = story.text.join('');
      setRoom({
        stage: box.clientWidth,
        margins: page.offsetWidth - column.offsetWidth,
        letter: pen.measureText(words).width / words.length,
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    // The size of the type follows the stage a moment later than its width does.
    observer.observe(em);
    void document.fonts.load('500 16px Manrope').then(measure);
    return () => observer.disconnect();
  }, [story]);

  const letters = (edge: number) => (edge * room.stage - room.margins) / room.letter;
  const ideal = clamp((best * room.letter + room.margins) / Math.max(1, room.stage), 0, 0.94);
  // A phone has no room for a line that is too long, so there the page opens too narrow.
  const start = letters(1) > long ? 0.97 : 0.42;
  const edge = held ?? start + (ideal - start) * (reduced ? 1 : glide);
  const count = letters(edge);
  const verdict = count > long ? story.long : count < short ? story.short : story.good;

  const waiting = held === undefined && !reduced && !paused && room.stage > 0;
  useEffect(() => {
    if (!waiting) return undefined;
    let frame = 0;
    let began = 0;
    const tick = (now: number) => {
      began ||= now;
      const t = clamp((now - began - 1500) / 1500);
      setGlide(t * t * (3 - 2 * t));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [waiting]);

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = stage.current?.getBoundingClientRect();
    if (box?.width) setHeld(clamp((event.clientX - box.left) / box.width, NARROWEST));
  }
  function onKeyDown(event: KeyboardEvent) {
    const by = event.shiftKey ? 0.1 : 0.03;
    if (event.key === 'ArrowLeft') setHeld(clamp(edge - by, NARROWEST));
    else if (event.key === 'ArrowRight') setHeld(clamp(edge + by, NARROWEST));
    else if (event.key === 'Home') setHeld(NARROWEST);
    else if (event.key === 'End') setHeld(1);
    else return;
    event.preventDefault();
  }

  return (
    <div className="dv-specimen" data-domain="design" data-theme={theme} lang={locale}>
      <div
        ref={stage}
        className="dv-specimen-stage article"
        style={{ '--split': `${edge * 100}%` } as CSSProperties}
      >
        <Pier />
        <div className="article-page">
          <div ref={text}>
            <h3>{story.title}</h3>
            {story.text.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <i ref={ruler} />
          <strong data-wrong={verdict !== story.good || undefined}>{verdict}</strong>
        </div>
        <div
          className="dv-line"
          role="slider"
          tabIndex={0}
          aria-label={story.edge}
          aria-valuemin={NARROWEST * 100}
          aria-valuemax={100}
          aria-valuenow={Math.round(edge * 100)}
          aria-valuetext={verdict}
          onPointerDown={(event) => {
            if (event.button !== 0 || !event.isPrimary) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            setHeld(edge);
          }}
          onPointerMove={onPointerMove}
          onKeyDown={onKeyDown}
        >
          <span className="knob" />
        </div>
      </div>
      <Caption>{story.caption}</Caption>
    </div>
  );
}

/** The reading room of the story. By day in the light theme, in the evening in the dark one. */
function Pier() {
  return (
    <svg
      className="pier"
      viewBox="-861 0 1861 846"
      preserveAspectRatio="xMaxYMid slice"
      aria-hidden="true"
    >
      <path data-c="sky" d="M-861 0h1861v846H-861z" />
      <circle data-c="sun" cx="820" cy="190" r="58" />
      <path
        data-c="cloud"
        d="M560 150h170c0-22-20-34-40-30-8-26-46-30-58-6-24-6-46 6-46 20-14 0-26 6-26 16zM300 250h130c0-18-16-26-30-24-8-20-38-22-46-2-22-4-54 6-54 26z"
      />
      <path data-c="far" d="M640 520c60-26 110-44 170-40 70 4 130 26 190 40z" />
      <path data-c="sea" d="M-861 520h1861v326H-861z" />
      <path
        data-c="glint"
        d="M770 548h100v6H770zM742 580h128v7H742zM790 616h120v7H790zM736 700h150v8H736zM60 610h120v6H60zM210 742h190v8H210zM560 790h170v9H560zM880 770h100v8H880z"
      />
      <path
        data-c="post"
        d="M30 600h16v190H30zM170 600h16v204h-16zM310 600h16v190h-16zM450 600h16v210h-16zM-110 600h16v204h-16zM-250 600h16v190h-16zM-390 600h16v204h-16zM-530 600h16v190h-16zM-670 600h16v204h-16zM590 600h16v196h-16zM704 600h16v206h-16z"
      />
      <path data-c="deck" d="M-861 580h1613v24H-861z" />
      <path
        data-c="post"
        d="M0 528h430v7H0zM40 528h7v54h-7zM136 528h7v54h-7zM232 528h7v54h-7zM328 528h7v54h-7zM423 528h7v54h-7z"
      />
      <path data-c="wall" d="M452 404h256v176H452z" />
      <path data-c="roof" d="m424 408 66-104h180l66 104z" />
      <path data-c="roof" d="M630 282h26v60h-26z" />
      <path data-c="window" d="M474 452h40v128h-40zM536 482h64v56h-64zM622 482h64v56h-64z" />
      <path
        data-c="roof"
        d="M566 482h4v56h-4zM652 482h4v56h-4zM536 508h64v4h-64zM622 508h64v4h-64z"
      />
      <path data-c="post" d="M548 538v-20c0-12 24-12 24 0v20z" />
      <circle data-c="post" cx="560" cy="504" r="9" />
      <path
        data-c="gull"
        d="M850 330c12-14 24-14 32 0 8-14 20-14 32 0M760 270c9-10 18-10 24 0 6-10 15-10 24 0M930 400c8-9 15-9 20 0 5-9 12-9 20 0"
      />
      <path data-c="roof" d="M838 676h116c-6 24-20 34-38 34h-46c-16 0-28-12-32-34z" />
      <path data-c="wall" d="M892 668V556l52 112zM884 668v-90l-34 90z" />
    </svg>
  );
}
