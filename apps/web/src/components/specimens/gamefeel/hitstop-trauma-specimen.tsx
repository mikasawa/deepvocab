import { useRef, useState } from 'react';
import { EN_PACK, getCachedLocalePack } from '@deepvocab/core/i18n/loader';
import type { SpecimenProps } from '@/components/specimens/types';
import { clamp, dot, line, useReduced, type Pen } from '../shared/canvas-kit';
import { Segments, Slider } from '../shared/controls';
import { Caption, Tuning } from '../shared/slots';
import { mix } from '../shared/time-kit';
import { TimeStage, type StageCopy, type TimeFrame } from '../shared/time-stage';

interface Copy {
  press: string;
  freeze: string;
  frames: (n: number) => string;
  say: string;
}

const COPY: StageCopy<Copy> = {
  en: {
    press: 'Press the picture to throw a punch.',
    freeze: 'Length of the freeze',
    frames: (n) => (n === 1 ? '1 frame' : `${n} frames`),
    say: 'A boxer punches a wooden dummy on a spring. Press to punch.',
  },
  ru: {
    press: 'Нажми на картинку, чтобы ударить.',
    freeze: 'Длина замирания',
    frames: (n) => `${n} ${n === 1 ? 'кадр' : n > 1 && n < 5 ? 'кадра' : 'кадров'}`,
    say: 'Боксёр бьёт деревянный манекен на пружине. Нажми, чтобы ударить.',
  },
  zh: {
    press: '点一下画面就出拳。',
    freeze: '停顿多久',
    frames: (n) => `${n} 帧`,
    say: '拳手击打装在弹簧上的木人。点一下就出拳。',
  },
  ja: {
    press: '絵を押すとパンチします。',
    freeze: '止まる長さ',
    frames: (n) => `${n}コマ`,
    say: 'ボクサーがばねの付いた木人を殴る。押すとパンチ。',
  },
  es: {
    press: 'Pulsa el dibujo para dar un puñetazo.',
    freeze: 'Duración de la pausa',
    frames: (n) => (n === 1 ? '1 fotograma' : `${n} fotogramas`),
    say: 'Un boxeador golpea un muñeco de madera con muelle. Pulsa para golpear.',
  },
  ko: {
    press: '그림을 누르면 주먹을 날려요.',
    freeze: '멈추는 길이',
    frames: (n) => `${n}프레임`,
    say: '권투 선수가 스프링 달린 나무 인형을 친다. 누르면 주먹을 날린다.',
  },
  fr: {
    press: 'Appuie sur l’image pour frapper.',
    freeze: 'Durée de l’arrêt',
    frames: (n) => (n < 2 ? `${n} image` : `${n} images`),
    say: 'Un boxeur frappe un mannequin de bois monté sur ressort. Appuie pour frapper.',
  },
  de: {
    press: 'Drück auf das Bild, um zuzuschlagen.',
    freeze: 'Länge des Stillstands',
    frames: (n) => (n === 1 ? '1 Bild' : `${n} Bilder`),
    say: 'Ein Boxer schlägt auf eine Holzpuppe mit Feder. Drück, um zuzuschlagen.',
  },
};

/** The frame in which the glove arrives, and the one where the boxer stands ready again. */
const CONTACT = 30;
const READY = 118;
const KICK = 0.85;

function noise(t: number, seed: number) {
  const n = Math.floor(t);
  const u = t - n;
  const sample = (i: number) => {
    const value = Math.sin(i * 67.23 + seed * 37.31) * 43758.5453;
    return (value - Math.floor(value)) * 2 - 1;
  };
  return sample(n) + (sample(n + 1) - sample(n)) * u * u * (3 - 2 * u);
}

const punch = () => ({
  /** Where the boxer and the dummy are in their own time, which the hit can stop. */
  frame: 0,
  freeze: 0,
  /** Frames since the hit in everyone else's time: sparks and shake never stop. */
  since: -1,
  trauma: 0,
  angle: 0,
  velocity: 0,
});
type Punch = ReturnType<typeof punch>;

/** One frame at 60 per second. The blow is the same either way; only the stop differs. */
function advance(s: Punch, stop: number) {
  if (s.since >= 0) s.since++;
  s.trauma = Math.max(0, s.trauma - 1.6 / 60);
  if (s.freeze > 0) {
    s.freeze--;
    return;
  }
  if (++s.frame === CONTACT) {
    s.freeze = stop;
    s.since = 0;
    s.trauma = KICK;
    s.velocity = KICK * 7;
    return;
  }
  // Torsion spring around the fixed base of the wooden post.
  s.velocity += (-200 * s.angle - 9 * s.velocity) / 60;
  s.angle += s.velocity / 60;
}

/** A few frames after the hit: without the stop it is already over. */
function justHit(stop: number): Punch {
  const s = punch();
  while (s.since < 6) advance(s, stop);
  return s;
}

const ink = '#201d2c',
  skin = '#d78152',
  red = '#f54232';
function box(
  c: Pen,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  color: string,
  stroke = 0,
) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = color;
  c.fill();
  if (stroke) {
    c.lineWidth = stroke;
    c.strokeStyle = ink;
    c.stroke();
  }
}
function limb(c: Pen, x: number, y: number, u: number, v: number, width: number, color: string) {
  line(c, ink, x, y, u, v, width + 5);
  line(c, color, x, y, u, v, width);
}

function dummy(c: Pen, angle: number, tremble: number) {
  c.save();
  c.translate(349 + tremble, 218);
  c.rotate(angle);
  box(c, -10, -180, 20, 155, 4, '#a85e38', 3);
  box(c, -29, -170, 58, 116, 12, '#dc9554', 4);
  box(c, -23, -167, 10, 109, 4, '#f9be71');
  box(c, 15, -167, 10, 109, 4, '#af603c');
  for (const x of [-7, 6, 11]) line(c, '#b67040', x, -165, x - 2, -60, 1.3);
  for (const y of [-160, -65]) {
    box(c, -31, y - 5, 62, 11, 3, ink);
    for (const x of [-21, 21]) dot(c, '#d0c0a3', x, y, 2);
  }
  for (const [i, tone] of [ink, red, '#fff6db', red, '#fff6db'].entries())
    dot(c, tone, -1, -118, [26, 23, 16, 11, 4][i] ?? 0);
  for (let i = 0; i < 5; i++) {
    const y = -37 + i * 7;
    limb(c, -12, y, 12, y + 4, 4, '#99a6b0');
  }
  c.restore();
  box(c, 310, 213, 78, 11, 4, ink);
  box(c, 321, 208, 56, 7, 3, '#596174', 2);
}

function glove(c: Pen, x: number, y: number, angle: number) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  box(c, -30, -12, 18, 24, 4, '#fff5d8', 3);
  line(c, '#a7a5a1', -24, -10, -24, 10, 2);
  box(c, -18, -17, 34, 32, 12, red, 3);
  box(c, -16, 3, 21, 13, 6, '#bb2429', 2);
  line(c, '#ffb486', -8, -10, 5, -10, 3);
  c.restore();
}

function boxer(c: Pen, frame: number) {
  const after = frame - CONTACT;
  const wind = Math.sin(Math.PI * clamp((frame - 4) / 21));
  const lunge = after <= 0 ? clamp((frame - 20) / 10) ** 2 : 1 - clamp((after - 3) / 26) ** 1.4;
  const hip = 140 + 34 * lunge - 12 * wind;
  const shoulder = hip + 12 + 39 * lunge;
  const y = 98 + 7 * wind + Math.sin(clamp(frame / 20) * Math.PI * 2) * 2;
  const front = 198 + 37 * lunge;
  // Rear foot stays planted. Front foot steps in, plants, then retracts.
  for (const lead of [false, true]) {
    const foot = lead ? front : 65;
    const knee = lead ? hip + 53 : hip - 45;
    const heel = lead ? 212 - 14 * Math.sin(Math.PI * lunge) : 212;
    limb(c, hip, 153, knee, 177, 23, lead ? '#335f78' : '#254158');
    limb(c, knee, 177, foot, heel, 15, lead ? skin : '#a2583e');
    limb(c, knee, 177, foot * 0.68 + knee * 0.32, heel * 0.68 + 177 * 0.32, 16, ink);
    box(c, foot - 10, heel - 5, 34, 15, 6, ink, 2);
    box(c, foot - 11, heel + 6, 37, 5, 2, '#fff4d3', 2);
    line(c, red, foot - 4, heel - 1, foot + 5, heel, 3);
  }
  limb(c, hip, 145, shoulder, y, 40, '#20647b');
  limb(c, hip - 7, 146, hip + 18, 146, 7, '#f9e3bb');
  line(c, '#4996a6', hip - 12, 132, shoulder - 10, y - 10, 5);
  const head = shoulder + 7;
  limb(c, shoulder, y, head - 3, y - 17, 15, skin);
  c.save();
  c.translate(head, y - 31);
  c.rotate(0.1 + lunge * 0.19);
  box(c, -17, -17, 34, 41, 12, skin, 3);
  box(c, -22, -21, 38, 19, 8, ink);
  for (const x of [-17, -7, 4]) dot(c, ink, x, -18, 8);
  line(c, ink, -15, -9, -16, 5, 8);
  dot(c, skin, -12, 5, 5);
  line(c, ink, 6, 1, 15, 3, 3.8);
  dot(c, ink, 12, 6, 2);
  line(c, ink, 8, 16, 15, 15, 2);
  line(c, red, -19, -6, 16, -6, 6);
  line(c, red, -17, -6, -37 - 10 * lunge, -14 + 6 * wind, 5);
  line(c, red, -17, -6, -39, 1 + 6 * lunge, 4);
  c.restore();
  const wrist = shoulder + 35 + 44 * lunge;
  const handY = y - 10 + 12 * lunge;
  const elbow = shoulder + 6 + 34 * lunge;
  limb(c, shoulder, y, elbow, y + 32 * (1 - lunge), 17, skin);
  limb(c, elbow, y + 32 * (1 - lunge), wrist - 15, handY, 14, skin);
  glove(c, wrist, handY, -1.12 * (1 - lunge));
  limb(c, shoulder - 11, y + 9, shoulder - 26, y + 36, 16, '#bd603f');
  limb(c, shoulder - 26, y + 36, shoulder + 4, y + 29, 14, skin);
  glove(c, shoulder + 14, y + 16, -0.83);
}

/** The gym: a wall, three ropes between two posts, the floor of the ring. */
function gym(f: TimeFrame, left: number, right: number, top: number) {
  const { c, p } = f;
  const tone = (t: number) => mix(p.bgCanvas, p.inkPrimary, t);
  c.fillStyle = tone(0.09);
  c.fillRect(left, top, right - left, 300);
  c.fillStyle = tone(0.2);
  c.fillRect(left, 206, right - left, 300);
  for (const y of [76, 122, 168]) line(c, tone(0.28), left, y, right, y, 4);
  for (const x of [16, 428]) {
    c.fillStyle = tone(0.34);
    c.fillRect(x - 6, 50, 12, 158);
    for (const y of [76, 122, 168]) {
      c.fillStyle = tone(0.5);
      c.fillRect(x - 9, y - 9, 18, 18);
    }
  }
  c.fillStyle = tone(0.28);
  for (const [x, r] of [
    [155, 123],
    [349, 62],
  ] as const) {
    c.beginPath();
    c.ellipse(x, 226, r, 6, 0, 0, Math.PI * 2);
    c.fill();
  }
}

function sparks(c: Pen, since: number) {
  const t = since / 17;
  if (t < 0 || t >= 1) return;
  c.save();
  c.translate(320, 100);
  c.globalAlpha = 1 - t * t;
  if (t < 0.5) {
    c.beginPath();
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12;
      const r = (i % 2 ? 11 : 32 + 16 * Math.cos(i * 1.3)) * (1 - t);
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    c.closePath();
    c.fillStyle = 'white';
    c.strokeStyle = '#ffae1b';
    c.lineWidth = 3;
    c.stroke();
    c.fill();
  }
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4;
    const r = 22 + (i % 4) * 6 + t * 86;
    const x = r * (Math.cos(a) + t * 0.52);
    const y = r * Math.sin(a) + 14 * t * t;
    const long = (1 - t) * 17;
    const color = i % 2 ? '#ff8b21' : '#ffce3c';
    line(c, color, x, y, x + Math.cos(a) * long, y + Math.sin(a) * long, 3.5);
  }
  c.restore();
}

function paint(f: TimeFrame, s: Punch) {
  const { c, w, h, moving } = f;
  const scale = Math.min(w / 372, h / 212);
  const shake = moving ? 16 * s.trauma ** 2 : 0;
  c.save();
  c.scale(scale, scale);
  // The dummy stands to the right of the middle, so the pair as a whole is centred.
  c.translate(
    w / scale / 2 - 226 + shake * noise(s.since * 0.7, 1),
    h / scale - 243 + (h / scale - 212) * -0.35 + shake * noise(s.since * 0.73, 2),
  );
  c.lineCap = 'butt';
  gym(f, -400, 900, -400);
  c.lineCap = 'round';
  // While both are held, the wood trembles under the glove.
  dummy(c, s.angle, s.freeze && moving ? (s.freeze % 2 ? 1.6 : -1.6) : 0);
  boxer(c, s.frame);
  sparks(c, s.since);
  c.restore();
}

export function HitstopTraumaSpecimen(props: SpecimenProps) {
  const copy = COPY[props.locale];
  const chrome = (getCachedLocalePack(props.locale) ?? EN_PACK).ui.scene;
  const reduced = useReduced();
  /** 0 without the stop, 1 with it. */
  const [mode, setMode] = useState(reduced ? 1 : 0);
  const [stop, setStop] = useState(8);
  const run = useRef({ ...punch(), carry: 0 });
  /** Until someone takes over, the two versions follow each other by themselves. */
  const alone = useRef(true);

  function strike() {
    alone.current = false;
    // Most of the wind-up is skipped: a press has to answer at once.
    Object.assign(run.current, punch(), { frame: 17 });
  }

  function draw(f: TimeFrame) {
    const s = run.current;
    const freeze = mode ? stop : 0;
    if (!f.moving) {
      paint(f, justHit(freeze));
      return;
    }
    s.carry += f.dt * 60;
    while (s.carry >= 1) {
      s.carry--;
      if (s.frame < READY) advance(s, freeze);
      else if (alone.current) {
        Object.assign(s, punch());
        setMode(1 - mode);
      }
    }
    paint(f, s);
  }

  return (
    <TimeStage
      {...props}
      domain="gamefeel"
      phoneHeight={236}
      description={copy.say}
      draw={draw}
      press={reduced ? undefined : strike}
      overlay={
        <>
          {!reduced && <Caption>{copy.press}</Caption>}
          <Tuning>
            <Slider
              title={copy.freeze}
              min={1}
              max={14}
              value={stop}
              display={copy.frames(stop)}
              set={setStop}
            />
          </Tuning>
        </>
      }
    >
      <Segments
        items={[chrome.before, chrome.after]}
        value={mode}
        set={(next) => {
          setMode(next);
          strike();
        }}
      />
    </TimeStage>
  );
}
