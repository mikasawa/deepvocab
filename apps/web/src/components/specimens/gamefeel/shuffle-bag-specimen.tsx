import { useMemo, useRef, useState } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { clamp, type Pen } from '../shared/canvas-kit';
import { Caption } from '../shared/slots';
import { lerp, mix, smooth, stream } from '../shared/time-kit';
import { TimeStage, type StageCopy, type TimeFrame } from '../shared/time-stage';
import { deal, waits } from './shuffle-bag';

interface Copy {
  chance: string;
  cast: string;
  hint: string;
  say: string;
}

const COPY: StageCopy<Copy> = {
  en: {
    chance: 'Pure chance',
    cast: 'Cast again',
    hint: 'Keep casting until the left boat gets a fish.',
    say: 'Two people fishing from two boats. The left boat is sinking under a mountain of old boots, cans and tyres, without one fish. The right boat catches a fish every few casts.',
  },
  ru: {
    chance: 'Чистая случайность',
    cast: 'Забросить ещё раз',
    hint: 'Закидывай удочку, пока слева не клюнет рыба.',
    say: 'Двое рыбачат с двух лодок. Левая тонет под горой старых ботинок, банок и покрышек, и ни одной рыбы. В правой рыба попадается каждые несколько забросов.',
  },
  zh: {
    chance: '纯随机',
    cast: '再抛一竿',
    hint: '一直抛竿，直到左边的船钓到鱼。',
    say: '两个人在两条船上钓鱼。左边的船快被旧靴子、罐头和轮胎压沉了，一条鱼也没有。右边的船每抛几竿就能钓到一条鱼。',
  },
  ja: {
    chance: 'ただのランダム',
    cast: 'もう一度投げる',
    hint: '左の舟に魚がかかるまで投げてみよう。',
    say: '二そうの舟で釣りをする二人。左の舟は古い長靴や空き缶やタイヤの山で沈みかけ、魚は一匹もいない。右の舟は数回投げるごとに魚が釣れる。',
  },
  es: {
    chance: 'Puro azar',
    cast: 'Lanzar otra vez',
    hint: 'Sigue lanzando hasta que pique en la barca izquierda.',
    say: 'Dos personas pescan desde dos barcas. La izquierda se hunde bajo una montaña de botas, latas y neumáticos, sin un solo pez. En la derecha pica un pez cada pocos lances.',
  },
  ko: {
    chance: '순수한 무작위',
    cast: '다시 던지기',
    hint: '왼쪽 배가 물고기를 낚을 때까지 던져 보세요.',
    say: '두 사람이 배 두 척에서 낚시를 한다. 왼쪽 배는 낡은 장화와 깡통, 타이어 더미에 가라앉는 중이고 물고기는 한 마리도 없다. 오른쪽 배는 몇 번 던질 때마다 물고기가 잡힌다.',
  },
  fr: {
    chance: 'Pur hasard',
    cast: 'Relancer la ligne',
    hint: 'Relance jusqu’à ce que la barque de gauche ait un poisson.',
    say: 'Deux personnes pêchent, chacune dans sa barque. Celle de gauche coule sous une montagne de bottes, de boîtes et de pneus, sans un seul poisson. À droite, un poisson mord tous les quelques lancers.',
  },
  de: {
    chance: 'Reiner Zufall',
    cast: 'Noch mal auswerfen',
    hint: 'Wirf weiter aus, bis links ein Fisch anbeißt.',
    say: 'Zwei Leute angeln aus zwei Booten. Das linke sinkt unter einem Berg aus alten Stiefeln, Dosen und Reifen, ganz ohne Fisch. Rechts beißt alle paar Würfe ein Fisch an.',
  },
};

const LENGTH = 7 * 600;
// Of all the streams of pure chance this is one that starts with a bad one: 32 casts, no fish.
const CATCHES = [deal(0, LENGTH, 332), deal(1, LENGTH, 14)] as const;
const WAITS = [waits(CATCHES[0]), waits(CATCHES[1])] as const;
/** Casts already made when the curtain goes up, and after the ones it shows by itself. */
const FIRST = 18;
const SHOWN = 28;
/** Seconds one cast takes. */
const CAST = 0.72;

// ─── The heap ───────────────────────────────────────────────────────────────

/** Radius of each kind of junk, in boat lengths. */
const SIZES = [0, 0.052, 0.048, 0.062, 0.052, 0.058, 0.053] as const;
/** The part of the boat with room for a heap. */
const HOLD = { from: -0.43, to: 0.115 } as const;

interface Piece {
  kind: number;
  x: number;
  y: number;
  r: number;
  turn: number;
}

/** Drops each piece where it can roll lowest. The heap is as high as the streak is long. */
function heap(catches: Uint8Array, cast: number, wait: number): Piece[] {
  const random = stream(cast - wait + 3);
  const out: Piece[] = [];
  for (let i = cast - wait; i < cast; i++) {
    const kind = catches[i] ?? 1;
    const r = SIZES[kind] ?? 0.05;
    let best = { x: 0, y: 0, score: Infinity };
    for (let k = 0; k <= 40; k++) {
      const x = lerp(HOLD.from + r, HOLD.to - r, k / 40) + (random() - 0.5) * 0.012;
      let up = r;
      for (const q of out) {
        const reach = (r + q.r) * 0.86;
        const dx = x - q.x;
        if (Math.abs(dx) < reach) up = Math.max(up, q.y + Math.sqrt(reach * reach - dx * dx));
      }
      // The middle fills first, so it grows into a mountain.
      const score = up + Math.abs(x - (HOLD.from + HOLD.to) / 2) * 0.75;
      if (score < best.score) best = { x, y: up, score };
    }
    out.push({ kind, r, turn: (random() - 0.5) * 1.6, x: best.x, y: best.y });
  }
  return out;
}

// ─── The boats ──────────────────────────────────────────────────────────────

interface Look {
  ink: string;
  hull: string;
  trim: string;
  water: string;
  junk: readonly string[];
  paper: string;
  fish: string;
}

interface Moment {
  /** Casts finished. */
  cast: number;
  /** 0–1 through the next one. */
  t: number;
  time: number;
}

/** One boat, one unit long, its waterline at 0,0 and up being negative. */
function boat(c: Pen, side: 0 | 1, { cast, t, time }: Moment, look: Look) {
  const catches = CATCHES[side];
  const wait = WAITS[side][cast - 1] ?? 0;
  const coming = catches[cast] ?? 1;
  const pieces = heap(catches, cast, wait);
  const caught = cast > 0 && wait === 0;
  const pull = smooth(t / 0.3);
  const flight = clamp((t - 0.24) / 0.66);
  const lost = coming === 0 ? clamp((t - 0.55) / 0.45) : 0;

  // Archimedes, roughly: every piece aboard pushes the boat down by the same amount.
  const load = wait * (1 - lost) + (coming ? smooth((t - 0.8) / 0.2) : 0);
  const sink = Math.min(0.118, 0.018 + load * 0.0031);
  const bob = Math.sin(time * 1.3 + side * 2) * 0.004;
  c.save();
  c.translate(0, sink + bob);
  c.rotate(Math.sin(time * 0.9 + side) * 0.008 + (pull - flight) * 0.012);

  // Reflection and far side of the hull come first, then what is aboard, then the near side.
  c.fillStyle = mix(look.hull, look.water, 0.45);
  c.beginPath();
  c.moveTo(-0.47, -0.135);
  c.quadraticCurveTo(0, -0.085, 0.49, -0.15);
  c.lineTo(0.42, 0);
  c.lineTo(-0.42, 0);
  c.fill();

  const floor = -0.055;
  for (const [i, piece] of pieces.entries()) {
    // When a fish comes at last, everything else goes overboard.
    const leave = clamp(lost * 1.7 - (1 - i / pieces.length) * 0.7);
    const away = leave * (0.45 + 0.4 * ((i * 0.618) % 1));
    const up = Math.sin(leave * Math.PI) * 0.22 - leave * leave * (piece.y + 0.1);
    if (leave < 1)
      junk(
        c,
        piece.kind,
        piece.x - away,
        floor - piece.y - up,
        piece.r,
        piece.turn - leave * 5,
        look,
      );
  }

  const sad = clamp((wait - 6) / 16) * (1 - lost);
  const hand = angler(
    c,
    side,
    { sad, pull: pull * (1 - flight), raise: caught ? 1 - pull : 0 },
    look,
  );

  // The rod bends to whatever is on the hook.
  const tip = [0.66 - pull * (1 - flight) * 0.1, -0.5 - pull * (1 - flight) * 0.09] as const;
  c.strokeStyle = look.ink;
  c.lineCap = 'round';
  c.lineWidth = 0.011;
  c.beginPath();
  // A raised hand has left the rod to the other one.
  if (caught) c.moveTo(lerp(0.3, hand[0] - 0.06, pull), lerp(-0.17, hand[1] + 0.045, pull));
  else c.moveTo(hand[0] - 0.06, hand[1] + 0.045);
  c.quadraticCurveTo(0.48, -0.46 - pull * 0.05, tip[0], tip[1]);
  c.stroke();
  const dip = -sink - bob;
  const start = [tip[0] + 0.02, dip + 0.02] as const;
  const home = coming
    ? (heap(catches, cast + 1, wait + 1).at(-1) ?? { x: 0, y: 0, r: 0.05, turn: 0 })
    : undefined;
  const end = home ? ([home.x, floor - home.y] as const) : ([hand[0] + 0.02, -0.545] as const);
  const [x, y] = [
    lerp(start[0], end[0], flight),
    lerp(start[1] - pull * 0.05, end[1], flight) - Math.sin(flight * Math.PI) * 0.34,
  ];
  c.lineWidth = 0.0035;
  c.beginPath();
  c.moveTo(tip[0], tip[1]);
  if (t > 0.1 && flight < 0.5) c.lineTo(x, y);
  else c.quadraticCurveTo(tip[0] + 0.01, lerp(tip[1], dip, 0.5), start[0], dip);
  c.stroke();
  if (t > 0.1) {
    if (coming)
      junk(c, coming, x, y, SIZES[coming] ?? 0.05, (home?.turn ?? 0) + (1 - flight) * 4, look);
    else fish(c, x, y, 0.105, lerp(-1.4, 0, flight), look);
  } else if (caught) fish(c, hand[0] + 0.02, -0.545, 0.105, 0, look);

  // The near side of the hull, planked.
  const hull = () => {
    c.beginPath();
    c.moveTo(-0.5, -0.128);
    c.quadraticCurveTo(0, -0.062, 0.53, -0.158);
    c.quadraticCurveTo(0.47, 0.02, 0.36, 0.075);
    c.lineTo(-0.38, 0.075);
    c.quadraticCurveTo(-0.47, 0.02, -0.5, -0.128);
  };
  c.fillStyle = look.hull;
  hull();
  c.fill();
  c.save();
  hull();
  c.clip();
  c.strokeStyle = look.trim;
  for (const [y0, y1, y2, width] of [
    [-0.128, -0.062, -0.158, 0.034],
    [-0.075, -0.012, -0.09, 0.005],
    [-0.028, 0.03, -0.035, 0.005],
  ] as const) {
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(-0.52, y0);
    c.quadraticCurveTo(0, y1, 0.55, y2);
    c.stroke();
  }
  c.restore();
  c.restore();

  // Water closes over the hull at the waterline and runs in rings from it.
  const splash = coming ? 0 : clamp((lost - 0.2) / 0.8);
  c.fillStyle = look.water;
  c.fillRect(-0.52, 0, 1.08, 0.24);
  c.strokeStyle = mix(look.water, look.ink, 0.42);
  c.lineCap = 'round';
  c.lineWidth = 0.006;
  c.beginPath();
  for (const [from, to, at] of [
    [-0.53, 0.55, 0],
    [-0.4, -0.12, 0.03],
    [0.02, 0.36, 0.034],
    [-0.2, 0.12, 0.062],
  ] as const) {
    const drift = Math.sin(time * 0.8 + at * 90) * 0.012;
    c.moveTo(from + drift, at);
    c.lineTo(to + drift, at);
  }
  c.stroke();
  // Rings where the line goes in, and drops when something comes out.
  const ring = (at: number, age: number, wide: number) => {
    if (age <= 0 || age >= 1) return;
    c.globalAlpha = 1 - age;
    c.beginPath();
    c.ellipse(at, 0.012, wide * age, wide * age * 0.22, 0, 0, Math.PI * 2);
    c.stroke();
    for (let i = 0; i < 6; i++) {
      const u = (i - 2.5) / 2.5;
      const [dx, dy] = [u * wide * age, -Math.sin(age * Math.PI) * (0.13 - Math.abs(u) * 0.06)];
      c.beginPath();
      c.arc(at + dx, dy, 0.0045, 0, Math.PI * 2);
      c.stroke();
    }
    c.globalAlpha = 1;
  };
  ring(0.68, clamp((t - 0.12) / 0.6), 0.1);
  ring(-0.62, splash, 0.2);
  ring(-0.44, clamp(splash * 1.3), 0.16);
}

/** Somebody on the thwart, seen from the side. Returns where the front hand is. */
function angler(
  c: Pen,
  side: 0 | 1,
  mood: { sad: number; pull: number; raise: number },
  look: Look,
): readonly [number, number] {
  const { sad, pull, raise } = mood;
  c.save();
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const lean = lerp(-0.012, 0.03, sad) - pull * 0.05 - raise * 0.015;
  const hip = [0.2, -0.13] as const;
  const neck = [0.205 + lean, -0.325 + sad * 0.018] as const;
  const stroke = (
    color: string,
    width: number,
    ...points: readonly (readonly [number, number])[]
  ) => {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
    c.stroke();
  };
  // Legs, coat, head.
  stroke(look.trim, 0.052, hip, [0.31, -0.155], [0.325, -0.05]);
  const hand = [
    lerp(0.335, 0.27, Math.max(pull, raise)),
    lerp(lerp(-0.215, -0.185, sad), lerp(-0.3, -0.47, raise), Math.max(pull, raise)),
  ] as const;
  c.fillStyle = look.ink;
  c.beginPath();
  c.moveTo(neck[0] - 0.035, neck[1] + 0.005);
  c.bezierCurveTo(neck[0] - 0.105, neck[1] + 0.05, 0.12, -0.16, 0.13, -0.1);
  c.lineTo(0.27, -0.1);
  c.bezierCurveTo(0.275, -0.19, neck[0] + 0.085, neck[1] + 0.06, neck[0] + 0.035, neck[1] + 0.005);
  c.fill();
  c.translate(neck[0] + 0.008, neck[1]);
  c.rotate(sad * 0.42 - raise * 0.22);
  c.beginPath();
  c.arc(0.004, -0.05, 0.052, 0, Math.PI * 2);
  c.moveTo(0.05, -0.055);
  c.lineTo(0.073, -0.034);
  c.lineTo(0.048, -0.026);
  c.fill();
  // A sou’wester or a knitted hat.
  c.fillStyle = look.trim;
  c.beginPath();
  if (side) {
    c.arc(0.002, -0.066, 0.055, Math.PI, 0);
    c.roundRect(-0.056, -0.076, 0.116, 0.024, 0.012);
    c.moveTo(0.02, -0.128);
    c.arc(0.002, -0.128, 0.018, 0, Math.PI * 2);
  } else {
    c.moveTo(-0.042, -0.07);
    c.bezierCurveTo(-0.04, -0.13, 0.044, -0.135, 0.05, -0.075);
    c.lineTo(0.094, -0.062);
    c.quadraticCurveTo(0.02, -0.05, -0.08, -0.034);
    c.closePath();
  }
  c.fill();
  c.restore();
  c.lineCap = 'round';
  c.lineJoin = 'round';
  // The arm goes over the coat, so it needs an edge.
  const elbow = [
    lerp((neck[0] + hand[0]) / 2 + 0.005, neck[0] + 0.075, raise),
    lerp(-0.2, -0.36, raise),
  ] as const;
  const shoulder = [neck[0] + 0.005, neck[1] + 0.055] as const;
  for (const [color, width] of [
    [look.paper, 0.056],
    [look.ink, 0.04],
  ] as const) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(...shoulder);
    c.lineTo(...elbow);
    c.lineTo(...hand);
    c.stroke();
  }
  return hand;
}

function fish(c: Pen, x: number, y: number, r: number, turn: number, look: Look) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.scale(r, r);
  c.fillStyle = look.fish;
  c.beginPath();
  c.moveTo(1, 0.02);
  c.bezierCurveTo(0.72, -0.6, -0.2, -0.62, -0.68, -0.08);
  c.lineTo(-1.15, -0.5);
  c.quadraticCurveTo(-0.98, 0, -1.15, 0.5);
  c.lineTo(-0.68, 0.1);
  c.bezierCurveTo(-0.2, 0.6, 0.72, 0.58, 1, 0.02);
  c.moveTo(0.1, -0.42);
  c.quadraticCurveTo(-0.15, -0.82, -0.42, -0.72);
  c.lineTo(-0.3, -0.3);
  c.fill();
  c.fillStyle = look.paper;
  c.beginPath();
  c.arc(0.62, -0.1, 0.08, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = look.paper;
  c.lineWidth = 0.06;
  c.lineCap = 'round';
  c.beginPath();
  c.arc(0.02, 0, 0.42, -0.75, 0.75);
  c.stroke();
  c.restore();
}

/** Old teapots, cans, tyres, bottles, boots and buckets, each about one unit in radius. */
const JUNK: readonly { body: string; marks: string }[] = [
  { body: '', marks: '' },
  {
    body: 'M-.72 .1C-.72-.42-.4-.6 0-.6S.72-.42.72 .1S.45 .84 0 .84S-.72 .62-.72 .1ZM.6 .2L1.12 -.42L1.22 -.26L.7 .52ZM-.6 -.28C-1.2-.42-1.2 .56-.56 .46L-.6 .28C-.92 .3-.92-.2-.62-.1ZM-.12 -.62A.13 .13 0 1 1 .12 -.62Z',
    marks: 'M-.52 -.38H.52L.6 -.26H-.6Z',
  },
  {
    body: 'M-.62 -.72H.62V.78Q.62 .95.42 .95H-.42Q-.62 .95-.62 .78ZM-.62 -.76L.42 -1.18L.5 -1L-.5 -.68Z',
    marks: 'M-.62 -.3H.62V-.2H-.62ZM-.62 .06H.62V.16H-.62ZM-.62 .42H.62V.52H-.62Z',
  },
  {
    body: 'M-1 0A1 1 0 1 0 1 0A1 1 0 1 0-1 0ZM.46 0A.46 .46 0 1 1-.46 0A.46 .46 0 1 1 .46 0Z',
    marks:
      'M-.72 0A.72 .72 0 1 0 .72 0A.72 .72 0 1 0-.72 0ZM.62 0A.62 .62 0 1 1-.62 0A.62 .62 0 1 1 .62 0Z',
  },
  {
    body: 'M-.2 -1.12H.2V-.62C.2-.4.52-.36.52-.02V.86Q.52 1 .38 1H-.38Q-.52 1-.52 .86V-.02C-.52-.36-.2-.4-.2-.62Z',
    marks: 'M-.52 .12H.52V.62H-.52ZM-.2 -.98H.2V-.86H-.2Z',
  },
  {
    body: 'M-.62 -1H.12V-.12C.32.1.98.12 1 .58V.92H-.62Z',
    marks: 'M-.62 .7H1V.92H-.62ZM-.62 -.78H.12V-.62H-.62Z',
  },
  {
    body: 'M-.78 -.62H.78L.56 .95H-.56ZM-.8 -.6C-.7-1.3.7-1.3.8-.6L.68 -.58C.6-1.12-.6-1.12-.68-.58Z',
    marks: 'M-.78 -.62H.78L.75 -.44H-.75ZM-.64 .4H.64L.62 .52H-.62Z',
  },
];
let paths: { body: Path2D; marks: Path2D }[] | undefined;

function junk(c: Pen, kind: number, x: number, y: number, r: number, turn: number, look: Look) {
  paths ??= JUNK.map(({ body, marks }) => ({ body: new Path2D(body), marks: new Path2D(marks) }));
  const shape = paths[kind];
  if (!shape) return;
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.scale(r, r);
  c.strokeStyle = look.paper;
  c.lineWidth = 0.16;
  c.lineJoin = 'round';
  c.stroke(shape.body);
  c.fillStyle = look.junk[kind] ?? look.ink;
  c.fill(shape.body, 'evenodd');
  c.fillStyle = look.paper;
  c.globalAlpha = 0.34;
  c.fill(shape.marks, 'evenodd');
  c.restore();
}

// ─── The lake ───────────────────────────────────────────────────────────────

function lake({ c, w, h, dark }: TimeFrame, horizon: number, moon: number, water: string) {
  c.fillStyle = dark ? '#171a20' : '#e6ebec';
  c.fillRect(0, 0, w, h);
  c.fillStyle = dark ? '#d9d8d0' : '#ffffff';
  c.beginPath();
  c.arc(moon, horizon * 0.36, Math.min(h * 0.085, horizon * 0.2), 0, Math.PI * 2);
  c.fill();
  /** `tall` is a share of the sky. */
  const hill = (tone: string, tall: number, seed: number) => {
    const random = stream(seed);
    c.fillStyle = tone;
    c.beginPath();
    c.moveTo(-10, horizon);
    const count = 5;
    for (let i = 0; i < count; i++) {
      const [a, b] = [(i / count) * (w + 20) - 10, ((i + 1) / count) * (w + 20) - 10];
      const top = horizon * (1 - tall * (0.45 + random() * 0.8));
      c.bezierCurveTo(lerp(a, b, 0.3), top, lerp(a, b, 0.6), top, b, horizon * (1 - tall * 0.25));
    }
    c.lineTo(w + 10, horizon);
    c.fill();
  };
  hill(dark ? '#20242b' : '#d3dbdd', 0.36, 12);
  hill(dark ? '#2a2f37' : '#c0cacd', 0.18, 4);
  c.fillStyle = water;
  c.fillRect(0, horizon, w, h - horizon);
  // Light from the disc on the water.
  c.fillStyle = dark ? '#d9d8d0' : '#ffffff';
  const random = stream(9);
  for (let i = 0; i < 9; i++) {
    const wide = h * (0.03 + random() * 0.12);
    c.globalAlpha = (dark ? 0.3 : 0.75) * (1 - i / 10);
    c.beginPath();
    c.roundRect(
      moon - wide + (random() - 0.5) * h * 0.05,
      horizon + h * (0.012 + i * 0.021),
      wide * 2,
      Math.max(1.5, h * 0.0045),
      3,
    );
    c.fill();
  }
  c.globalAlpha = 1;
}

export function ShuffleBagSpecimen(props: SpecimenProps) {
  const copy = COPY[props.locale];
  /** A picture that stands still has to be asked for the next one. */
  const [, redraw] = useState(0);
  const moment = useRef<Moment>({ cast: FIRST, t: 0, time: 0 });
  /** Casts to go. The first few happen by themselves. */
  const wanted = useRef(SHOWN - FIRST);
  const look = useMemo<Look>(
    () =>
      props.theme === 'dark'
        ? {
            ink: '#f2f2ee',
            hull: '#4b505a',
            trim: '#8b9099',
            water: '#101318',
            paper: '#14171c',
            junk: ['', '#b5b2a8', '#c4c6c6', '#5d636d', '#a6abb0', '#8f959f', '#7b818b'],
            fish: '#ff6a2c',
          }
        : {
            ink: '#15171a',
            hull: '#ffffff',
            trim: '#7d8389',
            water: '#b3c1c6',
            paper: '#f3f5f4',
            junk: ['', '#7c7a72', '#8b9196', '#26292d', '#6d757b', '#4c5157', '#5b6167'],
            fish: '#e04f16',
          },
    [props.theme],
  );

  function draw(f: TimeFrame) {
    const { c, w, h, dt } = f;
    const m = moment.current;
    if (!f.moving) {
      m.cast += wanted.current;
      wanted.current = 0;
      m.t = 0;
    } else {
      m.time += dt;
      if (wanted.current > 0) {
        // A long queue goes faster.
        m.t += (dt / CAST) * (1 + Math.min(6, wanted.current - 1) * 0.28);
        if (m.t >= 1) {
          m.cast++;
          wanted.current--;
          m.t = 0;
        }
      }
    }
    // Side by side, or one behind the other on a phone, with the tall heap against the sky.
    const small = w < 620;
    const long = small ? Math.min(w * 0.76, h * 0.62) : Math.min(w * 0.385, h * 0.92);
    lake(f, h * (small ? 0.36 : 0.55), w * (small ? 0.8 : 0.485), look.water);
    const size = clamp(h * 0.034, 16, 28);
    c.textAlign = small ? 'left' : 'center';
    for (const side of [0, 1] as const) {
      const x = small ? w * 0.42 : w * (side ? 0.715 : 0.215);
      const y = small ? h * (side ? 0.88 : 0.485) : h * 0.8;
      c.save();
      c.translate(x, y);
      c.scale(long, long);
      boat(c, side, m, look);
      c.restore();
      c.fillStyle = look.ink;
      c.font = `700 ${size}px Manrope, system-ui, sans-serif`;
      c.fillText(
        side ? 'Shuffle bag' : copy.chance,
        small ? x - long * 0.46 : x,
        y + long * 0.09 + size,
      );
    }
    return false;
  }

  return (
    <TimeStage {...props} domain="gamefeel" phoneHeight={470} description={copy.say} draw={draw}>
      <button
        type="button"
        className="dv-btn"
        data-primary
        onClick={() => {
          wanted.current++;
          redraw((n) => n + 1);
        }}
      >
        {copy.cast}
      </button>
      <Caption>{copy.hint}</Caption>
    </TimeStage>
  );
}
