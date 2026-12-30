import { useMemo, useRef, useState } from 'react';
import { EN_PACK, getCachedLocalePack } from '@deepvocab/core/i18n/loader';
import type { SpecimenProps } from '@/components/specimens/types';
import { Segments } from '../shared/controls';
import { clamp } from '../shared/canvas-kit';
import { DragKeys } from '../shared/drag-keys';
import { Caption } from '../shared/slots';
import { rgb, stream } from '../shared/time-kit';
import { TimeStage, type StageCopy, type TimeFrame } from '../shared/time-stage';
import {
  compose,
  develop,
  GATE,
  newPlate,
  people,
  project,
  sightFrom,
  TOWER,
  towerTop,
  traceRows,
  walk,
  type Plate,
  type Sight,
  type Tones,
  type View,
  type Walker,
} from './town';

interface Copy {
  hint: string;
  say: (metres: number, share: number) => string;
}

const COPY: StageCopy<Copy> = {
  en: {
    hint: 'Drag the tower up or down.',
    say: (m, n) =>
      `A model town from the street and from above, with a tower ${m} metres high. It shows from ${n}% of the open ground, painted orange. Pull the tower up or down.`,
  },
  zh: {
    hint: '上下拖动高塔。',
    say: (m, n) =>
      `小镇模型，街上视角和俯视视角，塔高 ${m} 米。${n}% 的空地看得到它，涂成橙色。上下拖动高塔。`,
  },
  ja: {
    hint: '塔を上下にドラッグしてみよう。',
    say: (m, n) =>
      `通りから見た町と、上から見た町の模型。塔の高さは ${m} m。見える場所は ${n}% で、オレンジに塗られている。塔を上下にドラッグ。`,
  },
  es: {
    hint: 'Arrastra la torre hacia arriba o hacia abajo.',
    say: (m, n) =>
      `Maqueta de un pueblo desde la calle y desde arriba, con una torre de ${m} metros. Se ve desde el ${n} % del suelo libre, pintado de naranja. Tira de la torre hacia arriba o hacia abajo.`,
  },
  ko: {
    hint: '탑을 위아래로 끌어 보세요.',
    say: (m, n) =>
      `거리에서 본 마을과 위에서 본 마을 모형. 탑 높이는 ${m}미터. 빈 땅의 ${n}%에서 탑이 보이며 주황색으로 칠해져 있다. 탑을 위아래로 끌어 보라.`,
  },
  fr: {
    hint: 'Tire la tour vers le haut ou le bas.',
    say: (m, n) =>
      `Maquette d’un bourg, vue de la rue et d’en haut, avec une tour de ${m} mètres. On la voit depuis ${n} % du sol libre, peint en orange. Tire la tour vers le haut ou le bas.`,
  },
  de: {
    hint: 'Zieh den Turm hoch oder herunter.',
    say: (m, n) =>
      `Stadtmodell von der Straße und von oben, mit einem ${m} Meter hohen Turm. Von ${n} % der freien Fläche ist er zu sehen, orange markiert. Zieh den Turm hoch oder herunter.`,
  },
  ru: {
    hint: 'Потяни башню вверх или вниз.',
    say: (m, n) =>
      `Макет городка с улицы и сверху, башня высотой ${m} м. Её видно с ${n}% открытых мест, они закрашены оранжевым. Потяни башню вверх или вниз.`,
  },
};

const LOW = 0;
const HIGH = 54;
const RAISED = 44;
const CROWD = 60;

interface Picture {
  view: View;
  size: string;
  plate: Plate;
  /** The finer plate being traced behind the one on screen. */
  next?: Plate;
  base?: Uint8ClampedArray;
  image?: ImageData;
  canvas: HTMLCanvasElement;
  painted: string;
}

/** Keeps one picture of the town current, a slice of work at a time. */
function refresh(
  old: Picture | undefined,
  view: View,
  w: number,
  h: number,
  dpr: number,
  budget: number,
) {
  const size = `${w}|${h}|${dpr}`;
  let pic = old;
  if (pic?.size !== size) {
    const rough = newPlate(Math.round(w * 0.45), Math.round(h * 0.45));
    traceRows(view, rough, rough.h);
    const k = dpr > 1 ? Math.min(dpr, 1.75) : 1.5;
    pic = {
      view,
      size,
      plate: rough,
      next: newPlate(Math.round(w * k), Math.round(h * k)),
      canvas: document.createElement('canvas'),
      painted: '',
    };
  } else if (pic.next) {
    const start = performance.now();
    while (pic.next.done < pic.next.h && performance.now() - start < budget)
      traceRows(view, pic.next, 4);
    if (pic.next.done >= pic.next.h) {
      pic.plate = pic.next;
      pic.next = undefined;
      pic.base = undefined;
    }
  }
  return pic;
}

function paint(pic: Picture, height: number, sight: Sight, tones: Tones, theme: string) {
  const { plate, canvas } = pic;
  const key = `${height}|${theme}|${plate.w}`;
  if (pic.painted === key) return;
  const c = canvas.getContext('2d');
  if (!c) return;
  if (!pic.base || !pic.painted.includes(`|${theme}|${plate.w}`))
    pic.base = develop(pic.view, plate, tones);
  if (canvas.width !== plate.w || canvas.height !== plate.h || !pic.image) {
    canvas.width = plate.w;
    canvas.height = plate.h;
    pic.image = c.createImageData(plate.w, plate.h);
  }
  compose(pic.view, plate, pic.base, height, sight, tones, pic.image.data);
  c.putImageData(pic.image, 0, 0);
  pic.painted = key;
}

const streetView = (w: number, h: number): View => ({
  x: GATE.x,
  y: GATE.eye,
  z: GATE.z,
  pitch: -0.3,
  wide: Math.max(0.62, 0.6 * (w / h)),
});
const planView = (w: number, h: number): View => ({
  x: 0,
  y: 190,
  z: -92,
  pitch: 1.12,
  wide: Math.max(0.262, 0.285 * (w / h)),
});

function layout(w: number, h: number) {
  const small = w < 620;
  const top = small ? Math.round(h * 0.47) : h;
  const side = small ? w : Math.round(w * 0.38);
  return small
    ? { a: { x: 0, y: 0, w, h: top }, b: { x: 0, y: top, w, h: h - top } }
    : { a: { x: 0, y: 0, w: w - side, h }, b: { x: w - side, y: 0, w: side, h } };
}

export function WeenieSightlineSpecimen(props: SpecimenProps) {
  const copy = COPY[props.locale];
  const scene = (getCachedLocalePack(props.locale) ?? EN_PACK).ui.scene;
  const { theme } = props;
  const [height, setHeight] = useState(LOW);
  const sight = useMemo(() => sightFrom(height), [height]);
  const street = useRef<Picture>(undefined);
  const plan = useRef<Picture>(undefined);
  const random = useRef(stream(77));
  const crowd = useRef<Walker[]>(undefined);
  /** The tower height the crowd has been walking under. */
  const settled = useRef(LOW);
  const intro = useRef({ on: true, wait: 0.9, height: LOW });
  const grab = useRef<{ y: number; from: number }>(null);
  const [focus, setFocus] = useState(false);

  function draw(f: TimeFrame) {
    const { c, w, h, p, dt, dark, dpr } = f;
    const { a, b } = layout(w, h);
    const lead = intro.current;
    if (lead.on) {
      // On arrival the tower is pulled up once, by the same control the visitor gets.
      if (!f.moving) {
        if (!props.paused && height === LOW) queueMicrotask(() => setHeight(RAISED));
      } else if (lead.wait > 0) lead.wait -= dt;
      else {
        lead.height += dt * 24;
        const next = Math.min(RAISED, Math.round(lead.height));
        if (next >= RAISED) lead.on = false;
        if (next !== height) queueMicrotask(() => setHeight(next));
      }
    }
    const tones: Tones = dark
      ? {
          sky: [19, 21, 26],
          haze: [62, 65, 74],
          dark: [9, 10, 12],
          light: [112, 114, 120],
          accent: rgb(p.accent),
          seen: 0.72,
          lamp: [196, 190, 176],
        }
      : {
          sky: [221, 229, 233],
          haze: [248, 248, 245],
          dark: [98, 95, 94],
          light: [255, 254, 250],
          accent: rgb(p.accent),
          seen: 0.72,
        };
    const one = (street.current = refresh(street.current, streetView(a.w, a.h), a.w, a.h, dpr, 12));
    const two = (plan.current = refresh(
      plan.current,
      planView(b.w, b.h),
      b.w,
      b.h,
      dpr,
      one.next ? 5 : 14,
    ));
    paint(one, height, sight, { ...tones, seen: 0 }, theme);
    paint(two, height, sight, tones, theme);
    c.imageSmoothingQuality = 'high';
    c.drawImage(one.canvas, a.x, a.y, a.w, a.h);
    c.drawImage(two.canvas, b.x, b.y, b.w, b.h);

    if (f.moving) settled.current = height;
    if (!crowd.current || settled.current !== height) {
      // Let everybody get somewhere before the curtain goes up. With motion off, a new
      // height starts the same crowd again and shows where it has got to.
      const still = !f.moving;
      random.current = stream(77);
      crowd.current = people(CROWD, random.current);
      settled.current = height;
      for (let i = 0; i < (still ? 200 : 40); i++)
        walk(crowd.current, 0.25, height, random.current);
    }
    const list = crowd.current;
    if (dt) walk(list, dt, height, random.current);
    const ink = dark ? '#f2f2ee' : '#0d0e10';
    const behind = dark ? '#2a2c31' : '#dedcd6';
    const shown = (
      pic: Picture,
      box: { w: number; h: number },
      x: number,
      y: number,
      z: number,
    ) => {
      const q = project(pic.view, box.w, box.h, x, y, z);
      if (!q || q[0] < 0 || q[1] < 0 || q[0] >= box.w || q[1] >= box.h) return undefined;
      const { plate } = pic;
      const col = Math.floor((q[0] / box.w) * plate.w);
      const row = Math.floor((q[1] / box.h) * plate.h);
      return (plate.depth[row * plate.w + col] ?? 0) > q[2] - 0.6 ? q : undefined;
    };
    for (const who of [...list].sort((m, n) => n.z - m.z)) {
      const feet = shown(two, b, who.x, 0.2, who.z);
      if (feet) {
        const r = Math.max(1.8, b.h / 260);
        c.fillStyle = ink;
        c.beginPath();
        c.ellipse(b.x + feet[0], b.y + feet[1] - r, r * 0.8, r * 1.35, 0, 0, Math.PI * 2);
        c.fill();
      }
      const near = shown(one, a, who.x, 1, who.z);
      if (near && near[2] > 3) {
        const head = project(one.view, a.w, a.h, who.x, 1.72, who.z);
        const sole = project(one.view, a.w, a.h, who.x, 0, who.z);
        if (head && sole) person(c, sole[0], sole[1], sole[1] - head[1], ink, behind, who.t * 60);
      }
    }

    // The handle sits on the tip, over the roofs, even while the tower is hidden.
    const tip = project(one.view, a.w, a.h, TOWER.x, towerTop(height), TOWER.z);
    if (tip) {
      const y = tip[1] - 17;
      c.fillStyle = p.bgControl;
      c.strokeStyle = p.accent;
      if (focus) {
        c.lineWidth = 7;
        c.beginPath();
        c.arc(tip[0], y, 20, 0, Math.PI * 2);
        c.stroke();
      }
      c.lineWidth = 3;
      c.beginPath();
      c.arc(tip[0], y, 13, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.lineWidth = 2.2;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.beginPath();
      for (const d of [-1, 1]) {
        c.moveTo(tip[0] - 4, y + d * 2.4);
        c.lineTo(tip[0], y + d * 6.6);
        c.lineTo(tip[0] + 4, y + d * 2.4);
      }
      c.stroke();
    }

    return !!one.next || !!two.next;
  }

  const set = (value: number) => {
    intro.current.on = false;
    setHeight(clamp(Math.round(value), LOW, HIGH));
  };
  /** The tower in the street picture, from its handle down to the ground. */
  const over = (x: number, y: number, w: number, h: number) => {
    const { a } = layout(w, h);
    const view = streetView(a.w, a.h);
    const tip = project(view, a.w, a.h, TOWER.x, towerTop(height), TOWER.z);
    const foot = project(view, a.w, a.h, TOWER.x, 0, TOWER.z);
    if (!tip || !foot) return false;
    return Math.abs(x - a.x - tip[0]) < 34 && y - a.y > tip[1] - 46 && y - a.y < foot[1];
  };
  return (
    <TimeStage
      {...props}
      domain="gamefeel"
      axis="both"
      phoneHeight={480}
      description={copy.say(height, Math.round(sight.share * 100))}
      draw={draw}
      hover={(x, y, w, h) => (over(x, y, w, h) ? 'ns-resize' : 'default')}
      drag={({ x, y, w, h, phase }) => {
        if (phase === 'up') {
          grab.current = null;
          return true;
        }
        if (phase === 'down') {
          if (!over(x, y, w, h)) return false;
          grab.current = { y, from: height };
          intro.current.on = false;
          return true;
        }
        const g = grab.current;
        if (!g) return false;
        // One pixel of drag moves the tip of the tower by one pixel.
        const { a } = layout(w, h);
        const view = streetView(a.w, a.h);
        const low = project(view, a.w, a.h, TOWER.x, towerTop(LOW), TOWER.z);
        const high = project(view, a.w, a.h, TOWER.x, towerTop(HIGH), TOWER.z);
        if (low && high) set(g.from + ((g.y - y) / (low[1] - high[1])) * (HIGH - LOW));
        return true;
      }}
    >
      <Segments
        items={[scene.before, scene.after]}
        value={height < 14 ? 0 : 1}
        set={(index) => set(index ? RAISED : LOW)}
      />
      <Caption>{copy.hint}</Caption>
      <DragKeys
        title={copy.hint}
        value={height / HIGH}
        set={(value) => set(value * HIGH)}
        focus={setFocus}
      />
    </TimeStage>
  );
}

/** Somebody walking up or down the street, cut out of what is behind them. */
function person(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  tall: number,
  color: string,
  behind: string,
  phase: number,
) {
  const step = Math.sin(phase * 1.6);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  for (const [tone, grow] of [
    [behind, tall * 0.035],
    [color, 0],
  ] as const) {
    c.fillStyle = tone;
    c.strokeStyle = tone;
    const limb = (width: number, ...points: readonly (readonly [number, number])[]) => {
      c.lineWidth = tall * width + grow * 2;
      c.beginPath();
      for (const [u, v] of points) c.lineTo(x + u * tall, y - v * tall);
      c.stroke();
    };
    for (const side of [-1, 1]) {
      const lift = Math.max(0, step * side) * 0.07;
      limb(0.078, [side * 0.045, 0.46], [side * 0.05, 0.05 + lift]);
      limb(0.052, [side * 0.115, 0.78], [side * 0.145, 0.6], [side * 0.14, 0.45 + lift * 0.6]);
    }
    limb(0.16, [-0.032, 0.755], [0.032, 0.755], [0.012, 0.5], [-0.012, 0.5], [-0.032, 0.755]);
    c.beginPath();
    c.arc(x, y - tall * 0.925, tall * 0.068 + grow, 0, Math.PI * 2);
    c.fill();
  }
}
