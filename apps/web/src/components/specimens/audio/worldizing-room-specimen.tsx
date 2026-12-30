import { useEffect, useMemo, useRef, useState } from 'react';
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
import { EAR, sitter, tones, type Look } from './people';
import { renderTune, TUNE_SECONDS } from './tune';
import { livingRoom, paths, type Path, type Place, type Spot } from './worldizing';
import { startPlayer, type Player } from './worldizing-player';

interface Copy {
  hint: string;
  chair: string;
  say: string;
}

const COPY: StageCopy<Copy> = {
  en: {
    hint: 'Drag the armchair closer or further.',
    chair: 'Armchair',
    say: 'A living room with a radio and someone in an armchair. Before, the music is a flat strip pasted over the picture. After, it comes out of the radio and bounces off the walls, the floor and the ceiling on its way to the ear.',
  },
  ru: {
    hint: 'Подвинь кресло ближе или дальше.',
    chair: 'Кресло',
    say: 'Гостиная с радио и человеком в кресле. До: музыка наклеена поверх картинки плоской полосой. После: она идёт из радио и по дороге к уху отражается от стен, пола и потолка.',
  },
  zh: {
    hint: '把扶手椅拖近或拖远。',
    chair: '扶手椅',
    say: '客厅里有一台收音机，有人坐在扶手椅上。之前：音乐像一条扁平的带子贴在画面上。之后：音乐从收音机里出来，经墙壁、地板和天花板反射后传到耳朵。',
  },
  ja: {
    hint: '椅子をドラッグして近づけたり離したり。',
    chair: '椅子',
    say: 'ラジオのあるリビングで、人が椅子に座っている。前は音楽が平らな帯のように絵の上に貼られている。後はラジオから出て、壁や床や天井で跳ね返りながら耳に届く。',
  },
  es: {
    hint: 'Arrastra el sillón más cerca o más lejos.',
    chair: 'Sillón',
    say: 'Un salón con una radio y alguien en un sillón. Antes, la música es una tira plana pegada sobre la imagen. Después, sale de la radio y rebota en paredes, suelo y techo hasta llegar al oído.',
  },
  ko: {
    hint: '안락의자를 가까이 또는 멀리 끌어 보세요.',
    chair: '안락의자',
    say: '라디오가 있는 거실에 누군가 안락의자에 앉아 있다. 전에는 음악이 그림 위에 납작한 띠처럼 붙어 있다. 후에는 라디오에서 나와 벽과 바닥과 천장에 부딪히며 귀에 닿는다.',
  },
  fr: {
    hint: 'Rapproche ou éloigne le fauteuil.',
    chair: 'Fauteuil',
    say: 'Un salon avec une radio et quelqu’un dans un fauteuil. Avant, la musique est une bande plate collée sur l’image. Après, elle sort de la radio et rebondit sur les murs, le sol et le plafond jusqu’à l’oreille.',
  },
  de: {
    hint: 'Zieh den Sessel näher ran oder weiter weg.',
    chair: 'Sessel',
    say: 'Ein Wohnzimmer mit Radio und jemandem im Sessel. Vorher klebt die Musik als flacher Streifen auf dem Bild. Nachher kommt sie aus dem Radio und prallt auf dem Weg zum Ohr von Wänden, Boden und Decke ab.',
  },
};

/** Metres the drawn sound travels in a second. Real sound is a hundred times faster. */
const SLOW = 3;
/** The tune is cut into this many bars; the strip in Before shows the first ones. */
const BARS = 340;
const STRIP = 90;
/** Height of someone sitting in the armchair, in metres. */
const SITTING = 1.38;

/** The room in pixels; `seat` runs from next to the radio to the far wall. */
function plan(w: number, h: number, seat: number) {
  const floor = h * 0.9;
  const scale = floor / 2.5;
  const place = livingRoom(w / scale);
  const chair = lerp(place.radio[0] + 1.15, w / scale - 0.62, seat);
  const ear: Spot = [chair + SITTING * EAR[0], 2, SITTING * EAR[1]];
  return { floor, scale, place, chair, ear };
}

export function WorldizingRoomSpecimen(props: SpecimenProps) {
  const copy = COPY[props.locale];
  const scene = (getCachedLocalePack(props.locale) ?? EN_PACK).ui.scene;
  const { on, set, step } = useTurn(1.8, 1);
  const [seat, setSeat] = useState(0.8);
  const [focus, setFocus] = useState(false);
  const spot = useRef<{ place: Place; ear: Spot } | null>(null);
  const { sound, failed, toggle } = useSound<Player>(() => {
    const { place, ear } = spot.current ?? plan(1000, 450, seat);
    return startPlayer(place, ear, on);
  }, props.paused);
  useEffect(() => sound?.blend(on), [sound, on]);
  const told = useRef('');
  const clock = useRef(2);
  const grab = useRef<number | null>(null);
  const wave = useMemo(() => {
    const [left] = renderTune(4000);
    const size = left.length / BARS;
    const tops = Array.from({ length: BARS }, (_, i) =>
      left
        .subarray(Math.floor(i * size), Math.floor((i + 1) * size))
        .reduce((top, v) => Math.max(top, Math.abs(v)), 0),
    );
    const most = Math.max(...tops);
    return tops.map((v) => v / most);
  }, []);

  function draw(f: TimeFrame) {
    const { c, w, h, p, dark, dt } = f;
    const done = step(f);
    clock.current += dt;
    const { floor, scale, place, chair, ear } = plan(w, h, seat);
    spot.current = { place, ear };
    const key = `${w} ${h} ${seat}`;
    if (told.current !== key) {
      told.current = key;
      sound?.room(place, ear);
    }
    const look = tones(p, dark);
    const X = (m: number) => m * scale;
    const Z = (m: number) => floor - m * scale;
    const [rx, , rz] = place.radio;
    const time = sound ? sound.clock() : clock.current;

    room(c, w, h, floor, scale, look, mix(p.bgCanvas, p.inkPrimary, dark ? 0.1 : 0.07));

    // The sound of the radio, along the paths it really takes.
    const out = smooth(clamp((done - 0.45) / 0.55));
    if (out > 0) {
      // The straight one, and those that meet the floor or the ceiling once: the rest would only
      // draw over these.
      const flat = (z: number) => z < 0.01 || z > place.size[2] - 0.01;
      const rays = paths(place, ear).filter(
        ({ points, bounces }) => !bounces || points.filter(([, z]) => flat(z)).length === 1,
      );
      const loudest = rays[0]?.gain ?? 1;
      const every = TUNE_SECONDS / BARS;
      const longest = Math.max(...rays.map((ray) => ray.metres));
      c.fillStyle = p.accent;
      for (const ray of rays) {
        const share = Math.min(1, ray.gain / loudest) ** 1.05;
        c.globalAlpha = 0.4 + 0.6 * share;
        const first = Math.floor(time / every);
        for (let n = first; ; n--) {
          const metres = (time - n * every) * SLOW;
          if (metres > ray.metres || metres > longest * out) break;
          const at = along(ray, metres);
          const loud = wave[((n % BARS) + BARS) % BARS] ?? 0;
          const tall = (0.05 + 0.33 * loud) * share * scale;
          const wide = every * SLOW * 0.6 * scale * (0.5 + 0.5 * share);
          c.save();
          c.translate(X(at.x), Z(at.z));
          c.rotate(-at.angle);
          c.beginPath();
          c.roundRect(-wide / 2, -tall / 2, wide, tall, wide / 2);
          c.fill();
          c.restore();
        }
      }
      c.globalAlpha = 1;
    }
    radio(c, X(rx + 0.13), Z(0.62), scale, look, mix(look.gear, p.accent, out));
    sitter(c, X(chair), floor, SITTING * scale, look);
    if (focus) {
      c.strokeStyle = p.accent;
      c.lineWidth = 3;
      c.beginPath();
      c.roundRect(X(chair - 0.7), Z(1.42), X(1.32), X(1.44), 10);
      c.stroke();
    }

    // The studio recording lies flat over all of it, then goes into the radio.
    if (done < 0.6) {
      const count = w < 620 ? 32 : STRIP;
      const pitch = w / count;
      c.fillStyle = p.accent;
      for (let i = 0; i < count; i++) {
        const from = (i + 0.5) * pitch;
        const pull = smooth(clamp((done - (Math.abs(from - X(rx)) / w) * 0.2) / 0.4));
        const beat = sound
          ? Math.max(0, 1 - Math.abs(((time / 5) % 1) * count - i) * 0.4) * 0.25
          : 0;
        const tall = h * 0.46 * (0.12 + 0.88 * (wave[i] ?? 0)) * (1 + beat) * (1 - pull);
        const wide = pitch * 0.62 * (1 - pull * 0.8);
        if (tall < 1) continue;
        c.beginPath();
        c.roundRect(
          lerp(from, X(rx), pull) - wide / 2,
          lerp(h * 0.47, Z(rz), pull) - tall / 2,
          wide,
          tall,
          wide / 2,
        );
        c.fill();
      }
    }
  }

  const over = (x: number, y: number, w: number, h: number) => {
    const { scale, chair, floor } = plan(w, h, seat);
    return Math.abs(x / scale - chair) < 0.75 && y > floor - 1.5 * scale;
  };

  return (
    <TimeStage
      {...props}
      domain="audio"
      phoneHeight={320}
      description={copy.say}
      draw={draw}
      hover={(x, y, w, h) => (over(x, y, w, h) ? 'ew-resize' : 'default')}
      drag={({ x, y, w, h, phase }) => {
        const { scale, chair } = plan(w, h, seat);
        if (phase === 'down') {
          if (!over(x, y, w, h)) return false;
          grab.current = x / scale - chair;
        }
        if (grab.current !== null) {
          const [near, far] = [plan(w, h, 0).chair, plan(w, h, 1).chair];
          setSeat(clamp((x / scale - grab.current - near) / (far - near)));
        }
        if (phase === 'up') grab.current = null;
        return true;
      }}
    >
      <Caption>{copy.hint}</Caption>
      <ListenButton locale={props.locale} playing={!!sound} failed={failed} toggle={toggle} />
      <Segments items={[scene.before, scene.after]} value={on} set={set} />
      <DragKeys title={copy.chair} value={seat} set={setSeat} focus={setFocus} />
    </TimeStage>
  );
}

/** The point `metres` down a path, and which way the path runs there. */
function along({ points }: Path, metres: number) {
  let left = metres;
  let at = { x: 0, z: 0, angle: 0 };
  for (let i = 1; i < points.length; i++) {
    const [x, z] = points[i - 1] ?? [0, 0];
    const [toX, toZ] = points[i] ?? [0, 0];
    const long = Math.hypot(toX - x, toZ - z);
    const share = Math.min(1, left / long);
    at = {
      x: lerp(x, toX, share),
      z: lerp(z, toZ, share),
      angle: Math.atan2(toZ - z, toX - x),
    };
    if (left <= long) break;
    left -= long;
  }
  return at;
}

/** Floor, window with a moon, a picture, a floor lamp and the sideboard under the radio. */
function room(c: Pen, w: number, h: number, floor: number, m: number, look: Look, faint: string) {
  c.fillStyle = faint;
  c.fillRect(0, floor, w, h - floor);
  const wide = w / m;
  const rect = (x: number, z: number, long: number, tall: number, round = 0) => {
    c.beginPath();
    c.roundRect(x * m, floor - z * m, long * m, tall * m, round * m);
    c.fill();
  };
  // Window.
  const middle = wide > 4 ? wide * 0.47 : wide * 0.52;
  const pane = wide > 4 ? 0.62 : 0.44;
  c.fillStyle = look.gear;
  rect(middle - pane - 0.07, 2.17, pane * 2 + 0.14, 1.24, 0.02);
  c.fillStyle = look.paper;
  rect(middle - pane, 2.1, pane - 0.025, 1.1);
  rect(middle + 0.025, 2.1, pane - 0.025, 1.1);
  c.fillStyle = look.gear;
  rect(middle - pane - 0.15, 0.95, pane * 2 + 0.3, 0.07, 0.02);
  c.fillStyle = look.hair;
  c.beginPath();
  c.arc((middle + pane * 0.55) * m, floor - 1.74 * m, 0.15 * m, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = look.paper;
  c.beginPath();
  c.arc((middle + pane * 0.55 - 0.07) * m, floor - 1.78 * m, 0.13 * m, 0, Math.PI * 2);
  c.fill();
  if (wide > 4) {
    // Picture over the radio: two hills.
    c.fillStyle = look.gear;
    rect(0.62, 2.12, 0.72, 0.56, 0.02);
    c.fillStyle = look.paper;
    rect(0.67, 2.07, 0.62, 0.46);
    c.save();
    c.beginPath();
    c.rect(0.67 * m, floor - 2.07 * m, 0.62 * m, 0.46 * m);
    c.clip();
    c.fillStyle = look.gear;
    c.beginPath();
    c.arc(0.82 * m, floor - 1.47 * m, 0.32 * m, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = look.hair;
    c.beginPath();
    c.arc(1.17 * m, floor - 1.42 * m, 0.33 * m, 0, Math.PI * 2);
    c.fill();
    c.restore();
    // Lamp.
    const lamp = wide - 0.3;
    c.fillStyle = look.hair;
    rect(lamp - 0.015, 1.7, 0.03, 1.68);
    rect(lamp - 0.14, 0.03, 0.28, 0.03, 0.01);
    c.fillStyle = look.ink;
    c.beginPath();
    c.moveTo((lamp - 0.11) * m, floor - 2.02 * m);
    c.lineTo((lamp + 0.11) * m, floor - 2.02 * m);
    c.lineTo((lamp + 0.21) * m, floor - 1.66 * m);
    c.lineTo((lamp - 0.21) * m, floor - 1.66 * m);
    c.fill();
  }
  // Sideboard.
  const left = wide > 4 ? 0.25 : 0.12;
  const long = wide > 4 ? 1.4 : 1;
  c.fillStyle = look.hair;
  rect(left + 0.08, 0.16, 0.05, 0.16);
  rect(left + long - 0.13, 0.16, 0.05, 0.16);
  c.fillStyle = look.gear;
  rect(left, 0.62, long, 0.5, 0.03);
  c.fillStyle = look.hair;
  rect(left + long / 2 - 0.008, 0.58, 0.016, 0.42);
  rect(left + long / 2 - 0.1, 0.38, 0.045, 0.045, 0.02);
  rect(left + long / 2 + 0.055, 0.38, 0.045, 0.045, 0.02);
}

/** A table radio standing on `shelf`. `cloth` is the colour of the speaker. */
function radio(c: Pen, x: number, shelf: number, m: number, look: Look, cloth: string) {
  c.save();
  c.translate(x, shelf);
  c.scale(m, m);
  c.strokeStyle = look.hair;
  c.lineWidth = 0.025;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(0.26, -0.44);
  c.lineTo(0.42, -0.86);
  c.stroke();
  c.fillStyle = look.ink;
  c.beginPath();
  c.roundRect(-0.38, -0.47, 0.76, 0.47, 0.09);
  c.fill();
  c.fillStyle = cloth;
  c.beginPath();
  c.arc(-0.13, -0.235, 0.18, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = look.paper;
  c.beginPath();
  c.roundRect(0.12, -0.39, 0.19, 0.1, 0.02);
  c.arc(0.215, -0.15, 0.065, 0, Math.PI * 2);
  c.fill();
  c.restore();
}
