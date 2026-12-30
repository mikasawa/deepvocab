import { useRef, useState } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { clamp, useReduced } from '../shared/canvas-kit';
import { Slider } from '../shared/controls';
import { Pair } from '../shared/pair';
import { Caption, Tuning } from '../shared/slots';
import { lerp, mix, stillLayer, stream } from '../shared/time-kit';
import { TimeStage, type StageCopy, type TimeFrame } from '../shared/time-stage';
import {
  armPose,
  armsAtRest,
  askedAt,
  FPS,
  MAX_DELAY,
  stepArms,
  SUB,
  THROW,
  type ArmPose,
  type Arms,
} from './twinning';

interface Copy {
  hold: string;
  delay: string;
  frames: (n: number) => string;
  say: string;
}

const COPY: StageCopy<Copy> = {
  en: {
    hold: 'Press and hold to keep their arms up.',
    delay: 'Second arm starts later',
    frames: (n) => (n === 0 ? 'together' : n === 1 ? '1 frame' : `${n} frames`),
    say: 'Two people throw up their arms. On the left both arms move as one. On the right one arm leads and the other follows.',
  },
  ru: {
    hold: 'Нажми и держи, чтобы руки остались наверху.',
    delay: 'Вторая рука стартует позже',
    frames: (n) =>
      n === 0 ? 'одновременно' : `на ${n} ${n === 1 ? 'кадр' : n < 5 ? 'кадра' : 'кадров'}`,
    say: 'Двое вскидывают руки. Слева обе руки идут как одна. Справа одна рука ведёт, другая догоняет.',
  },
  zh: {
    hold: '按住不放，他们就一直举着手。',
    delay: '第二只手晚起步',
    frames: (n) => (n ? `${n} 帧` : '同时'),
    say: '两个人举起双臂。左边双臂完全同步，右边一只手先动，另一只跟上。',
  },
  ja: {
    hold: '押しているあいだ、腕は上がったまま。',
    delay: '2本目の腕の遅れ',
    frames: (n) => (n ? `${n}コマ` : '同時'),
    say: '2人が両腕を振り上げる。左は両腕がまったく同じに動き、右は片腕が先に動いてもう片方が追いかける。',
  },
  es: {
    hold: 'Mantén pulsado para que sigan con los brazos arriba.',
    delay: 'El segundo brazo sale más tarde',
    frames: (n) => (n === 0 ? 'a la vez' : n === 1 ? '1 fotograma' : `${n} fotogramas`),
    say: 'Dos personas levantan los brazos. A la izquierda los dos se mueven como uno. A la derecha uno guía y el otro lo sigue.',
  },
  ko: {
    hold: '누르고 있으면 팔을 계속 들고 있어요.',
    delay: '두 번째 팔의 늦은 출발',
    frames: (n) => (n ? `${n}프레임` : '동시에'),
    say: '두 사람이 팔을 번쩍 든다. 왼쪽은 두 팔이 하나처럼 움직이고, 오른쪽은 한 팔이 먼저 가고 다른 팔이 따라간다.',
  },
  fr: {
    hold: 'Garde appuyé pour qu’ils restent les bras en l’air.',
    delay: 'Le second bras part plus tard',
    frames: (n) => (n === 0 ? 'en même temps' : n === 1 ? '1 image' : `${n} images`),
    say: 'Deux personnes lèvent les bras. À gauche les deux bras bougent comme un seul. À droite l’un mène et l’autre suit.',
  },
  de: {
    hold: 'Gedrückt halten, dann bleiben die Arme oben.',
    delay: 'Zweiter Arm startet später',
    frames: (n) => (n === 0 ? 'gleichzeitig' : n === 1 ? '1 Bild' : `${n} Bilder`),
    say: 'Zwei Leute reißen die Arme hoch. Links bewegen sich beide Arme wie einer. Rechts führt ein Arm und der andere folgt.',
  },
};

/** The gesture up to the frame where the two arms are furthest apart. */
function opening(frames: number, delay: number): Arms {
  const arms = armsAtRest();
  for (let i = 0; i < frames * SUB; i++) stepArms(arms, askedAt(i / SUB), delay);
  return arms;
}

/** Both arms up, as long after the start as it takes to get there. */
function raised(delay: number): Arms {
  const arms = armsAtRest();
  for (let i = 0; i < 60 * SUB; i++) stepArms(arms, 1, delay);
  return arms;
}

export function TwinningTimingSpecimen(props: SpecimenProps) {
  const copy = COPY[props.locale];
  const [delay, setDelay] = useState(4);
  const reduced = useReduced();
  const arms = useRef<Arms>(null);
  const [still] = useState(stillLayer);
  const clock = useRef({ frame: THROW + 7, carry: 0 });
  /** A finger is down: the arms stay up. */
  const held = useRef(false);

  function draw(f: TimeFrame) {
    const { w } = f;
    still(f, props.theme, w, f.h, (pen) => crowd(pen, f));
    const time = clock.current;
    if (reduced) arms.current = held.current ? raised(delay) : opening(THROW + 7, delay);
    const body = (arms.current ??= opening(time.frame, delay));
    time.carry += f.dt * FPS * SUB;
    while (time.carry >= 1) {
      time.carry--;
      if (!held.current) time.frame += 1 / SUB;
      stepArms(body, held.current ? 1 : askedAt(time.frame), delay);
    }
    const lead = armPose(body.joints[0]);
    figure(f, 0, w / 2, lead, lead, false);
    figure(f, w / 2, w / 2, lead, armPose(body.joints[1]), true);
  }

  return (
    <TimeStage
      {...props}
      domain="motion"
      phoneHeight={250}
      description={copy.say}
      draw={draw}
      press={() => {
        clock.current.frame = THROW - 7;
      }}
      hover={() => 'pointer'}
      drag={({ phase }) => {
        held.current = phase !== 'up';
        // Let go, and the arms come down before the gesture starts again.
        if (phase === 'up') clock.current.frame = 64;
      }}
      overlay={
        <>
          <Pair locale={props.locale} />
          <Caption>{copy.hold}</Caption>
          <Tuning>
            <Slider
              title={copy.delay}
              min={0}
              max={MAX_DELAY}
              value={delay}
              display={copy.frames(delay)}
              set={setDelay}
            />
          </Tuning>
        </>
      }
    />
  );
}

/** One person, drawn from the pose of both arms. `follows` colours the second arm. */
function figure(f: TimeFrame, x0: number, width: number, a: ArmPose, b: ArmPose, follows: boolean) {
  const { c, h, p, dark } = f;
  const cx = x0 + width / 2;
  // As large as the raised arms allow; a wide stage cuts the figures at the knees.
  const S = Math.min(h / 2.06, width / 2.46);
  const ground = S * 2.62;
  const suit = p.inkPrimary;
  const skin = mix(p.bgCanvas, p.inkPrimary, dark ? 0.62 : 0.26);
  const trousers = mix(p.bgCanvas, p.inkPrimary, dark ? 0.72 : 0.7);
  const face = dark ? p.bgCanvas : p.inkPrimary;
  // The body answers the arms: it leans to the higher one and rises with both.
  const lift = (a.angle + b.angle) / 2;
  const lean = (a.angle - b.angle) * 0.075;
  const rise = clamp(lift / 2.5, -0.1, 1.15) * 0.05;
  const crouch = clamp(0.25 - lift, 0, 0.4) * 0.28;
  const hip: [number, number] = [cx + lean * S * 0.5, ground - S * (0.86 + rise * 0.6 - crouch)];
  const neck: [number, number] = [
    hip[0] - lean * S * 0.9,
    hip[1] - S * (0.72 + rise - crouch * 0.3),
  ];
  const shoulder = (side: number): [number, number] => {
    const up = side < 0 ? a.angle : b.angle;
    const shrug = clamp((up - 1) / 1.6, 0, 1) * 0.07;
    return [
      neck[0] + side * S * (0.2 - shrug * 0.3),
      neck[1] + S * (0.09 - shrug) - side * lean * S * 0.22,
    ];
  };

  // Legs.
  c.lineCap = 'round';
  c.lineJoin = 'round';
  for (const side of [-1, 1]) {
    const foot: [number, number] = [cx + side * S * 0.2, ground - S * 0.045];
    const knee: [number, number] = [
      lerp(hip[0], foot[0], 0.5) + side * S * (0.05 + crouch * 0.8),
      lerp(hip[1], foot[1], 0.52),
    ];
    tube(c, [[hip[0] + side * S * 0.09, hip[1]], knee, foot], S * 0.115, S * 0.066, trousers);
    c.fillStyle = suit;
    c.beginPath();
    c.ellipse(
      foot[0] + side * S * 0.055,
      foot[1] + S * 0.005,
      S * 0.115,
      S * 0.05,
      0,
      0,
      Math.PI * 2,
    );
    c.fill();
  }
  // Body: shoulders to hips in one soft shape.
  const l = shoulder(-1);
  const r = shoulder(1);
  c.fillStyle = suit;
  c.beginPath();
  c.moveTo(l[0] - S * 0.05, l[1] + S * 0.02);
  c.quadraticCurveTo(neck[0], neck[1] - S * 0.05, r[0] + S * 0.05, r[1] + S * 0.02);
  c.bezierCurveTo(
    r[0] + S * 0.06,
    r[1] + S * 0.3,
    hip[0] + S * 0.25,
    hip[1] - S * 0.2,
    hip[0] + S * 0.235,
    hip[1] + S * 0.09,
  );
  c.quadraticCurveTo(hip[0], hip[1] + S * 0.15, hip[0] - S * 0.235, hip[1] + S * 0.09);
  c.bezierCurveTo(
    hip[0] - S * 0.25,
    hip[1] - S * 0.2,
    l[0] - S * 0.06,
    l[1] + S * 0.3,
    l[0] - S * 0.05,
    l[1] + S * 0.02,
  );
  c.fill();

  // Head: tips with the shoulders and looks toward the arm that leads.
  const tilt = -lean * 1.5;
  c.save();
  c.translate(neck[0], neck[1] + S * 0.01);
  c.rotate(tilt);
  tube(
    c,
    [
      [0, S * 0.03],
      [0, -S * 0.04],
      [0, -S * 0.1],
    ],
    S * 0.07,
    S * 0.065,
    skin,
  );
  c.translate(0, -S * 0.27);
  c.fillStyle = skin;
  c.beginPath();
  c.ellipse(0, 0, S * 0.175, S * 0.2, 0, 0, Math.PI * 2);
  c.fill();
  for (const side of [-1, 1]) {
    c.beginPath();
    c.ellipse(side * S * 0.178, S * 0.02, S * 0.032, S * 0.048, side * 0.15, 0, Math.PI * 2);
    c.fill();
  }
  // Hair, an ear-to-ear cap with a parting.
  c.fillStyle = suit;
  c.beginPath();
  c.moveTo(-S * 0.185, 0);
  c.bezierCurveTo(-S * 0.24, -S * 0.27, S * 0.24, -S * 0.27, S * 0.185, 0);
  c.bezierCurveTo(S * 0.15, -S * 0.1, S * 0.05, -S * 0.12, -S * 0.02, -S * 0.12);
  c.bezierCurveTo(-S * 0.08, -S * 0.1, -S * 0.15, -S * 0.07, -S * 0.185, 0);
  c.fill();
  const look = clamp(-lean * 0.5, -0.05, 0.05) * S;
  const joy = clamp((lift - 0.6) / 1.4, 0, 1);
  c.fillStyle = face;
  for (const side of [-1, 1]) {
    c.beginPath();
    c.ellipse(
      side * S * 0.068 + look,
      S * 0.005 - joy * S * 0.012,
      S * 0.018,
      S * (0.024 + joy * 0.004),
      0,
      0,
      Math.PI * 2,
    );
    c.fill();
  }
  c.beginPath();
  c.ellipse(look, S * 0.085, S * (0.035 + joy * 0.025), S * (0.008 + joy * 0.045), 0, 0, Math.PI);
  c.fill();
  c.restore();

  for (const side of [-1, 1] as const) {
    const arm = side < 0 ? a : b;
    const base = shoulder(side);
    const at = (q: readonly [number, number]): [number, number] => [
      base[0] + side * q[0] * S,
      base[1] + q[1] * S,
    ];
    const sleeve = side > 0 && follows ? p.accent : suit;
    const wrist = at(arm.wrist);
    const tip = at(arm.tip);
    const palm: [number, number] = [lerp(wrist[0], tip[0], 0.72), lerp(wrist[1], tip[1], 0.72)];
    tube(
      c,
      [wrist, [lerp(wrist[0], palm[0], 0.5), lerp(wrist[1], palm[1], 0.5)], palm],
      S * 0.045,
      S * 0.062,
      skin,
    );
    // Fingers open as the arm goes up; the thumb stays on the inside.
    const along = Math.atan2(tip[1] - wrist[1], tip[0] - wrist[0]);
    const spread = 0.12 + clamp((arm.angle - 0.8) / 1.5) * 0.24;
    c.strokeStyle = skin;
    c.lineWidth = S * 0.036;
    c.beginPath();
    for (const finger of [-1.5, -0.5, 0.5, 1.5]) {
      const angle = along + finger * spread;
      const long = S * (0.135 - Math.abs(finger) * 0.012);
      c.moveTo(
        palm[0] + Math.cos(along + finger * 0.5) * S * 0.04,
        palm[1] + Math.sin(along + finger * 0.5) * S * 0.04,
      );
      c.lineTo(palm[0] + Math.cos(angle) * long, palm[1] + Math.sin(angle) * long);
    }
    const thumb = along - side * (0.9 + spread);
    c.moveTo(palm[0], palm[1]);
    c.lineTo(palm[0] + Math.cos(thumb) * S * 0.1, palm[1] + Math.sin(thumb) * S * 0.1);
    c.stroke();
    tube(c, [base, at(arm.elbow), wrist], S * 0.085, S * 0.062, sleeve);
    if (sleeve === suit) continue;
    // The shirt covers the end of the sleeve, so the seam curves around the shoulder.
    c.fillStyle = suit;
    c.beginPath();
    c.arc(base[0], base[1], S * 0.086, 0, Math.PI * 2);
    c.fill();
  }
}

/** The stand behind them: rows of heads, each row a shade nearer. */
function crowd(c: CanvasRenderingContext2D, { w, h, p }: TimeFrame) {
  const random = stream(5);
  const size = Math.min(h / 8, w / 13);
  for (let row = 0; row < 5; row++) {
    const y = h * 0.36 + row * size * 1.5;
    const people: [number, number][] = [];
    for (let x = -size * random(); x < w + size; x += size * (1.45 + random() * 0.3))
      people.push([x, y + (random() - 0.5) * size * 0.4]);
    c.fillStyle = mix(p.bgCanvas, p.inkPrimary, 0.04 + row * 0.01);
    for (const [x, top] of people) {
      c.beginPath();
      c.roundRect(x - size * 0.7, top + size * 0.46, size * 1.4, size * 2, size * 0.45);
      c.fill();
    }
    c.fillStyle = mix(p.bgCanvas, p.inkPrimary, 0.08 + row * 0.01);
    for (const [x, top] of people) {
      c.beginPath();
      c.ellipse(x, top, size * 0.34, size * 0.41, 0, 0, Math.PI * 2);
      c.fill();
    }
  }
}

/** A limb: a smooth bend through three joints that thins toward the end. */
function tube(
  c: CanvasRenderingContext2D,
  [a, b, d]: readonly [
    readonly [number, number],
    readonly [number, number],
    readonly [number, number],
  ],
  from: number,
  to: number,
  color: string,
) {
  // Pull the control point out so the curve actually passes near the joint.
  const k: [number, number] = [b[0] * 1.6 - (a[0] + d[0]) * 0.3, b[1] * 1.6 - (a[1] + d[1]) * 0.3];
  const steps = 24;
  const edge = [1, -1].map((side) =>
    Array.from({ length: steps + 1 }, (_, i): [number, number] => {
      const t = i / steps;
      const u = 1 - t;
      const across = Math.atan2(
        u * (k[1] - a[1]) + t * (d[1] - k[1]),
        u * (k[0] - a[0]) + t * (d[0] - k[0]),
      );
      const r = lerp(from, to, t) * side;
      return [
        u * u * a[0] + 2 * u * t * k[0] + t * t * d[0] - Math.sin(across) * r,
        u * u * a[1] + 2 * u * t * k[1] + t * t * d[1] + Math.cos(across) * r,
      ];
    }),
  );
  c.fillStyle = color;
  c.beginPath();
  for (const [x, y] of [...(edge[0] ?? []), ...(edge[1] ?? []).reverse()]) c.lineTo(x, y);
  c.fill();
  c.beginPath();
  c.arc(a[0], a[1], from, 0, Math.PI * 2);
  c.moveTo(d[0] + to, d[1]);
  c.arc(d[0], d[1], to, 0, Math.PI * 2);
  c.fill();
}
