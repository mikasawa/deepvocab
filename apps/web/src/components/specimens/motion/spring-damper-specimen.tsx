import { useRef, useState } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { clamp, dot, useReduced, type Pen } from '../shared/canvas-kit';
import { Slider } from '../shared/controls';
import { Pair } from '../shared/pair';
import { Caption, Tuning } from '../shared/slots';
import { lerp, mix, smooth } from '../shared/time-kit';
import { TimeStage, type StageCopy, type TimeFrame } from '../shared/time-stage';

interface Copy {
  pull: string;
  bounce: string;
  say: string;
}

const COPY: StageCopy<Copy> = {
  en: {
    pull: 'Pull a head and let go.',
    bounce: 'Bounce',
    say: 'Two jack-in-the-boxes are pulled aside and let go. The left one slides back on a timer and stops. The right one swings on a real spring.',
  },
  ru: {
    pull: 'Потяни за голову и отпусти.',
    bounce: 'Упругость',
    say: 'Две игрушки на пружине отводят в сторону и отпускают. Левая возвращается по таймеру и встаёт. Правая качается на настоящей пружине.',
  },
  zh: {
    pull: '拉一下脑袋，再松手。',
    bounce: '弹性',
    say: '两个弹簧玩偶被拉到一边再松开。左边按固定时间滑回去就停住，右边在真正的弹簧上来回晃。',
  },
  ja: {
    pull: '頭を引っぱって、離してみて。',
    bounce: '弾み',
    say: '2つのびっくり箱の人形を横に引いて離す。左は決まった時間で戻って止まり、右は本物のばねで揺れる。',
  },
  es: {
    pull: 'Tira de una cabeza y suéltala.',
    bounce: 'Rebote',
    say: 'Dos muñecos con muelle se estiran a un lado y se sueltan. El de la izquierda vuelve con un temporizador y se para. El de la derecha se balancea en un muelle de verdad.',
  },
  ko: {
    pull: '머리를 당겼다가 놓아 보세요.',
    bounce: '탄력',
    say: '스프링 인형 두 개를 옆으로 당겼다 놓는다. 왼쪽은 정해진 시간에 돌아와 멈추고, 오른쪽은 진짜 스프링처럼 흔들린다.',
  },
  fr: {
    pull: 'Tire une tête, puis lâche.',
    bounce: 'Rebond',
    say: 'Deux diables à ressort sont tirés de côté puis lâchés. Celui de gauche revient en un temps fixe et s’arrête. Celui de droite se balance sur un vrai ressort.',
  },
  de: {
    pull: 'Zieh an einem Kopf und lass los.',
    bounce: 'Federung',
    say: 'Zwei Springteufel werden zur Seite gezogen und losgelassen. Der linke gleitet nach Zeitplan zurück und steht. Der rechte schwingt auf einer echten Feder.',
  },
};

/** Steps per second of the spring. */
const RATE = 240;
/** Seconds for one swing there and back. */
const PERIOD = 0.62;
/** The ready-made animation on the left: always this long, however the head was let go. */
const TIMER = 0.3;

/** Sizes in the toy's own units; the whole toy is 780 tall. */
const BOX = 230;
const REACH = 268;
const HEAD = 104;
/** How far the box goes back, drawn up and to the right. */
const DEEP = 46;
const PULLED = { x: -235, y: 95 };

/** Tin toy paint. The orange is left for the one coil that is a spring. */
const PAINT = {
  teal: '#2f7383',
  deep: '#22545f',
  inside: '#12303a',
  yellow: '#efb544',
  cream: '#f8efdc',
  skin: '#f6dcb8',
  cheek: '#e8b98c',
  ink: '#17242b',
} as const;

type Point = readonly [number, number];
/** One coordinate of the head around its resting place. */
interface Axis {
  at: number;
  speed: number;
}

/** Semi-implicit Euler for x″ = −ω²x − 2ζωx′. */
function spring(axis: Axis, damping: number) {
  const omega = (2 * Math.PI) / PERIOD;
  axis.speed -= (omega * omega * axis.at + 2 * damping * omega * axis.speed) / RATE;
  axis.at += axis.speed / RATE;
}

const rest = () => ({
  x: { at: 0, speed: 0 },
  y: { at: 0, speed: 0 },
  /** The two tips of the hat hang on small springs of their own. */
  hat: { at: 0, speed: 0 },
  /** Where the head was let go, and how long ago. */
  from: { x: 0, y: 0 },
  since: Infinity,
  carry: 0,
});

export function SpringDamperSpecimen(props: SpecimenProps) {
  const copy = COPY[props.locale];
  const reduced = useReduced();
  const [bounce, setBounce] = useState(90);
  const damping = lerp(1, 0.04, bounce / 100);
  const body = useRef(rest());
  /** The damping of the picture on the screen. */
  const tried = useRef(damping);
  /** Seconds into the round the picture plays by itself; negative while someone else plays. */
  const round = useRef(0);
  const grab = useRef<{ x: number; y: number; at: number; vx: number; vy: number }>(null);

  function hold(x: number, y: number) {
    const b = body.current;
    // The coil gives way more and more slowly.
    const far = Math.hypot(x, y);
    const by = far ? (330 * Math.tanh(far / 330)) / far : 0;
    b.x = { at: x * by, speed: 0 };
    b.y = { at: y * by, speed: 0 };
    b.since = -1;
  }
  function release(vx = 0, vy = 0) {
    const b = body.current;
    b.from = { x: b.x.at, y: b.y.at };
    b.x.speed = vx;
    b.y.speed = vy;
    b.since = 0;
    // Without motion the picture goes straight to the moment that tells them apart: the timer
    // is done and the spring is still on its way.
    if (reduced) run(TIMER + 0.02);
  }
  function run(seconds: number) {
    const b = body.current;
    b.carry += seconds * RATE;
    while (b.carry >= 1) {
      b.carry--;
      const before = b.x.speed;
      if (b.since >= 0) {
        spring(b.x, damping);
        spring(b.y, damping);
        b.since += 1 / RATE;
      }
      b.hat.speed += -0.0022 * (b.x.speed - before) * 12;
      b.hat.speed -= (420 * b.hat.at + 9 * b.hat.speed) / RATE;
      b.hat.at = clamp(b.hat.at + b.hat.speed / RATE, -0.6, 0.6);
    }
  }

  function draw(f: TimeFrame) {
    const { c, w, h, p, dt, moving } = f;
    const b = body.current;
    if (!moving && b.since === Infinity && !grab.current) {
      hold(PULLED.x, PULLED.y);
      release();
    }
    // Without motion a new bounce shows what it does to the last pull.
    if (reduced && b.since >= 0 && b.since !== Infinity && tried.current !== damping) {
      b.x = { at: b.from.x, speed: 0 };
      b.y = { at: b.from.y, speed: 0 };
      b.hat = { at: 0, speed: 0 };
      b.carry = 0;
      release();
    }
    tried.current = damping;
    if (moving && !grab.current) {
      round.current += dt;
      const t = round.current;
      if (t >= 0 && t < 0.62) hold(PULLED.x * smooth(t / 0.45), PULLED.y * smooth(t / 0.45));
      else if (t >= 0 && b.since === -1) release();
      if (t > 5) round.current = 0;
    }
    run(dt);

    const { unit, floor } = layout(w, h);
    c.fillStyle = mix(p.bgCanvas, p.inkPrimary, 0.07);
    c.fillRect(0, 0, w, h);
    c.fillStyle = mix(p.bgCanvas, p.inkPrimary, 0.16);
    c.fillRect(0, floor - 34 * unit, w, h);
    const left = b.since < 0 ? 0 : smooth(b.since / TIMER);
    const heads = [
      b.since < 0
        ? { x: b.x.at, y: b.y.at, hat: 0 }
        : { x: b.from.x * (1 - left), y: b.from.y * (1 - left), hat: 0 },
      { x: b.x.at, y: b.y.at, hat: b.hat.at },
    ];
    heads.forEach((head, i) => {
      c.save();
      c.translate((w * (1 + 2 * i)) / 4, floor);
      c.scale(unit, unit);
      toy(f, head, i ? p.accent : mix(p.bgCanvas, p.inkPrimary, 0.5));
      c.restore();
    });
  }

  return (
    <TimeStage
      {...props}
      domain="motion"
      phoneHeight={256}
      description={copy.say}
      draw={draw}
      press={() => {
        round.current = 0;
      }}
      axis="x"
      hover={(x, y, w, h) => (onHead(body.current, x, y, w, h) ? 'grab' : 'default')}
      drag={({ x, y, w, h, phase }) => {
        const { unit } = layout(w, h);
        const now = performance.now();
        if (phase === 'down') {
          const b = body.current;
          if (!onHead(b, x, y, w, h)) return false;
          const at = [b.x.at, b.y.at] as const;
          grab.current = { x: x / unit - at[0], y: y / unit - at[1], at: now, vx: 0, vy: 0 };
          hold(...at);
          return true;
        }
        const g = grab.current;
        if (!g) return false;
        if (phase === 'up') {
          grab.current = null;
          round.current = -5;
          const fresh = now - g.at < 80;
          release(fresh ? g.vx : 0, fresh ? g.vy : 0);
          return true;
        }
        const { x: was, y: high } = body.current;
        hold(x / unit - g.x, y / unit - g.y);
        const dt = Math.max(0.004, (now - g.at) / 1000);
        g.vx = lerp(g.vx, clamp((body.current.x.at - was.at) / dt, -4000, 4000), 0.5);
        g.vy = lerp(g.vy, clamp((body.current.y.at - high.at) / dt, -4000, 4000), 0.5);
        g.at = now;
        return true;
      }}
      overlay={
        <>
          <Pair locale={props.locale} />
          <Caption>{copy.pull}</Caption>
          <Tuning>
            <Slider
              title={copy.bounce}
              min={0}
              max={100}
              step={5}
              value={bounce}
              display={`${bounce} %`}
              set={setBounce}
            />
          </Tuning>
        </>
      }
    />
  );
}

function layout(w: number, h: number) {
  const unit = Math.min(h / 890, w / 2 / 760);
  // On a tall stage the toys stand in the middle, not at the bottom.
  return { unit, floor: h / 2 + 420 * unit };
}

/** Is this point on either head? Both are pulled by the same amount. */
function onHead(b: ReturnType<typeof rest>, x: number, y: number, w: number, h: number) {
  const { unit, floor } = layout(w, h);
  const across = ((x % (w / 2)) - w / 4) / unit - DEEP / 2 - b.x.at;
  const up = (y - floor) / unit + BOX + REACH + HEAD * 0.8 - b.y.at;
  return Math.hypot(across, up) < HEAD * 1.7;
}

/** Jack in his box. The coil is a real helix along a curve from the box to the head. */
function toy({ c, p }: TimeFrame, head: { x: number; y: number; hat: number }, wire: string) {
  const half = 150;

  // The open lid stands behind everything, then the dark inside of the box.
  c.fillStyle = PAINT.deep;
  c.beginPath();
  for (const [x, y] of [
    [-half + DEEP, -BOX - DEEP],
    [half + DEEP, -BOX - DEEP],
    [half + DEEP + 70, -BOX - DEEP - 150],
    [-half + DEEP + 70, -BOX - DEEP - 150],
  ] as const)
    c.lineTo(x, y);
  c.fill();
  c.fillStyle = PAINT.inside;
  c.beginPath();
  for (const [x, y] of [
    [-half, -BOX],
    [half, -BOX],
    [half + DEEP, -BOX - DEEP],
    [-half + DEEP, -BOX - DEEP],
  ] as const)
    c.lineTo(x, y);
  c.fill();

  // Centre line of the coil: straight up out of the box, into the neck along the head's tilt.
  const tilt = clamp(head.x / 330, -1, 1) * 0.85;
  const base: Point = [DEEP / 2, -BOX + 40];
  const neck: Point = [DEEP / 2 + head.x, -BOX - REACH + head.y];
  const k1: Point = [base[0], base[1] - REACH * 0.45];
  const k2: Point = [
    neck[0] - Math.sin(tilt) * REACH * 0.4,
    neck[1] + Math.cos(tilt) * REACH * 0.4,
  ];
  const turns = 7;
  const points = 34 * turns;
  const helix = (i: number): readonly [number, number, number] => {
    const t = i / points;
    const u = 1 - t;
    const mixed = (n: 0 | 1) =>
      u * u * u * base[n] + 3 * u * u * t * k1[n] + 3 * u * t * t * k2[n] + t * t * t * neck[n];
    const along = (n: 0 | 1) =>
      u * u * (k1[n] - base[n]) + 2 * u * t * (k2[n] - k1[n]) + t * t * (neck[n] - k2[n]);
    const [dx, dy] = [along(0), along(1)];
    const long = Math.hypot(dx, dy) || 1;
    const phase = t * turns * 2 * Math.PI;
    const r = lerp(62, 50, t);
    const [wide, deepness] = [Math.cos(phase) * r, Math.sin(phase)];
    return [
      mixed(0) + (-dy / long) * wide + (dx / long) * deepness * r * 0.24,
      mixed(1) + (dx / long) * wide + (dy / long) * deepness * r * 0.24,
      deepness,
    ];
  };
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.lineWidth = 13;
  for (const near of [false, true]) {
    c.strokeStyle = near ? wire : mix(wire, p.bgCanvas, 0.45);
    c.beginPath();
    let down = false;
    for (let i = 0; i <= points; i++) {
      const [x, y, z] = helix(i);
      if (z > -0.02 === near) {
        if (down) c.lineTo(x, y);
        else c.moveTo(x, y);
        down = true;
      } else down = false;
    }
    c.stroke();
  }

  jack(c, neck, tilt, head.hat);

  // The box itself, in front of the foot of the coil.
  c.fillStyle = PAINT.teal;
  c.fillRect(-half, -BOX, half * 2, BOX);
  c.fillStyle = PAINT.deep;
  c.beginPath();
  c.moveTo(half, -BOX);
  c.lineTo(half + DEEP, -BOX - DEEP);
  c.lineTo(half + DEEP, -DEEP);
  c.lineTo(half, 0);
  c.fill();
  c.fillStyle = PAINT.yellow;
  star(c, 0, -BOX / 2, 74, 32);
}

function star(c: Pen, x: number, y: number, outer: number, inner: number) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const r = i % 2 ? inner : outer;
    c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  c.fill();
}

function jack(c: Pen, [x, y]: Point, tilt: number, swing: number) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  // A ruff of round folds.
  c.fillStyle = PAINT.teal;
  c.beginPath();
  for (let i = -3; i <= 3; i++) {
    c.moveTo(i * 26 + 22, -2 + Math.abs(i) * -3);
    c.arc(i * 26, -2 + Math.abs(i) * -3, 22, 0, Math.PI * 2);
  }
  c.fill();
  c.translate(0, -HEAD);
  // Two horns of the hat, each with a bell that lags behind the head.
  for (const way of [-1, 1]) {
    c.save();
    c.translate(way * 34, -66);
    c.rotate(swing * 0.75);
    c.fillStyle = way < 0 ? PAINT.teal : PAINT.yellow;
    c.beginPath();
    c.moveTo(-way * 40, 22);
    c.bezierCurveTo(-way * 26, -92, way * 74, -112, way * (122 + swing * way * 14), -14);
    c.bezierCurveTo(way * 80, -48, way * 58, -8, way * 56, 44);
    c.fill();
    dot(c, way < 0 ? PAINT.yellow : PAINT.teal, way * (124 + swing * way * 14), -4, 17);
    c.restore();
  }
  dot(c, PAINT.skin, 0, 0, HEAD);
  c.fillStyle = PAINT.deep;
  c.beginPath();
  c.arc(0, 0, HEAD, Math.PI * 1.13, Math.PI * 1.87);
  c.quadraticCurveTo(0, -HEAD * 0.62, -HEAD * 0.92, -HEAD * 0.4);
  c.fill();
  for (const way of [-1, 1]) {
    c.fillStyle = PAINT.ink;
    c.beginPath();
    c.ellipse(way * 36, -8, 12, 17, 0, 0, Math.PI * 2);
    c.fill();
    dot(c, PAINT.cream, way * 36 + 4, -14, 4.5);
    dot(c, PAINT.cheek, way * 62, 24, 14);
  }
  dot(c, PAINT.ink, 0, 16, 13);
  c.lineCap = 'round';
  c.strokeStyle = PAINT.ink;
  c.lineWidth = 8;
  c.beginPath();
  c.arc(0, 20, 40, Math.PI * 0.2, Math.PI * 0.8);
  c.stroke();
  c.restore();
}
