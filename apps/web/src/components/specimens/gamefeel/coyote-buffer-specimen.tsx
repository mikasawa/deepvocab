import { useRef, useState } from 'react';
import type { SpecimenProps, SpecimenTheme } from '@/components/specimens/types';
import { dot, useReduced, type Pen } from '../shared/canvas-kit';
import { Slider } from '../shared/controls';
import { Pair } from '../shared/pair';
import { Caption, Tuning } from '../shared/slots';
import { lerp, smooth, stillLayer } from '../shared/time-kit';
import { TimeStage, type StageCopy, type TimeFrame } from '../shared/time-stage';
import { EDGE, FAR, FINISH, runTo, start, tick, TOO_LATE, xAt, type Runner } from './coyote';

interface Copy {
  press: string;
  window: string;
  seconds: (n: string) => string;
  say: string;
}

/** The ground line, in lane heights from the top. */
const FLOOR = 0.81;
const LEDGE = 0.045;

const COPY: StageCopy<Copy> = {
  en: {
    press: 'Press to jump. A little too late is fine.',
    window: 'How late a jump still counts',
    seconds: (n) => `${n} s`,
    say: 'Two coyotes get the same jump, pressed just after the ledge. The upper one falls, the lower one still jumps. Press to jump yourself.',
  },
  ru: {
    press: 'Нажми, чтобы прыгнуть. Чуть опоздать можно.',
    window: 'Насколько можно опоздать с прыжком',
    seconds: (n) => `${n.replace('.', ',')} с`,
    say: 'Два койота получают один и тот же прыжок сразу после края. Верхний падает, нижний всё равно прыгает. Нажми, чтобы прыгнуть.',
  },
  zh: {
    press: '点一下就跳，晚一点点也没关系。',
    window: '晚多久按跳仍然算数',
    seconds: (n) => `${n} 秒`,
    say: '两只郊狼在刚离开边缘后收到同一次跳跃。上面那只掉下去，下面那只照样跳起来。点一下就跳。',
  },
  ja: {
    press: '押すとジャンプ。少し遅れても大丈夫。',
    window: '遅れても間に合う時間',
    seconds: (n) => `${n}秒`,
    say: '2匹のコヨーテが、崖を離れた直後に同じジャンプを受け取る。上は落ち、下はちゃんと跳ぶ。押すとジャンプ。',
  },
  es: {
    press: 'Pulsa para saltar. Un poco tarde también vale.',
    window: 'Cuánto puedes tardar en saltar',
    seconds: (n) => `${n.replace('.', ',')} s`,
    say: 'Dos coyotes reciben el mismo salto justo después del borde. El de arriba cae, el de abajo salta igual. Pulsa para saltar.',
  },
  ko: {
    press: '누르면 점프해요. 조금 늦어도 괜찮아요.',
    window: '늦게 눌러도 되는 시간',
    seconds: (n) => `${n}초`,
    say: '코요테 두 마리가 절벽을 막 벗어난 순간 똑같은 점프를 받는다. 위쪽은 떨어지고 아래쪽은 그래도 뛴다. 누르면 점프한다.',
  },
  fr: {
    press: 'Appuie pour sauter. Un peu trop tard, ça passe.',
    window: 'Retard permis pour sauter',
    seconds: (n) => `${n.replace('.', ',')} s`,
    say: 'Deux coyotes reçoivent le même saut juste après le bord. Celui du haut tombe, celui du bas saute quand même. Appuie pour sauter.',
  },
  de: {
    press: 'Drück zum Springen. Etwas zu spät ist okay.',
    window: 'Wie spät ein Sprung noch zählt',
    seconds: (n) => `${n.replace('.', ',')} s`,
    say: 'Zwei Kojoten bekommen denselben Sprung kurz nach der Kante. Der obere fällt, der untere springt trotzdem. Drück zum Springen.',
  },
};

/** A desert by day in the light theme, by moonlight in the dark one. */
const WORLD = {
  light: {
    sky: '#d5e6ef',
    sun: '#fff6da',
    mesas: ['#b9ced8', '#9ab4c2'],
    rock: '#40546b',
    sand: '#f1dfb8',
    cactus: '#5f8f7b',
    trail: '#22344c',
    fur: '#b27b4b',
    back: '#8a5a35',
    belly: '#f3e2c8',
    dark: '#2a1c14',
  },
  dark: {
    sky: '#17223a',
    sun: '#ece5cd',
    mesas: ['#22304d', '#2d3e5f'],
    rock: '#0b1120',
    sand: '#8793ab',
    cactus: '#41627a',
    trail: '#dfe7f5',
    fur: '#d3a578',
    back: '#a67850',
    belly: '#f6e9d5',
    dark: '#1c1310',
  },
} as const;
type Look = (typeof WORLD)[SpecimenTheme];

/** Centre, half width and height of each table mountain, far ones first. */
const MESAS = [
  [
    [0.12, 0.13, 0.36],
    [0.47, 0.09, 0.44],
    [0.7, 0.16, 0.3],
  ],
  [
    [0.3, 0.1, 0.24],
    [0.55, 0.12, 0.15],
    [0.97, 0.13, 0.28],
  ],
] as const;

/** Everything that stands still in one lane, `w` by `h`. */
function land(c: Pen, w: number, h: number, look: Look) {
  const floor = h * FLOOR;
  c.fillStyle = look.sky;
  c.fillRect(0, 0, w, h);
  dot(c, look.sun, w * 0.84, h * 0.27, h * 0.12);
  MESAS.forEach((row, layer) => {
    c.fillStyle = look.mesas[layer] ?? look.sky;
    c.fillRect(0, h * (0.7 + layer * 0.1), w, h);
    for (const [x, wide, tall] of row) {
      const top = h * (0.72 + layer * 0.1 - tall);
      c.beginPath();
      for (const [across, down] of [
        [-1.45, 1],
        [-1.08, 0.45],
        [-0.92, 0.42],
        [-0.86, 0],
        [0.8, 0],
        [0.9, 0.3],
        [1.06, 0.34],
        [1.5, 1],
      ] as const)
        c.lineTo((x + across * wide) * w, top + down * h * tall);
      c.fill();
    }
  });
  for (const [from, to] of [
    [0, xAt(EDGE)],
    [FAR, 1],
  ] as const) {
    c.fillStyle = look.rock;
    c.fillRect(from * w, floor, (to - from) * w, h);
    c.fillStyle = look.sand;
    c.fillRect(from * w, floor, (to - from) * w, h * LEDGE);
  }
  c.strokeStyle = look.cactus;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  for (const [x, tall] of [
    [0.09, 0.3],
    [0.92, 0.38],
  ] as const) {
    const u = h * tall;
    c.lineWidth = u * 0.2;
    c.beginPath();
    c.moveTo(x * w, floor);
    c.lineTo(x * w, floor - u);
    c.stroke();
    c.lineWidth = u * 0.14;
    c.beginPath();
    for (const [side, low, high] of [
      [-1, 0.42, 0.72],
      [1, 0.3, 0.58],
    ] as const) {
      c.moveTo(x * w, floor - u * low);
      c.lineTo(x * w + side * u * 0.28, floor - u * low);
      c.lineTo(x * w + side * u * 0.28, floor - u * high);
    }
    c.stroke();
  }
}

/** The coyote, 46 units tall. Its hind feet are at zero: they are what leaves the ground. */
function coyote(c: Pen, look: Look, r: Runner) {
  const jumped = r.late === Infinity;
  const falling = !r.ground && !jumped && r.speed > 0.002;
  const leaping = !r.ground && jumped;
  /** From stretched out at the start of a jump to reaching for the ground at its end. */
  const down = leaping ? smooth(r.speed / 0.03 + 0.4) : 0;
  const beat = r.frame * (falling ? 0.8 : 0.36);
  const bounce = r.ground ? Math.sin(beat * 2) * 1.2 : 0;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.translate(4, -bounce);
  if (!r.ground) {
    c.translate(16, -22);
    c.rotate(leaping ? lerp(-0.3, 0.24, down) : 0.1);
    c.translate(-16, 22);
  }
  const path = (color: string, width: number, points: readonly (readonly [number, number])[]) => {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
    c.stroke();
  };
  const leg = (hind: boolean, near: boolean) => {
    const color = near ? look.fur : look.back;
    const hip = hind ? 2 : 27;
    const phase = beat + (hind ? 0 : 2.4) + (near ? 0 : 0.7);
    let x = Math.cos(phase) * 13 + (hind ? 1 : 3);
    let y = -Math.max(0, -Math.sin(phase)) * 9;
    if (leaping) {
      x = hind ? lerp(-15, -9, down) - (near ? 0 : 4) : lerp(15, 9, down) + (near ? 0 : 5);
      y = hind ? lerp(-3, -8, down) : lerp(-13, 1, down);
    } else if (falling) {
      x = (hind ? -5 : 6) + Math.sin(phase) * 9;
      y = -2 - Math.cos(phase) * 3;
    }
    const knee = [hip + x * 0.5 + (hind ? -4 : 3), -11 + y * 0.55] as const;
    path(color, hind ? 7.5 : 6, [[hip, -20], knee]);
    path(color, 4.4, [knee, [hip + x, y - 2.2]]);
    path(near ? look.dark : look.back, 4.4, [
      [hip + x, y - 2.2],
      [hip + x + 2.6, y - 2.2],
    ]);
  };
  leg(true, false);
  leg(false, false);
  // The tail streams behind, and flies up in a fall.
  const lift = falling ? -20 : leaping ? 6 : Math.sin(beat * 2 + 1) * 3 - 3;
  c.fillStyle = look.fur;
  c.beginPath();
  c.moveTo(1, -26);
  c.quadraticCurveTo(-10, -31 + lift * 0.4, -26, -25 + lift);
  c.quadraticCurveTo(-13, -17 + lift * 0.5, 0, -19);
  c.fill();
  c.fillStyle = look.belly;
  c.beginPath();
  c.moveTo(-15, -28.2 + lift * 0.68);
  c.lineTo(-26, -25 + lift);
  c.lineTo(-15.4, -20 + lift * 0.62);
  c.fill();
  // Body and neck in one stroke, the chest a little deeper.
  path(look.fur, 14, [
    [3, -22],
    [26, -22.5],
  ]);
  path(look.belly, 5, [
    [8, -17],
    [27, -17.5],
  ]);
  path(look.fur, 11, [
    [26, -24],
    [33, -34],
  ]);
  leg(true, true);
  leg(false, true);
  // Head: two ears, a long muzzle, an eye that widens over the drop.
  c.translate(34, -37);
  c.rotate(falling ? -0.12 : leaping ? 0.12 : 0);
  const ear = falling ? -0.3 : leaping ? -0.75 : -0.45;
  for (const [x, tone] of [
    [1.5, look.back],
    [-3.5, look.fur],
  ] as const) {
    c.save();
    c.translate(x, -4);
    c.rotate(ear);
    c.fillStyle = tone;
    c.beginPath();
    c.moveTo(-3.6, 2);
    c.lineTo(0.6, -13);
    c.lineTo(4.4, 2);
    c.fill();
    c.restore();
  }
  c.fillStyle = look.fur;
  c.beginPath();
  c.arc(0, 0, 7.6, Math.PI * 0.6, Math.PI * 1.75);
  c.lineTo(18, 0.5);
  c.quadraticCurveTo(20, 3, 17, 4.2);
  c.lineTo(3, 7.4);
  c.fill();
  c.fillStyle = look.belly;
  c.beginPath();
  c.moveTo(5, 3.4);
  c.lineTo(17.6, 3);
  c.lineTo(17, 4.2);
  c.lineTo(3, 7.4);
  c.fill();
  dot(c, look.dark, 18, 1.4, 2);
  if (falling) dot(c, look.belly, 3.4, -2, 3.4);
  dot(c, look.dark, 3.8, -1.8, falling ? 1.5 : 1.6);
}

export function CoyoteBufferSpecimen(props: SpecimenProps) {
  const copy = COPY[props.locale];
  const reduced = useReduced();
  /** Frames after the edge in which a jump still counts. */
  const [grace, setGrace] = useState(6);
  const lanes = useRef<[Runner, Runner]>([start(), start()]);
  const [still] = useState(stillLayer);
  const time = useRef({ carry: 0, pressed: false, playing: 0 });

  function lane(f: TimeFrame, runner: Runner, kind: boolean) {
    const { c, w, p } = f;
    const h = f.h / 2;
    const floor = h * FLOOR;
    const look = WORLD[props.theme];
    c.save();
    c.beginPath();
    c.rect(0, 0, w, h);
    c.clip();
    still(f, props.theme, w, h, (pen) => land(pen, w, h, look));
    if (kind) {
      // As if the ledge were this much longer: that is all the trick there is.
      c.fillStyle = p.accent;
      c.fillRect(xAt(EDGE) * w, floor, (xAt(EDGE + grace) - xAt(EDGE)) * w, h * LEDGE);
    }
    for (const [x, y] of runner.trail) dot(c, look.trail, x * w, floor + y * h, h * 0.008 + 0.6);
    if (runner.pressed) {
      c.strokeStyle = look.trail;
      c.lineWidth = Math.max(2, h * 0.009);
      c.beginPath();
      c.arc(runner.pressed[0] * w, floor + runner.pressed[1] * h, h * 0.034, 0, Math.PI * 2);
      c.stroke();
    }
    const size = Math.min(h / 114, w / 215);
    // Whoever is below the ground line stops at the far wall.
    const x = runner.y > 0 ? Math.min(xAt(runner.frame), FAR - (56 * size) / w) : xAt(runner.frame);
    c.translate(x * w, floor + runner.y * h);
    c.scale(size, size);
    coyote(c, look, runner);
    c.restore();
  }

  function draw(f: TimeFrame) {
    const t = time.current;
    if (!f.moving) lanes.current = [runTo(EDGE + 23, 0), runTo(EDGE + 23, grace)];
    t.carry += f.dt * 60;
    while (t.carry >= 1) {
      t.carry--;
      const [strict] = lanes.current;
      if (strict.frame >= FINISH) {
        lanes.current = [start(), start()];
        t.playing--;
      }
      // Left alone, the picture presses for you.
      const jump = t.pressed || (t.playing <= 0 && strict.frame === TOO_LATE);
      t.pressed = false;
      lanes.current.forEach((runner, i) => tick(runner, jump, i ? grace : 0));
    }
    lanes.current.forEach((runner, i) => {
      f.c.save();
      f.c.translate(0, (i * f.h) / 2);
      lane(f, runner, i === 1);
      f.c.restore();
    });
    f.c.fillStyle = f.p.bgCanvas;
    f.c.fillRect(0, f.h / 2 - 2, f.w, 4);
  }

  return (
    <TimeStage
      {...props}
      domain="gamefeel"
      phoneHeight={360}
      description={copy.say}
      draw={draw}
      press={
        reduced
          ? undefined
          : () => {
              time.current.pressed = true;
              // Two rounds without a press, and the picture goes back to playing by itself.
              time.current.playing = 3;
            }
      }
      overlay={
        <>
          <Pair locale={props.locale} stacked />
          {!reduced && <Caption>{copy.press}</Caption>}
          <Tuning>
            <Slider
              title={copy.window}
              min={0}
              max={12}
              value={grace}
              display={copy.seconds((grace / 60).toFixed(2))}
              set={setGrace}
            />
          </Tuning>
        </>
      }
    />
  );
}
