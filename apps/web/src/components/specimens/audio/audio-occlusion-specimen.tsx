import { useRef, useState } from 'react';
import { EN_PACK, getCachedLocalePack } from '@deepvocab/core/i18n/loader';
import type { SpecimenProps } from '@/components/specimens/types';
import { clamp, type Pen } from '../shared/canvas-kit';
import { Segments } from '../shared/controls';
import { Caption } from '../shared/slots';
import { lerp, mix, smooth } from '../shared/time-kit';
import { TimeStage, type StageCopy, type TimeFrame } from '../shared/time-stage';
import { DragKeys } from '../shared/drag-keys';
import { ListenButton } from './listen';
import { useSound, useTurn } from './sound';
import { bands, BASS, cutoff, neighbour, passes, TREBLE, type Neighbour } from './occlusion';
import { EAR, sitter, tones, type Look } from './people';

interface Copy {
  hint: string;
  wall: string;
  say: string;
}

const COPY: StageCopy<Copy> = {
  en: {
    hint: 'Drag the wall up and down.',
    wall: 'Wall',
    say: 'A loudspeaker plays in one room, someone reads in the next. Thick lines are the bass and thin lines the high notes. Behind the wall only the thick lines are left.',
  },
  ru: {
    hint: 'Потяни стену вверх или вниз.',
    wall: 'Стена',
    say: 'В одной комнате играет колонка, в соседней кто-то читает. Толстые линии — это басы, тонкие — высокие ноты. За стеной остаются только толстые.',
  },
  zh: {
    hint: '上下拖动这面墙。',
    wall: '墙',
    say: '一个房间里音箱在放音乐，隔壁有人在看书。粗线是低音，细线是高音。墙后面只剩下粗线。',
  },
  ja: {
    hint: '壁を上下にドラッグ。',
    wall: '壁',
    say: '片方の部屋でスピーカーが鳴り、隣の部屋で人が本を読んでいる。太い線は低音、細い線は高音。壁の向こうには太い線だけが残る。',
  },
  es: {
    hint: 'Arrastra la pared arriba o abajo.',
    wall: 'Pared',
    say: 'Un altavoz suena en una habitación y alguien lee en la de al lado. Las líneas gruesas son los graves y las finas los agudos. Tras la pared solo quedan las gruesas.',
  },
  ko: {
    hint: '벽을 위아래로 끌어 보세요.',
    wall: '벽',
    say: '한 방에서 스피커가 울리고 옆방에서 누군가 책을 읽는다. 굵은 선은 저음, 가는 선은 고음이다. 벽 뒤에는 굵은 선만 남는다.',
  },
  fr: {
    hint: 'Fais glisser le mur de haut en bas.',
    wall: 'Mur',
    say: 'Une enceinte joue dans une pièce, quelqu’un lit dans la pièce voisine. Les traits épais sont les basses, les traits fins les aigus. Derrière le mur, il ne reste que les épais.',
  },
  de: {
    hint: 'Zieh die Wand hoch oder runter.',
    wall: 'Wand',
    say: 'In einem Zimmer spielt eine Box, im nächsten liest jemand. Dicke Linien sind die Bässe, dünne die hohen Töne. Hinter der Wand bleiben nur die dicken übrig.',
  },
};

/** How far the sound travels in a second, as a share of the stage width. */
const SPEED = 0.2;
/** Half the width of the soft edge of the wall's shadow, in radians. */
const EDGE = 0.07;
const STEPS = 9;

/** The scene, in pixels. `down` is 1 with the wall on the floor. */
function plan(w: number, h: number, down: number) {
  const floor = h * 0.9;
  const tall = Math.min(h * 0.7, w * 0.5);
  const x = Math.max(w * 0.13, tall * 0.32);
  const y = floor - tall * 0.36;
  const seat = w < 620 ? w * 0.8 : w * 0.79;
  const wall = { x: w * 0.43, wide: Math.max(26, w * 0.055), foot: lerp(h * 0.1, floor, down) };
  // The ray that just clears the foot of the wall.
  const edge = Math.atan2(wall.foot - y, (wall.foot > y ? wall.x : wall.x + wall.wide) - x);
  const ear = Math.atan2(floor - tall * EAR[1] - y, seat + tall * EAR[0] - x);
  return { floor, tall, x, y, seat, wall, edge, ear };
}

/** How much of the wall stands in the way of the ray at `angle`, 0 to 1. */
const shade = (edge: number, angle: number) => smooth(clamp((edge - angle) / EDGE / 2 + 0.5));

export function AudioOcclusionSpecimen(props: SpecimenProps) {
  const copy = COPY[props.locale];
  const scene = (getCachedLocalePack(props.locale) ?? EN_PACK).ui.scene;
  const { on, set, step } = useTurn(1.8, 0.7);
  const [down, setDown] = useState(1);
  const [focus, setFocus] = useState(false);
  const block = useRef(1);
  const { sound, failed, toggle } = useSound<Neighbour>(
    () => neighbour(block.current, on === 1),
    props.paused,
  );
  const live = useRef({
    t: 4,
    /** What the player was last told, and which player. */
    sent: '',
    to: null as Neighbour | null,
  });
  const grab = useRef<number | null>(null);

  function draw(f: TimeFrame) {
    const { c, w, h, p, dt, dark } = f;
    const s = live.current;
    const muffle = smooth(step(f));
    s.t += dt;
    const at = plan(w, h, down);
    block.current = shade(at.edge, at.ear);
    const key = `${block.current.toFixed(2)} ${on}`;
    if (sound && (s.sent !== key || s.to !== sound)) {
      s.sent = key;
      s.to = sound;
      sound.wall(block.current, on === 1);
    }
    const look = tones(p, dark);
    const { x, y, floor, tall, wall } = at;

    c.fillStyle = mix(p.bgCanvas, p.inkPrimary, dark ? 0.1 : 0.08);
    c.fillRect(0, floor, w, h - floor);

    // Every line left the speaker some time ago and is as strong as the music was then.
    const time = sound ? sound.clock() : s.t;
    const { low, high } = bands();
    const travel = SPEED * w;
    const far = Math.hypot(w - x, h);
    const through = (note: number, amount: number) =>
      lerp(1 - 0.35 * amount, passes(note, cutoff(amount)), muffle);
    const rings = (
      gap: number,
      note: number,
      strength: (seconds: number) => number,
      thick: number,
      color: string,
      from: number,
      to: number,
      amount: number,
    ) => {
      const share = through(note, amount);
      c.strokeStyle = color;
      const every = gap / travel;
      for (let n = Math.floor(time / every); ; n--) {
        const r = (time - n * every) * travel + tall * 0.2;
        if (r > far) break;
        const v = strength(n * every) * share;
        if (v < 0.04) continue;
        c.globalAlpha = Math.min(1, v * 3) * (1 - 0.35 * (r / far));
        c.lineWidth = Math.max(0.5, thick * v);
        c.beginPath();
        c.arc(x, y, r, from, to);
        c.stroke();
      }
    };
    const both = (from: number, to: number, amount: number) => {
      const fine = clamp(w / 150, 5, 11);
      rings(fine, TREBLE, high, fine * 0.42, p.inkPrimary, from, to, amount);
      const beat = travel * 0.3125;
      rings(beat, BASS, low, beat * 0.34, p.accent, from, to, amount);
    };
    const inside = (left: number, right: number, paint: () => void) => {
      c.save();
      c.beginPath();
      c.rect(left, 0, right - left, floor);
      c.clip();
      paint();
      c.restore();
    };
    inside(0, wall.x + 1, () => both(-Math.PI, Math.PI, 0));
    inside(wall.x + 1, w, () => {
      const [first, last] = [at.edge - EDGE, at.edge + EDGE];
      both(-1.5, Math.min(first, 1.5), 1);
      if (at.wall.foot < floor - 1)
        for (let i = 0; i < STEPS; i++) {
          const a = lerp(first, last, i / STEPS);
          const b = lerp(first, last, (i + 1) / STEPS);
          both(a, b, shade(at.edge, (a + b) / 2));
        }
      if (last < 1.5) both(last, 1.5, 0);
    });

    speaker(c, x, floor, tall, low(time), look, p.accent);
    sitter(c, at.seat, floor, tall, look);
    bricks(c, wall.x, wall.wide, wall.foot, h, look, focus ? p.accent : '');
  }

  const over = (x: number, y: number, w: number, h: number) => {
    const { wall } = plan(w, h, down);
    return x > wall.x - 24 && x < wall.x + wall.wide + 24 && y < wall.foot + 40;
  };

  return (
    <TimeStage
      {...props}
      domain="audio"
      phoneHeight={300}
      description={copy.say}
      draw={draw}
      axis="both"
      hover={(x, y, w, h) => (over(x, y, w, h) ? 'ns-resize' : 'default')}
      drag={({ x, y, w, h, phase }) => {
        if (phase === 'down') {
          if (!over(x, y, w, h)) return false;
          grab.current = y - plan(w, h, down).wall.foot;
        }
        if (grab.current !== null) setDown(clamp((y - grab.current - h * 0.1) / (h * 0.8)));
        if (phase === 'up') grab.current = null;
        return true;
      }}
    >
      <Caption>{copy.hint}</Caption>
      <ListenButton locale={props.locale} playing={!!sound} failed={failed} toggle={toggle} />
      <Segments items={[scene.before, scene.after]} value={on} set={set} />
      <DragKeys title={copy.wall} value={down} set={setDown} focus={setFocus} />
    </TimeStage>
  );
}

/** A party loudspeaker. The big cone jumps with the bass. */
function speaker(
  c: Pen,
  x: number,
  floor: number,
  tall: number,
  kick: number,
  look: Look,
  accent: string,
) {
  const u = tall / 100;
  c.save();
  c.translate(x, floor);
  c.scale(u, u);
  c.fillStyle = look.ink;
  c.beginPath();
  c.roundRect(-27, -97, 54, 95, 5);
  c.fill();
  c.fillRect(-21, -4, 8, 4);
  c.fillRect(13, -4, 8, 4);
  const cone = (y: number, r: number, push: number) => {
    for (const [color, size] of [
      [look.paper, r],
      [look.hair, r * (0.86 + 0.06 * push)],
      [accent, r * (0.36 + 0.12 * push)],
    ] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(0, y, size, 0, Math.PI * 2);
      c.fill();
    }
  };
  cone(-34, 22, kick);
  cone(-77, 11.5, kick * 0.5);
  c.restore();
}

/** The wall in section, hanging from the ceiling down to `foot`. */
function bricks(
  c: Pen,
  x: number,
  wide: number,
  foot: number,
  h: number,
  look: Look,
  ring: string,
) {
  c.fillStyle = look.paper;
  c.fillRect(x - 3, 0, wide + 6, foot);
  c.save();
  c.beginPath();
  c.rect(x, 0, wide, foot);
  c.clip();
  const tall = h * 0.062;
  const gap = Math.max(2, h * 0.006);
  c.fillStyle = look.hair;
  for (let i = 0; foot - i * tall > 0; i++) {
    const y = foot - (i + 1) * tall;
    const joint = x + wide * (i % 2 ? 0.34 : 0.66);
    c.fillRect(x, y + gap, joint - gap / 2 - x, tall - gap);
    c.fillRect(joint + gap / 2, y + gap, x + wide - joint, tall - gap);
  }
  c.restore();
  if (!ring) return;
  c.strokeStyle = ring;
  c.lineWidth = 3;
  c.strokeRect(x - 5, -5, wide + 10, foot + 9);
}
