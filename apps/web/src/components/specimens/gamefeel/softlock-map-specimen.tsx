import { useMemo, useRef, useState } from 'react';
import { EN_PACK, getCachedLocalePack } from '@deepvocab/core/i18n/loader';
import type { SpecimenProps } from '@/components/specimens/types';
import { clamp, type Pen } from '../shared/canvas-kit';
import { Segments } from '../shared/controls';
import { DragKeys } from '../shared/drag-keys';
import { Caption } from '../shared/slots';
import { lerp, mix, stream } from '../shared/time-kit';
import { TimeStage, type StageCopy, type TimeFrame } from '../shared/time-stage';
import {
  buildLevel,
  cellAt,
  KEY,
  NARROW,
  nearest,
  route,
  stranded,
  WIDE,
  xOf,
  yOf,
  type Cell,
  type Ladder,
  type Level,
} from './softlock-map';

interface Copy {
  hint: string;
  say: string;
}

const COPY: StageCopy<Copy> = {
  en: {
    hint: 'Drag the key. Orange is where you can’t win.',
    say: 'A cave level seen from the side. A player has dropped to a locked door and the key is up on a ledge. Everywhere without a way to win is painted orange.',
  },
  zh: {
    hint: '拖动钥匙。橙色的地方再也赢不了。',
    say: '洞穴关卡侧视图。玩家掉到一扇锁着的门前，钥匙却在上面的平台上。再也赢不了的地方都涂成橙色。',
  },
  ja: {
    hint: '鍵を動かしてみよう。オレンジの場所からは勝てない。',
    say: '横から見た洞窟ステージ。プレイヤーは鍵のかかった扉の前まで落ちてしまい、鍵は上の段にある。もう勝てない場所はオレンジ色。',
  },
  es: {
    hint: 'Arrastra la llave. Desde lo naranja no se puede ganar.',
    say: 'Una cueva vista de lado. El jugador ha caído hasta una puerta cerrada y la llave está arriba, en una repisa. En naranja, todos los sitios desde los que ya no se puede ganar.',
  },
  ko: {
    hint: '열쇠를 끌어 보세요. 주황색에서는 이길 수 없어요.',
    say: '옆에서 본 동굴 레벨. 플레이어는 잠긴 문 앞까지 떨어졌고 열쇠는 위쪽 턱에 있다. 더는 이길 수 없는 곳은 모두 주황색이다.',
  },
  fr: {
    hint: 'Déplace la clé. Depuis l’orange, impossible de gagner.',
    say: 'Une grotte vue de côté. Le joueur est tombé devant une porte verrouillée et la clé est restée en haut, sur une corniche. En orange, tous les endroits d’où l’on ne peut plus gagner.',
  },
  de: {
    hint: 'Zieh den Schlüssel. Von Orange aus gewinnst du nicht mehr.',
    say: 'Eine Höhle von der Seite. Die Spielfigur ist vor eine verschlossene Tür gefallen, der Schlüssel liegt oben auf einem Absatz. Orange sind alle Stellen, von denen man nicht mehr gewinnen kann.',
  },
  ru: {
    hint: 'Перетащи ключ. Из оранжевого уже не выиграть.',
    say: 'Пещера в разрезе. Игрок спрыгнул к запертой двери, а ключ остался наверху, на уступе. Оранжевым закрашены все места, откуда уже не выиграть.',
  },
};

interface Runner {
  from: Cell;
  to: Cell;
  /** 0–1 along the current move. */
  t: number;
  hasKey: boolean;
  /** Has been to the door and found it locked. */
  knows: boolean;
  /** Where they are heading without the key: to look at it, or back to the door. */
  goal?: Cell;
  facing: number;
  walked: number;
  wait: number;
  /** Seconds left of the current jump on the spot, and jumps still to try. */
  hop: number;
  hops: number;
  /** Seconds since getting out. */
  out: number;
}

const spawn = (level: Level): Runner => ({
  from: level.start,
  to: level.start,
  t: 1,
  hasKey: false,
  knows: false,
  facing: 1,
  walked: 0,
  wait: 0.7,
  hop: 0,
  hops: 0,
  out: 0,
});

const HOP = 0.42;
/** Seconds one move takes. Falling follows t = √(2d/g). */
function moveTime(from: Cell, to: Cell) {
  const drop = yOf(to) - yOf(from);
  if (xOf(from) === xOf(to)) return 0.24;
  return drop > 1 ? 0.14 + Math.sqrt((2 * drop) / 34) : drop < 0 ? 0.26 : 0.17;
}

function place(r: Runner): { x: number; y: number; air: boolean } {
  const x0 = xOf(r.from);
  const y0 = yOf(r.from);
  const x1 = xOf(r.to);
  const y1 = yOf(r.to);
  const drop = y1 - y0;
  if (x0 !== x1 && drop > 1) {
    const clock = r.t * moveTime(r.from, r.to);
    const step = Math.min(1, clock / 0.14);
    const fall = Math.max(0, clock - 0.14);
    return { x: lerp(x0, x1, step), y: Math.min(y1, y0 + 17 * fall * fall), air: fall > 0 };
  }
  const climb = x0 !== x1 && drop < 0 ? Math.sin(Math.PI * r.t) * 0.35 : 0;
  const jump = r.hop > 0 ? Math.sin((Math.PI * r.hop) / HOP) * 0.8 : 0;
  return { x: lerp(x0, x1, r.t), y: lerp(y0, y1, r.t) - climb - jump, air: jump > 0.05 };
}

/** One step of somebody who tries the door, learns what it needs, and goes after the key (none while it is in a hand). */
function play(r: Runner, dt: number, level: Level, key: Cell, loose: boolean) {
  if (r.out > 0) {
    r.out += dt;
    return;
  }
  if (r.wait > 0) {
    r.wait -= dt;
    return;
  }
  if (r.hop > 0) {
    r.hop = Math.max(0, r.hop - dt);
    if (!r.hop) r.wait = r.hops ? 0.12 : 0.6;
    return;
  }
  if (r.t < 1) {
    r.t = Math.min(1, r.t + dt / moveTime(r.from, r.to));
    if (xOf(r.from) !== xOf(r.to)) r.walked += dt;
    if (r.t < 1) return;
  }
  // Not only at the end of a step: the key may be put down where they stand.
  if (r.to === key && loose && !r.hasKey) {
    r.hasKey = true;
    r.wait = 0.3;
    return;
  }
  if (r.to === level.exit) {
    if (r.hasKey) {
      r.out = dt;
      return;
    }
    if (!r.knows || r.goal === level.exit) {
      r.knows = true;
      r.goal = undefined;
      r.wait = 1;
      return;
    }
  }
  let next: Cell | undefined;
  if (r.hasKey || !r.knows) [next] = route(level, r.to, level.exit);
  else {
    [next] = route(level, r.to, key);
    if (next === undefined) {
      // No way to it. Get as close as possible, jump for it, and go back to try the door again.
      r.goal ??= nearest(level, r.to, key);
      if (r.hops) {
        r.hops--;
        r.hop = HOP;
        r.facing = Math.sign(xOf(key) - xOf(r.to)) || r.facing;
        if (!r.hops) r.goal = level.exit;
        return;
      }
      if (r.goal === r.to) {
        r.hops = 3;
        return;
      }
      [next] = route(level, r.to, r.goal);
    } else r.goal = undefined;
  }
  if (next === undefined) return;
  r.facing = Math.sign(xOf(next) - xOf(r.to)) || r.facing;
  r.from = r.to;
  r.to = next;
  r.t = 0;
}

type Corner = readonly [number, number];

/** The edge of the cave as closed loops of corners, in cells, with the rock on the left hand. */
function outline(level: Level): Corner[][] {
  const next = new Map<string, Corner>();
  const id = ([x, y]: Corner) => `${x},${y}`;
  for (const cell of level.landing.keys()) {
    const x = xOf(cell);
    const y = yOf(cell);
    if (level.isRock(x, y - 1)) next.set(id([x, y]), [x + 1, y]);
    if (level.isRock(x + 1, y)) next.set(id([x + 1, y]), [x + 1, y + 1]);
    if (level.isRock(x, y + 1)) next.set(id([x + 1, y + 1]), [x, y + 1]);
    if (level.isRock(x - 1, y)) next.set(id([x, y + 1]), [x, y]);
  }
  const loops: Corner[][] = [];
  while (next.size) {
    const loop: Corner[] = [];
    const [first] = next.keys();
    let at = first?.split(',').map(Number) as unknown as Corner | undefined;
    while (at) {
      const to = next.get(id(at));
      next.delete(id(at));
      if (to) loop.push(at);
      at = to;
    }
    loops.push(
      loop.filter(([x, y], i) => {
        const a = loop[(i + loop.length - 1) % loop.length] ?? [0, 0];
        const b = loop[(i + 1) % loop.length] ?? [0, 0];
        return !(a[0] === x && b[0] === x) && !(a[1] === y && b[1] === y);
      }),
    );
  }
  return loops;
}

/** Runs of floor: the cell they start in and how long they are. */
function floors(level: Level): [number, number, number][] {
  const out: [number, number, number][] = [];
  for (const cell of level.landing.keys()) {
    const [x, y] = [xOf(cell), yOf(cell) + 1];
    if (!level.isRock(x, y)) continue;
    const last = out.at(-1);
    if (last && last[1] === y && last[0] + last[2] === x) last[2]++;
    else out.push([x, y, 1]);
  }
  return out;
}

/** The cave with its corners worn round. */
function cave(level: Level): Path2D {
  const path = new Path2D();
  for (const loop of outline(level)) {
    loop.forEach((corner, i) => {
      const before = loop[(i + loop.length - 1) % loop.length] ?? corner;
      const after = loop[(i + 1) % loop.length] ?? corner;
      if (!i) path.moveTo((before[0] + corner[0]) / 2, (before[1] + corner[1]) / 2);
      path.arcTo(...corner, (corner[0] + after[0]) / 2, (corner[1] + after[1]) / 2, 0.26);
    });
    path.closePath();
  }
  return path;
}

const PLANS = [WIDE, NARROW].map((plan) => {
  const closed = buildLevel(plan, false);
  return { plan, levels: [closed, buildLevel(plan, true)] as const };
});

function layout(w: number, h: number) {
  const which = w / h > 1.7 ? 0 : 1;
  const { cols, rows } = (PLANS[which] ?? PLANS[0])?.levels[0] ?? { cols: 1, rows: 1 };
  // The rock runs on past the level, so it may be cut at the top and at the sides.
  // Whole pixels, so neighbouring tints meet without a seam.
  const cell = Math.ceil(Math.min(w / (cols - 1), h / (rows - 0.9)));
  const x0 = Math.round((w - cell * cols) / 2);
  return { which, cell, x0, y0: Math.round(h - cell * (rows - 0.35)), cols, rows };
}

export function SoftlockMapSpecimen(props: SpecimenProps) {
  const copy = COPY[props.locale];
  const scene = (getCachedLocalePack(props.locale) ?? EN_PACK).ui.scene;
  const [open, setOpen] = useState(false);
  const [keys, setKeys] = useState<readonly Cell[]>(() => PLANS.map(() => cellAt(KEY.x, KEY.y)));
  const worlds = useMemo(
    () =>
      PLANS.map(({ plan, levels }, i) => {
        const level = levels[open ? 1 : 0];
        const key = keys[i] ?? level.start;
        return { plan, level, key, doomed: stranded(level, key) };
      }),
    [open, keys],
  );
  const shapes = useRef<Path2D[]>(undefined);
  const runner = useRef<Runner>(undefined);
  const which = useRef(-1);
  const tint = useRef(new Map<Cell, number>());
  const shown = useRef({ x: 0, y: 0, ladder: 0 });
  const clock = useRef(0);
  const held = useRef(false);
  const [focus, setFocus] = useState(false);

  function draw(f: TimeFrame) {
    const { c, w, h, p, dt, dark } = f;
    const l = layout(w, h);
    const { cell, x0, y0 } = l;
    const world = worlds[l.which];
    if (!world) return false;
    const { level, key, doomed, plan } = world;
    const s = shown.current;
    if (which.current !== l.which) {
      which.current = l.which;
      queueMicrotask(() => setPlan(l.which));
      runner.current = undefined;
      tint.current.clear();
      Object.assign(s, { x: xOf(key), y: yOf(key), ladder: open ? 1 : 0 });
    }
    const r = (runner.current ??= spawn(level));
    clock.current += dt;
    if (f.moving) {
      play(r, dt, level, key, !held.current);
      if (r.out > 2.2) runner.current = spawn(level);
    } else if (!r.knows) Object.assign(r, { from: level.exit, to: level.exit, knows: true });

    const X = (x: number) => x0 + x * cell;
    const Y = (y: number) => y0 + y * cell;
    const inCells = (paint: () => void) => {
      c.save();
      c.translate(x0, y0);
      c.scale(cell, cell);
      paint();
      c.restore();
    };
    const rock = dark ? '#2b2e35' : '#45474e';
    const air = dark ? '#0d0f12' : '#f1f0ea';
    const shape = (shapes.current ??= PLANS.map(({ levels }) => cave(levels[0])))[l.which];
    if (!shape) return false;
    c.fillStyle = rock;
    c.fillRect(0, 0, w, h);
    inCells(() => {
      // Stones in the rock, the same ones every time.
      const random = stream(11);
      for (let i = 0; i < 90; i++) {
        const u = random() * (l.cols + 6) - 3;
        const v = random() * l.rows;
        const wide = 0.3 + random() * 0.55;
        c.fillStyle = mix(rock, random() < 0.5 ? '#000000' : '#ffffff', 0.05 + random() * 0.05);
        c.beginPath();
        c.roundRect(u, v, wide, wide * 0.62, 0.12);
        c.fill();
      }
      c.fillStyle = air;
      c.fill(shape);
    });

    // From here on inside the cave.
    c.save();
    c.translate(x0, y0);
    c.scale(cell, cell);
    c.clip(shape);
    // Any point in the air belongs to the floor you would land on.
    const ease = f.moving ? 1 - Math.exp(-dt * 7) : 1;
    let settling = false;
    for (const [spot, floor] of level.landing) {
      const goal = doomed.has(floor) ? 1 : 0;
      const now = tint.current.get(spot) ?? goal;
      const next = Math.abs(goal - now) < 0.01 ? goal : lerp(now, goal, ease);
      if (next !== goal) settling = true;
      tint.current.set(spot, next);
      if (!next) continue;
      c.fillStyle = mix(air, p.accent, next * 0.85);
      // Into the worn corners of the rock as well.
      const [x, y] = [xOf(spot), yOf(spot)];
      const [a, b, d, e] = [
        [x - 1, y],
        [x + 1, y],
        [x, y - 1],
        [x, y + 1],
      ].map(([u = 0, v = 0]) => (level.isRock(u, v) ? 0.3 : 0)) as [number, number, number, number];
      c.fillRect(x - a, y - d, 1 + a + b, 1 + d + e);
    }
    // The back wall: pillars far behind.
    const random = stream(5);
    c.fillStyle = dark ? 'rgb(255 255 255 / 4%)' : 'rgb(0 0 0 / 6%)';
    for (let u = 0; u < l.cols; u += 1.5 + random() * 1.6) {
      const thick = 0.5 + random() * 1.1;
      c.beginPath();
      c.moveTo(u - thick * 0.35, 0);
      c.quadraticCurveTo(u + thick * 0.3, l.rows * 0.5, u - thick * 0.2, l.rows);
      c.lineTo(u + thick * 1.2, l.rows);
      c.quadraticCurveTo(u + thick * 0.7, l.rows * 0.5, u + thick * 1.35, 0);
      c.fill();
    }
    c.restore();
    // Worn stone on every floor.
    c.fillStyle = mix(rock, dark ? p.inkPrimary : '#000000', 0.3);
    for (const [x, y, long] of floors(level)) {
      c.beginPath();
      c.roundRect(X(x + 0.06), Y(y), (long - 0.12) * cell, cell * 0.13, cell * 0.065);
      c.fill();
    }

    const wood = mix(air, p.inkPrimary, dark ? 0.62 : 0.72);
    const ladder = (at: Ladder, grown: number, color: string) => {
      const foot = Y(at.bottom + 1);
      const top = lerp(foot, Y(at.top + 1) - cell * 0.3, grown);
      const [a, b] = [X(at.x + 0.22), X(at.x + 0.78)];
      c.strokeStyle = color;
      c.lineWidth = cell * 0.09;
      c.lineCap = 'round';
      c.beginPath();
      for (const x of [a, b]) {
        c.moveTo(x, top);
        c.lineTo(x, foot);
      }
      for (let y = foot - cell * 0.24; y > top + 2; y -= cell * 0.31) {
        c.moveTo(a, y);
        c.lineTo(b, y);
      }
      c.stroke();
    };
    ladder(plan.loft, 1, wood);
    s.ladder = f.moving ? clamp(s.ladder + (open ? dt : -dt) * 2.2) : open ? 1 : 0;
    if (s.ladder > 0.02) ladder(plan.wayBack, s.ladder, p.inkPrimary);

    door(c, X(xOf(level.exit) + 0.5), Y(yOf(level.exit) + 1), cell, {
      open: r.out ? clamp(r.out * 3) : 0,
      wood,
      dark: air,
      light: p.bgControl,
    });

    const follow = f.moving ? 1 - Math.exp(-dt * 22) : 1;
    s.x = lerp(s.x, xOf(key), follow);
    s.y = lerp(s.y, yOf(key), follow);
    const float = Math.sin(clock.current * 2.4) * cell * 0.05;
    if (!r.hasKey) drawKey(c, X(s.x + 0.5), Y(s.y + 0.36) + float, cell * 0.62, p.inkPrimary);
    if (focus) {
      c.strokeStyle = p.inkPrimary;
      c.lineWidth = 3;
      c.beginPath();
      c.arc(X(s.x + 0.5), Y(s.y + 0.36), cell * 0.95, 0, Math.PI * 2);
      c.stroke();
    }

    const at = place(r);
    const x = X(at.x + 0.5) + (r.out ? clamp((r.out - 0.4) * 2) * cell * 0.1 : 0);
    const feet = Y(at.y + 1);
    c.globalAlpha = r.out ? clamp(1.9 - r.out * 1.6) : 1;
    drawRunner(c, x, feet, cell * 1.36, {
      facing: r.facing,
      phase: r.wait > 0 || r.hop > 0 || !f.moving ? 0 : r.walked * 15,
      air: at.air,
      climbing: xOf(r.from) === xOf(r.to) && r.t < 1,
      ink: p.inkPrimary,
      paper: air,
    });
    if (r.hasKey) drawKey(c, x, feet - cell * 1.72, cell * 0.42, p.inkPrimary);
    c.globalAlpha = 1;
    // What they have learned at the door.
    if (r.knows && !r.hasKey) {
      const room = xOf(level.exit) - at.x < 1.5 ? -1 : 1;
      thought(c, x + room * cell * 1.02, feet - cell * 1.62, cell, room, p.inkPrimary);
      drawKey(c, x + room * cell * 1.02, feet - cell * 1.62, cell * 0.4, p.bgControl);
    }
    return settling;
  }

  /** Puts the key down on another floor of plan `i`, and out of the pocket of whoever had it. */
  function put(i: number, floor: Cell) {
    setKeys(keys.map((old, k) => (k === i ? floor : old)));
    const r = runner.current;
    if (r) Object.assign(r, { hasKey: false, goal: undefined, hops: 0 });
  }
  // Every place for the key, row by row, for the arrow keys.
  const [plan, setPlan] = useState(0);
  const world = worlds[plan];
  const spots = world
    ? [...new Set(world.level.landing.values())]
        .filter((cell) => cell !== world.level.exit)
        .sort((a, b) => a - b)
    : [];

  return (
    <TimeStage
      {...props}
      domain="gamefeel"
      axis="both"
      phoneHeight={330}
      description={copy.say}
      draw={draw}
      hover={(x, y, w, h) => {
        const l = layout(w, h);
        const key = keys[l.which] ?? 0;
        const near = Math.hypot(
          x - l.x0 - (xOf(key) + 0.5) * l.cell,
          y - l.y0 - (yOf(key) + 0.5) * l.cell,
        );
        return near < l.cell ? 'grab' : 'default';
      }}
      drag={({ x, y, w, h, phase, touch }) => {
        const l = layout(w, h);
        const world = worlds[l.which];
        if (!world || phase === 'up') {
          held.current = false;
          return true;
        }
        const { level, key } = world;
        const u = (x - l.x0) / l.cell;
        // On touch the finger hides the key, so it hangs a little above it.
        const v = (y - l.y0) / l.cell - (touch && phase === 'move' ? 0.5 : 0);
        if (phase === 'down') {
          held.current = Math.hypot(u - xOf(key) - 0.5, v - yOf(key) - 0.5) < 1.3;
          return held.current;
        }
        const floor = level.landing.get(cellAt(Math.floor(u), Math.floor(v)));
        if (floor === undefined || floor === key || floor === level.exit) return true;
        put(l.which, floor);
        return true;
      }}
    >
      <Segments
        items={[scene.before, scene.after]}
        value={open ? 1 : 0}
        set={(index) => {
          setOpen(index === 1);
          if (index) return;
          // Whoever is on a ladder that goes away starts over, and a key on it falls down.
          runner.current = undefined;
          setKeys(keys.map((key, i) => PLANS[i]?.levels[0].landing.get(key) ?? key));
        }}
      />
      <Caption>{copy.hint}</Caption>
      <DragKeys
        title={copy.hint}
        value={Math.max(0, spots.indexOf(world?.key ?? 0)) / (spots.length - 1)}
        step={1 / (spots.length - 1)}
        set={(value) => {
          const floor = spots[Math.round(value * (spots.length - 1))];
          if (floor !== undefined) put(plan, floor);
        }}
        focus={setFocus}
      />
    </TimeStage>
  );
}

function drawKey(c: Pen, x: number, y: number, r: number, color: string) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.5);
  c.strokeStyle = color;
  c.lineCap = 'butt';
  c.lineJoin = 'round';
  c.lineWidth = r * 0.32;
  c.beginPath();
  c.arc(-r * 0.62, 0, r * 0.4, 0, Math.PI * 2);
  c.moveTo(-r * 0.24, 0);
  c.lineTo(r * 1.06, 0);
  c.moveTo(r * 0.5, 0);
  c.lineTo(r * 0.5, r * 0.5);
  c.moveTo(r * 0.92, -r * 0.16);
  c.lineTo(r * 0.92, r * 0.58);
  c.stroke();
  c.restore();
}

/** A thought bubble, with its trail leading back to the head. */
function thought(c: Pen, x: number, y: number, cell: number, side: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, cell * 0.66, cell * 0.5, 0, 0, Math.PI * 2);
  for (const [u, v, r] of [
    [-0.56, 0.5, 0.12],
    [-0.74, 0.66, 0.07],
  ] as const) {
    c.moveTo(x + side * u * cell + r * cell, y + v * cell);
    c.arc(x + side * u * cell, y + v * cell, r * cell, 0, Math.PI * 2);
  }
  c.fill();
}

interface DoorLook {
  /** 0 shut, 1 wide open. */
  open: number;
  wood: string;
  dark: string;
  light: string;
}

function door(c: Pen, x: number, foot: number, cell: number, look: DoorLook) {
  const [w, h] = [cell * 1.06, cell * 1.82];
  const arch = (grow: number) => {
    c.beginPath();
    c.roundRect(x - w / 2 - grow, foot - h - grow, w + grow * 2, h + grow, [
      w / 2 + grow,
      w / 2 + grow,
      0,
      0,
    ]);
  };
  c.fillStyle = mix(look.wood, look.dark, 0.45);
  arch(cell * 0.12);
  c.fill();
  c.fillStyle = look.light;
  arch(0);
  c.fill();
  c.save();
  arch(0);
  c.clip();
  // The leaf swings away, so it gets narrow.
  c.translate(x - w / 2, 0);
  c.scale(1 - look.open * 0.86, 1);
  c.fillStyle = look.wood;
  c.fillRect(0, foot - h, w, h);
  c.fillStyle = mix(look.wood, look.dark, 0.3);
  for (const at of [0.25, 0.5, 0.75]) c.fillRect(w * at - cell * 0.015, foot - h, cell * 0.03, h);
  for (const at of [0.3, 0.8]) c.fillRect(0, foot - h * at, w, cell * 0.1);
  c.fillStyle = look.dark;
  c.beginPath();
  c.arc(w * 0.5, foot - h * 0.56, cell * 0.17, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.moveTo(w * 0.5, foot - h * 0.6);
  c.lineTo(w * 0.5 + cell * 0.17, foot - h * 0.28);
  c.lineTo(w * 0.5 - cell * 0.17, foot - h * 0.28);
  c.fill();
  c.restore();
}

interface RunnerPose {
  facing: number;
  phase: number;
  air: boolean;
  climbing: boolean;
  ink: string;
  paper: string;
}

/** `u` is how tall they are. */
function drawRunner(c: Pen, x: number, feet: number, u: number, pose: RunnerPose) {
  const swing = pose.air ? 0.5 : Math.sin(pose.phase) * 0.62;
  const bob = Math.abs(Math.cos(pose.phase)) * u * 0.03;
  c.save();
  c.translate(x, feet - bob);
  c.scale(pose.facing, 1);
  c.strokeStyle = pose.ink;
  c.fillStyle = pose.ink;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const limb = (
    ax: number,
    ay: number,
    angle: number,
    length: number,
    bend: number,
    width: number,
  ) => {
    const kx = ax + Math.sin(angle) * length * 0.5;
    const ky = ay + Math.cos(angle) * length * 0.5;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(ax, ay);
    c.lineTo(kx, ky);
    c.lineTo(
      kx + Math.sin(angle - bend) * length * 0.5,
      ky + Math.cos(angle - bend) * length * 0.5,
    );
    c.stroke();
  };
  const hip = -u * 0.33;
  limb(0, hip, swing, u * 0.31, Math.max(0, -swing) * 1.6, u * 0.12);
  limb(0, hip, -swing, u * 0.31, Math.max(0, swing) * 1.6, u * 0.12);
  const up = pose.air || pose.climbing;
  limb(u * 0.01, -u * 0.58, up ? 2.5 : -swing * 1.1, u * 0.3, -0.7, u * 0.085);
  limb(u * 0.01, -u * 0.58, up ? -2.2 : swing * 1.1, u * 0.3, -0.7, u * 0.085);
  c.lineWidth = u * 0.24;
  c.beginPath();
  c.moveTo(0, hip);
  c.lineTo(u * 0.02, -u * 0.52);
  c.stroke();
  c.beginPath();
  c.arc(u * 0.04, -u * 0.81, u * 0.175, 0, Math.PI * 2);
  c.fill();
  // A cap with a peak, so it is clear which way they look.
  c.beginPath();
  c.moveTo(-u * 0.17, -u * 0.87);
  c.bezierCurveTo(-u * 0.17, -u * 1.05, u * 0.22, -u * 1.05, u * 0.23, -u * 0.885);
  c.lineTo(u * 0.36, -u * 0.865);
  c.lineTo(u * 0.35, -u * 0.83);
  c.lineTo(-u * 0.17, -u * 0.83);
  c.fill();
  c.fillStyle = pose.paper;
  c.beginPath();
  c.ellipse(u * 0.13, -u * 0.77, u * 0.022, u * 0.034, 0, 0, Math.PI * 2);
  c.fill();
  c.fillRect(-u * 0.145, -u * 0.842, u * 0.36, u * 0.018);
  c.restore();
}
