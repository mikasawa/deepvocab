import { useRef, useState } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { clamp } from '../shared/canvas-kit';
import { Slider } from '../shared/controls';
import { Pair } from '../shared/pair';
import { Caption, Tuning } from '../shared/slots';
import { mix } from '../shared/time-kit';
import { TimeStage, type StageCopy, type TimeFrame } from '../shared/time-stage';
import { BLINK, catAt, type CatPose } from './moving-hold';

interface Copy {
  watch: string;
  slider: string;
  /** A statue, a cat, a cat under water. */
  states: readonly [string, string, string];
  say: string;
}

const COPY: StageCopy<Copy> = {
  en: {
    watch: 'Watch them once they have turned to you.',
    slider: 'Movement left in the pose',
    states: ['a statue', 'a live cat', 'under water'],
    say: 'Two cats turn to look at you. The left one stops completely. The right one keeps breathing, blinking and moving its tail a little.',
  },
  ru: {
    watch: 'Смотри, что они делают, когда повернулись к тебе.',
    slider: 'Сколько движения осталось в позе',
    states: ['статуя', 'живая кошка', 'как под водой'],
    say: 'Две кошки поворачиваются к тебе. Левая останавливается полностью. Правая чуть дышит, моргает и шевелит хвостом.',
  },
  zh: {
    watch: '看看它们转过头之后有什么不同。',
    slider: '定住后还剩多少动作',
    states: ['像雕像', '像活猫', '像在水下'],
    say: '两只猫转头看你。左边那只完全停住，右边那只还在轻轻呼吸、眨眼、摆尾巴。',
  },
  ja: {
    watch: 'こちらを向いたあとの2匹を見比べて。',
    slider: '止まったあとに残る動き',
    states: ['置物', '生きた猫', '水の中'],
    say: '2匹の猫がこちらを向く。左は完全に止まり、右はかすかに息をし、まばたきし、しっぽを揺らす。',
  },
  es: {
    watch: 'Míralos cuando ya se han girado hacia ti.',
    slider: 'Movimiento que queda en la pose',
    states: ['una estatua', 'un gato vivo', 'bajo el agua'],
    say: 'Dos gatos se giran a mirarte. El de la izquierda se para del todo. El de la derecha sigue respirando, parpadea y mueve un poco la cola.',
  },
  ko: {
    watch: '돌아본 다음 둘이 어떻게 다른지 보세요.',
    slider: '멈춘 뒤 남은 움직임',
    states: ['조각상', '살아 있는 고양이', '물속'],
    say: '고양이 두 마리가 돌아본다. 왼쪽은 완전히 멈추고, 오른쪽은 살짝 숨 쉬고 눈을 깜빡이며 꼬리를 움직인다.',
  },
  fr: {
    watch: 'Regarde-les une fois qu’ils sont tournés vers toi.',
    slider: 'Mouvement qui reste dans la pose',
    states: ['une statue', 'un chat vivant', 'sous l’eau'],
    say: 'Deux chats se tournent vers toi. Celui de gauche s’arrête complètement. Celui de droite respire, cligne des yeux et bouge un peu la queue.',
  },
  de: {
    watch: 'Schau, was sie tun, wenn sie dich ansehen.',
    slider: 'Restbewegung in der Pose',
    states: ['eine Statue', 'eine lebende Katze', 'wie unter Wasser'],
    say: 'Zwei Katzen drehen sich zu dir. Die linke bleibt völlig starr. Die rechte atmet, blinzelt und bewegt leicht den Schwanz.',
  },
};

export function MovingHoldSpecimen(props: SpecimenProps) {
  const copy = COPY[props.locale];
  const [amount, setAmount] = useState(30);
  // Opens just before the turn. With motion off it rests where one of them blinks.
  const clock = useRef(0.4);

  function draw(f: TimeFrame) {
    const { w, h, p, c, dt, moving } = f;
    clock.current += dt;
    const time = moving ? clock.current : BLINK;
    const half = w / 2;
    const size = Math.min(h / 1.52, half / 1.72);
    const ground = (h + size * 1.36) / 2;
    // One window, a cat before each pane; the sill is what they sit on.
    const bar = size * 0.07;
    c.fillStyle = mix(p.bgCanvas, p.inkPrimary, 0.13);
    c.fillRect(0, 0, w, h);
    c.fillStyle = mix(p.bgCanvas, p.inkPrimary, 0.03);
    c.fillRect(bar, bar, half - bar * 1.5, h);
    c.fillRect(half + bar / 2, bar, half - bar * 1.5, h);
    c.fillStyle = mix(p.bgCanvas, p.inkPrimary, 0.2);
    c.fillRect(0, ground - size * 0.08, w, h);
    // The tail needs the room on the right.
    for (const [side, life] of [0, amount / 100].entries())
      drawCat(f, side * half + half / 2 - size * 0.19, ground, size, catAt(time, life));
  }

  return (
    <TimeStage
      {...props}
      domain="motion"
      phoneHeight={226}
      description={copy.say}
      draw={draw}
      overlay={
        <>
          <Pair locale={props.locale} />
          <Caption>{copy.watch}</Caption>
          <Tuning>
            <Slider
              title={copy.slider}
              min={0}
              max={100}
              value={amount}
              display={copy.states[amount < 4 ? 0 : amount > 55 ? 2 : 1]}
              set={setAmount}
            />
          </Tuning>
        </>
      }
    />
  );
}

/** A sitting cat in flat shapes. Every coordinate hangs off the pose. */
function drawCat(f: TimeFrame, cx: number, ground: number, S: number, q: CatPose) {
  const { c, p, dark } = f;
  const coat = dark ? '#e9e8e2' : '#17181b';
  const shade = dark ? '#c9c8c1' : '#2c2e33';
  const inner = dark ? '#a9a8a1' : '#4a4c53';
  const eye = dark ? '#0f1012' : '#f4f2e9';
  const pupil = dark ? '#e9e8e2' : '#0d0e10';
  const X = (u: number, v = 0) => cx + (u + q.lean * v * v) * S;
  const Y = (v: number) => ground - v * S;
  const wide = 1 + q.breath * 0.022;
  c.lineCap = 'round';
  c.lineJoin = 'round';

  // Tail: a chain of short bones, each bent a little more than the last.
  c.strokeStyle = coat;
  let tx = X(0.2);
  let ty = Y(0.075);
  let angle = -0.12;
  const bones = 48;
  c.beginPath();
  c.moveTo(tx, ty);
  for (let i = 0; i < bones; i++) {
    tx += (Math.cos(angle) * S * 0.752) / bones;
    ty -= (Math.sin(angle) * S * 0.752) / bones;
    c.lineTo(tx, ty);
    angle += (16 / bones) * (0.035 + q.tail * 0.2) * (0.35 + (i / bones) * 1.4);
  }
  c.lineWidth = S * 0.105;
  c.stroke();

  // Body, haunches and chest.
  c.fillStyle = coat;
  c.beginPath();
  c.moveTo(X(-0.2), Y(0.0));
  c.bezierCurveTo(
    X(-0.51 * wide),
    Y(0.02),
    X(-0.32 * wide, 0.4),
    Y(0.43),
    X(-0.23 * wide, 0.7),
    Y(0.7),
  );
  c.bezierCurveTo(X(-0.18, 0.85), Y(0.86), X(-0.16, 0.95), Y(0.95), X(0, 1), Y(0.98));
  c.bezierCurveTo(X(0.16, 0.95), Y(0.95), X(0.18, 0.85), Y(0.86), X(0.23 * wide, 0.7), Y(0.7));
  c.bezierCurveTo(X(0.32 * wide, 0.4), Y(0.43), X(0.51 * wide), Y(0.02), X(0.2), Y(0.0));
  c.closePath();
  c.fill();
  // Front legs: two soft seams and the toes.
  c.strokeStyle = shade;
  c.lineWidth = Math.max(1.4, S * 0.012);
  c.beginPath();
  c.moveTo(X(0), Y(0.02));
  c.quadraticCurveTo(X(0.004, 0.3), Y(0.2), X(0, 0.4), Y(0.36));
  for (const side of [-1, 1]) {
    c.moveTo(X(side * 0.15), Y(0.03));
    c.quadraticCurveTo(X(side * 0.155, 0.2), Y(0.2), X(side * 0.12, 0.45), Y(0.42));
    c.moveTo(X(side * 0.27, 0.1), Y(0.33));
    c.quadraticCurveTo(X(side * 0.35, 0.1), Y(0.2), X(side * 0.24), Y(0.05));
  }
  c.stroke();
  c.fillStyle = coat;
  for (const side of [-1, 1]) {
    c.beginPath();
    c.ellipse(X(side * 0.08), Y(0.026), S * 0.082, S * 0.036, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.beginPath();
  for (const side of [-1, 1])
    for (const toe of [-0.024, 0.024]) {
      c.moveTo(X(side * 0.08 + toe), Y(0.004));
      c.lineTo(X(side * 0.08 + toe), Y(0.034));
    }
  c.stroke();

  // Head: features slide across the skull as it turns, ears lag behind them.
  c.save();
  c.translate(X(q.shift, 1), Y(1.02 + q.rise));
  c.rotate(q.roll);
  const turn = Math.sin(q.yaw * 0.8);
  const face = turn * S * 0.13;
  const squeeze = (side: number) => clamp(1 + side * turn * 0.42, 0.3, 1.12);
  for (const side of [-1, 1]) {
    const flick = side < 0 ? q.earLeft : q.earRight;
    const wing = squeeze(-side * 0.6);
    const root = side * S * 0.15 * wing - face * 0.32;
    c.save();
    c.translate(root, -S * 0.13);
    c.rotate(side * (0.2 + flick * 0.55));
    c.fillStyle = coat;
    c.beginPath();
    c.moveTo(-S * 0.1 * wing, S * 0.09);
    c.quadraticCurveTo(-S * 0.062 * wing, -S * 0.1, -S * 0.008, -S * 0.185);
    c.quadraticCurveTo(0, -S * 0.2, S * 0.012, -S * 0.183);
    c.quadraticCurveTo(S * 0.08 * wing, -S * 0.08, S * 0.1 * wing, S * 0.09);
    c.fill();
    c.fillStyle = inner;
    c.beginPath();
    c.moveTo(-S * 0.052 * wing, S * 0.03);
    c.quadraticCurveTo(-S * 0.034 * wing, -S * 0.07, 0, -S * 0.135);
    c.quadraticCurveTo(S * 0.044 * wing, -S * 0.06, S * 0.05 * wing, S * 0.03);
    c.fill();
    c.restore();
  }
  c.fillStyle = coat;
  c.beginPath();
  c.moveTo(0, -S * 0.21);
  c.bezierCurveTo(S * 0.17, -S * 0.22, S * 0.275, -S * 0.08, S * 0.255, S * 0.05);
  c.bezierCurveTo(S * 0.235, S * 0.16, S * 0.11, S * 0.205, 0, S * 0.205);
  c.bezierCurveTo(-S * 0.11, S * 0.205, -S * 0.235, S * 0.16, -S * 0.255, S * 0.05);
  c.bezierCurveTo(-S * 0.275, -S * 0.08, -S * 0.17, -S * 0.22, 0, -S * 0.21);
  c.fill();
  // Muzzle, one step lighter than the coat.
  c.fillStyle = shade;
  c.beginPath();
  c.ellipse(face * 1.18 - S * 0.034, S * 0.112, S * 0.052, S * 0.043, 0, 0, Math.PI * 2);
  c.ellipse(face * 1.18 + S * 0.034, S * 0.112, S * 0.052, S * 0.043, 0, 0, Math.PI * 2);
  c.fill();
  const open = 1 - q.lid;
  for (const side of [-1, 1]) {
    const k = squeeze(side);
    const ex = side * S * 0.108 * k + face;
    const ey = -S * 0.01;
    c.save();
    c.translate(ex, ey);
    c.rotate(side * -0.16);
    c.beginPath();
    c.ellipse(0, 0, S * 0.062 * k, S * 0.056 * Math.max(0.05, open), 0, 0, Math.PI * 2);
    c.fillStyle = eye;
    c.fill();
    c.clip();
    c.fillStyle = pupil;
    c.beginPath();
    c.ellipse(
      (q.gazeX * 0.045 + turn * 0.02) * S,
      q.gazeY * 0.05 * S,
      S * 0.024 * k,
      S * 0.05,
      side * 0.16,
      0,
      Math.PI * 2,
    );
    c.fill();
    c.restore();
  }
  c.fillStyle = eye;
  c.beginPath();
  const nx = face * 1.3;
  c.moveTo(nx - S * 0.022, S * 0.072);
  c.quadraticCurveTo(nx, S * 0.062, nx + S * 0.022, S * 0.072);
  c.quadraticCurveTo(nx + S * 0.012, S * 0.094, nx, S * 0.098);
  c.quadraticCurveTo(nx - S * 0.012, S * 0.094, nx - S * 0.022, S * 0.072);
  c.fill();
  // Whiskers.
  c.strokeStyle = mix(p.bgCanvas, p.inkPrimary, 0.42);
  c.lineWidth = Math.max(1, S * 0.006);
  c.beginPath();
  for (const side of [-1, 1])
    for (const [a, b] of [
      [-0.1, -0.02],
      [0.06, 0.035],
    ] as const) {
      const k = squeeze(side);
      const sx = face * 1.15 + side * S * 0.075;
      c.moveTo(sx, S * (0.1 + b * 0.4));
      c.quadraticCurveTo(
        sx + side * S * 0.13 * k,
        S * (0.09 + b),
        sx + side * S * 0.25 * k,
        S * (0.1 + a + b),
      );
    }
  c.stroke();
  c.restore();
}
