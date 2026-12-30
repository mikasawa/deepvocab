import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { SpecimenProps, SpecimenTheme } from '@/components/specimens/types';
import { useReduced } from '../shared/canvas-kit';
import type { StageCopy } from '../shared/time-stage';
import { gridOf, ROW, furnish, lightMap, switchAt, type Room } from './natural-mapping-model';
import { useDemo, useTicker, type Demo } from './thinking-hooks';
import { ThinkStage } from './thinking-kit';

interface Copy {
  caption: string;
  switch: string;
}
const COPY: StageCopy<Copy> = {
  en: { caption: 'Turn on the lamp with the ring.', switch: 'Switch' },
  ru: { caption: 'Включи лампу, обведённую кольцом.', switch: 'Выключатель' },
  zh: { caption: '打开画了圈的那盏灯。', switch: '开关' },
  ja: { caption: '丸で囲んだランプをつけてみましょう。', switch: 'スイッチ' },
  es: { caption: 'Enciende la lámpara marcada con el anillo.', switch: 'Interruptor' },
  ko: { caption: '동그라미 친 램프를 켜 보세요.', switch: '스위치' },
  fr: { caption: 'Allume la lampe entourée.', switch: 'Interrupteur' },
  de: { caption: 'Schalte die Lampe mit dem Ring ein.', switch: 'Schalter' },
};

type Pen = CanvasRenderingContext2D;
const box = (c: Pen, color: string, x: number, y: number, w: number, h: number, r = 0.05) => {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
};
const disc = (c: Pen, color: string, x: number, y: number, r: number) => {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
};
function moved(c: Pen, x: number, y: number, draw: () => void) {
  c.save();
  c.translate(x, y);
  draw();
  c.restore();
}

/** Colours of the room in daylight; the light map is multiplied on top. */
function paintRoom(c: Pen, room: Room) {
  const boards = Math.round(room.h / 0.29);
  const deep = room.h / boards;
  for (let i = 0; i < boards; i++) {
    const tint = [0, 7, -4, 4, -7, 2][(i * 5) % 6] ?? 0;
    c.fillStyle = `rgb(${196 + tint},${160 + tint},${120 + tint})`;
    c.fillRect(0, i * deep, room.w, deep + 0.01);
    c.fillStyle = 'rgba(70,45,25,0.28)';
    c.fillRect(0, i * deep, room.w, 0.012);
    for (let x = (i * 2.37) % 3.1; x < room.w; x += 3.1) c.fillRect(x, i * deep, 0.012, deep);
  }
  // sofa on its rug, coffee table
  box(c, '#e6dccb', 0.3, 1.05, 2.2, 1.5, 0.04);
  c.strokeStyle = '#b5654a';
  c.lineWidth = 0.05;
  c.strokeRect(0.42, 1.17, 1.96, 1.26);
  box(c, '#46697d', 0.45, 0.3, 1.9, 0.94, 0.12);
  box(c, '#5a8197', 0.62, 0.6, 0.76, 0.6, 0.08);
  box(c, '#5a8197', 1.42, 0.6, 0.76, 0.6, 0.08);
  box(c, '#d9a441', 0.7, 0.55, 0.36, 0.3, 0.07);
  box(c, '#8b5a38', 0.95, 1.75, 0.8, 0.5, 0.06);
  box(c, '#f3efe6', 1.1, 1.86, 0.26, 0.2, 0.01);
  moved(c, room.right, 0, () => {
    for (const y of [0.2, 1.47])
      for (const x of [3.75, 4.4]) box(c, '#3f5b4c', x, y, 0.42, 0.28, 0.07);
    box(c, '#a87246', 3.6, 0.55, 1.35, 0.85, 0.07);
    for (const y of [0.78, 1.18]) for (const x of [3.96, 4.61]) disc(c, '#f3efe6', x, y, 0.13);
  });
  moved(c, room.right, room.down, () => {
    box(c, '#efe9dd', 3.55, 2.45, 1.9, 1.3, 0.08);
    box(c, '#7c4b46', 3.55, 2.45, 1.28, 1.3, 0.08);
    box(c, '#95605a', 4.68, 2.45, 0.16, 1.3, 0.02);
    box(c, '#ffffff', 4.96, 2.55, 0.38, 0.5, 0.08);
    box(c, '#ffffff', 4.96, 3.15, 0.38, 0.5, 0.08);
  });
  moved(c, 0, room.down, () => {
    box(c, '#3f5b4c', 0.9, 2.95, 0.42, 0.36, 0.1);
    box(c, '#c08f5c', 0.35, 3.4, 1.6, 0.55, 0.04);
    box(c, '#2f3437', 0.72, 3.5, 0.46, 0.32, 0.03);
    box(c, '#f3efe6', 1.4, 3.52, 0.24, 0.32, 0.01);
  });
  if (room.right < 1.2) return;
  // a wide room has space for two plants along the walls
  for (const [x, y, turn] of [
    [2.95, 0.48, 0.2],
    [room.w - 2.75, room.h - 0.5, 0.5],
  ] as const) {
    disc(c, '#8f5a3f', x, y, 0.17);
    c.fillStyle = '#4d7a4a';
    for (let i = 0; i < 9; i++)
      moved(c, x, y, () => {
        c.rotate((i * Math.PI * 2) / 9 + turn);
        c.beginPath();
        c.ellipse(0.22, 0, 0.19, 0.07, 0, 0, Math.PI * 2);
        c.fill();
      });
  }
}

/** The lit room; repaints whenever a lamp, the theme or the size changes. */
function LitRoom({
  room,
  levels,
  theme,
}: {
  room: Room;
  levels: readonly number[];
  theme: SpecimenTheme;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const maps = useMemo(() => room.lamps.map((lamp) => lightMap(room, lamp)), [room]);
  const light = useRef<{ canvas: HTMLCanvasElement; image: ImageData } | null>(null);
  useLayoutEffect(() => {
    const el = canvas.current;
    const c = el?.getContext('2d');
    if (!el || !c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.round(el.clientWidth * dpr);
    const ph = Math.round(el.clientHeight * dpr);
    if (el.width !== pw || el.height !== ph) {
      el.width = pw;
      el.height = ph;
    }
    const { cols, rows } = gridOf(room);
    if (light.current?.image.height !== rows || light.current.image.width !== cols) {
      const buffer = document.createElement('canvas');
      buffer.width = cols;
      buffer.height = rows;
      light.current = { canvas: buffer, image: new ImageData(cols, rows) };
    }
    const { canvas: buffer, image } = light.current;
    const px = image.data;
    const gains = levels.map((level) => level ** 1.6 * 3.3);
    const [r, g, b] = theme === 'dark' ? [0.3, 0.34, 0.47] : [0.42, 0.46, 0.57];
    for (let i = 0; i < cols * rows; i++) {
      let e = 0;
      for (const [k, map] of maps.entries()) e += (map[i] ?? 0) * (gains[k] ?? 0);
      const j = i * 4;
      px[j] = 260 * (1 - Math.exp(-1.55 * (r + e)));
      px[j + 1] = 260 * (1 - Math.exp(-1.55 * (g + e * 0.84)));
      px[j + 2] = 260 * (1 - Math.exp(-1.55 * (b + e * 0.6)));
      px[j + 3] = 255;
    }
    buffer.getContext('2d')?.putImageData(image, 0, 0);
    c.setTransform(pw / room.w, 0, 0, ph / room.h, 0, 0);
    paintRoom(c, room);
    c.globalCompositeOperation = 'multiply';
    c.imageSmoothingQuality = 'high';
    c.drawImage(buffer, 0, 0, room.w, room.h);
    c.globalCompositeOperation = 'source-over';
    // the lamps themselves, seen from above
    for (const [i, lamp] of room.lamps.entries()) {
      const on = (levels[i] ?? 0) ** 0.7;
      const mix = (from: number, to: number) => Math.round(from + (to - from) * on);
      disc(c, `rgb(${mix(88, 255)},${mix(86, 222)},${mix(88, 158)})`, lamp.x, lamp.y, 0.19);
      disc(c, `rgb(${mix(126, 255)},${mix(124, 250)},${mix(124, 232)})`, lamp.x, lamp.y, 0.09);
    }
  });
  return <canvas ref={canvas} className="think-fill" aria-hidden="true" />;
}

const DARK = [false, false, false, false] as const;
/** Which lamp gets the ring after this one. */
const NEXT = [2, 3, 1, 0] as const;
const only = (lamp: number) => DARK.map((_, i) => i === lamp);

export function NaturalMappingSpecimen({ theme, locale, paused }: SpecimenProps) {
  const copy = COPY[locale];
  const still = useReduced();
  const [mapped, setMapped] = useState(false);
  const [target, setTarget] = useState(0);
  // The first thing seen without motion: one lamp is on, and it is not the one with the ring.
  const [on, setOn] = useState<readonly boolean[]>(still ? only(1) : DARK);
  const [levels, setLevels] = useState<readonly number[]>(on.map(Number));

  const wake = useTicker((dt, jump) => {
    const next = levels.map((v, i) => {
      const to = on[i] ? 1 : 0;
      return jump || Math.abs(to - v) < 0.01 ? to : v + (to - v) * (1 - Math.exp(-dt * 12));
    });
    if (next.every((v, i) => v === levels[i])) return false;
    setLevels(next);
    return true;
  }, paused);
  useLayoutEffect(() => wake(), [on, wake]);

  const lay = (side: boolean) => () => {
    setMapped(side);
    setTarget(0);
    setOn(DARK);
  };
  /** From left to right until the right one is found, as one does with a row. */
  const fumble: Demo = [
    [0, lay(false)],
    ...ROW.slice(0, ROW.indexOf(0) + 1).map((lamp): Demo[number] => [850, () => setOn(only(lamp))]),
  ];
  const straight: Demo = [
    [0, lay(true)],
    [900, () => setOn(only(0))],
  ];
  const demo = useDemo([...fumble, [1300, lay(true)], ...straight.slice(1)]);

  const round = () => {
    setTarget((lamp) => NEXT[lamp] ?? 0);
    setOn(DARK);
  };
  const press = (lamp: number) => {
    const next = on.map((v, i) => (i === lamp ? !v : v));
    setOn(next);
    // Found it: a moment to enjoy the light, then another lamp.
    if (next[target]) demo.play([[1500, round]]);
    else demo.stop();
  };

  return (
    <ThinkStage
      theme={theme}
      locale={locale}
      phoneHeight={480}
      caption={copy.caption}
      after={mapped}
      setAfter={(after) => demo.play(after ? straight : fumble)}
    >
      {({ w, h }) => (
        <Plan
          aspect={Math.round((w / h) * 20) / 20}
          {...{ mapped, target, on, levels, theme, press }}
          name={copy.switch}
        />
      )}
    </ThinkStage>
  );
}

interface PlanProps {
  aspect: number;
  mapped: boolean;
  target: number;
  on: readonly boolean[];
  levels: readonly number[];
  theme: SpecimenTheme;
  press: (lamp: number) => void;
  name: string;
}

function Plan({ aspect, mapped, target, on, levels, theme, press, name }: PlanProps) {
  const room = useMemo(() => furnish(aspect), [aspect]);
  const { plate } = room;
  const goal = room.lamps[target];
  const share = (x: number, y: number): CSSProperties => ({
    left: `${(x / room.w) * 100}%`,
    top: `${(y / room.h) * 100}%`,
  });
  return (
    <>
      <LitRoom room={room} levels={levels} theme={theme} />
      {goal && (
        <span
          className="nm-ring"
          style={{ ...share(goal.x, goal.y), width: `${(0.95 / room.w) * 100}%` }}
        />
      )}
      <div
        className="nm-plate"
        style={{
          ...share(plate.x, plate.y),
          width: `${(plate.w / room.w) * 100}%`,
          height: `${(plate.h / room.h) * 100}%`,
        }}
      >
        {room.lamps.map((_, lamp) => {
          const { x, y } = switchAt(room, lamp, mapped);
          return (
            <button
              key={ROW.indexOf(lamp)}
              type="button"
              role="switch"
              aria-checked={on[lamp]}
              aria-label={`${name} ${ROW.indexOf(lamp) + 1}`}
              style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
              onClick={() => press(lamp)}
            />
          );
        })}
      </div>
    </>
  );
}
