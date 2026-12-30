import { useEffect, useRef } from 'react';
import { EN_PACK, getCachedLocalePack } from '@deepvocab/core/i18n/loader';
import type { SpecimenProps } from '@/components/specimens/types';
import { clamp } from '../shared/canvas-kit';
import { Segments } from '../shared/controls';
import { lerp, smooth } from '../shared/time-kit';
import { TimeStage, type StageCopy, type TimeFrame } from '../shared/time-stage';
import { broadcast, mouth, PHRASES, ROUND, slices, type Broadcast } from './ducking';
import { ListenButton } from './listen';
import { useSound, useTurn } from './sound';
import { host, tones } from './people';

interface Copy {
  /** What the host says: two phrases, each in lines. */
  said: readonly [readonly string[], readonly string[]];
  say: string;
}

const COPY: StageCopy<Copy> = {
  en: {
    said: [
      ['Good', 'evening,'],
      ['it’s', 'Friday'],
    ],
    say: 'A radio host speaks into a microphone. Music, drawn as orange bars, stands in front of the words. It drops while the host talks and rises again in the pauses.',
  },
  ru: {
    said: [
      ['Добрый', 'вечер,'],
      ['сегодня', 'пятница'],
    ],
    say: 'Радиоведущий говорит в микрофон. Музыка, нарисованная оранжевыми столбиками, заслоняет слова. Пока ведущий говорит, она опускается, а в паузах поднимается снова.',
  },
  zh: {
    said: [['晚上好，'], ['今天', '星期五']],
    say: '一位电台主持人对着话筒说话。画成橙色竖条的音乐挡在字前面。主持人说话时音乐降下去，停顿时又升起来。',
  },
  ja: {
    said: [
      ['こん', 'ばんは、'],
      ['金曜の', '夜です'],
    ],
    say: 'ラジオの司会者がマイクに向かって話している。オレンジの棒で描いた音楽が言葉の前に立っている。話しているあいだは低くなり、間が空くとまた高くなる。',
  },
  es: {
    said: [
      ['Buenas', 'noches,'],
      ['ya es', 'viernes'],
    ],
    say: 'Una persona habla por un micrófono de radio. La música, dibujada como barras naranjas, tapa las palabras. Baja mientras habla y vuelve a subir en las pausas.',
  },
  ko: {
    said: [
      ['안녕', '하세요,'],
      ['금요일', '밤입니다'],
    ],
    say: '라디오 진행자가 마이크에 대고 말한다. 주황색 막대로 그린 음악이 글자를 가린다. 말하는 동안에는 낮아지고 쉬는 사이에 다시 높아진다.',
  },
  fr: {
    said: [['Bonsoir,'], ['c’est', 'vendredi']],
    say: 'Une personne parle au micro d’une radio. La musique, dessinée en barres orange, cache les mots. Elle baisse pendant la parole et remonte dans les pauses.',
  },
  de: {
    said: [
      ['Guten', 'Abend,'],
      ['es ist', 'Freitag'],
    ],
    say: 'Jemand spricht im Radio in ein Mikrofon. Die Musik, gezeichnet als orange Balken, steht vor den Wörtern. Sie sinkt, solange gesprochen wird, und steigt in den Pausen wieder.',
  },
};

export function SidechainHeadroomSpecimen(props: SpecimenProps) {
  const copy = COPY[props.locale];
  const scene = (getCachedLocalePack(props.locale) ?? EN_PACK).ui.scene;
  const { on, set, step } = useTurn(1.6, 1.2);
  const { sound, failed, toggle } = useSound<Broadcast>(() => broadcast(on), props.paused);
  useEffect(() => sound?.duck(on), [sound, on]);
  const size = useRef({ count: 0, seconds: 0 });
  const bars = useRef<ReturnType<typeof slices>>([]);

  function draw(f: TimeFrame) {
    const { c, w, h, p, dark } = f;
    const done = step(f);

    // On a phone there is room for the first phrase only.
    const small = w < 620;
    const seconds = small ? 2.6 : ROUND;
    const x0 = small ? w * 0.29 : Math.min(w * 0.27, h * 0.62);
    const count = small ? 22 : 58;
    if (size.current.count !== count) {
      size.current = { count, seconds };
      bars.current = slices(count, seconds);
    }
    const pitch = (w - x0) / count;
    const X = (at: number) => x0 + (at / seconds) * (w - x0);

    // What is being said, behind the music.
    c.textBaseline = 'alphabetic';
    c.textAlign = 'center';
    c.fillStyle = p.inkPrimary;
    c.font = '700 100px Manrope, system-ui, sans-serif';
    const heard = copy.said.slice(0, small ? 1 : 2);
    const px = heard.reduce((least, lines, i) => {
      const [from, to] = PHRASES[i] ?? PHRASES[0];
      const wide = Math.max(...lines.map((line) => c.measureText(line).width));
      return Math.min(least, ((X(to) - X(from) + pitch) / wide) * 100);
    }, h * 0.26);
    c.font = `700 ${px}px Manrope, system-ui, sans-serif`;
    for (const [i, lines] of heard.entries()) {
      const [from, to] = PHRASES[i] ?? PHRASES[0];
      if ('letterSpacing' in c) c.letterSpacing = `${-px * 0.035}px`;
      const top = h * 0.34 - ((lines.length - 1) * px * 0.98) / 2 + px * 0.34;
      lines.forEach((line, k) => c.fillText(line, (X(from) + X(to)) / 2, top + k * px * 0.98));
      if ('letterSpacing' in c) c.letterSpacing = '0px';
    }

    const clock = sound?.clock() ?? 0;
    const now = sound ? clock % ROUND : -1;
    c.fillStyle = p.accent;
    bars.current.forEach(({ loud, gain }, i) => {
      // The change runs through the bars from the host outwards.
      const turned = smooth(clamp((done * 1.2 - (i / count) * 0.7) / 0.5));
      const level = lerp(1, gain, turned);
      const at = ((i + 0.5) / count) * seconds;
      const beat = sound ? Math.max(0, 1 - Math.abs(now - at) * 9) * 0.05 : 0;
      const tall = h * (0.74 + 0.2 * loud) * level * (1 + beat);
      const wide = pitch * 0.66;
      c.beginPath();
      c.roundRect(x0 + (i + 0.17) * pitch, h - tall, wide, tall + wide, wide / 2);
      c.fill();
    });
    if (sound && now < seconds) {
      c.fillStyle = p.inkPrimary;
      c.fillRect(X(now) - 1.5, 0, 3, h);
    }
    const tall = small ? h * 0.64 : h * 0.92;
    host(c, small ? x0 * 0.36 : x0 * 0.4, h, tall, sound ? mouth(clock) : 0.45, tones(p, dark));
  }

  return (
    <TimeStage {...props} domain="audio" phoneHeight={320} description={copy.say} draw={draw}>
      <ListenButton locale={props.locale} playing={!!sound} failed={failed} toggle={toggle} />
      <Segments items={[scene.before, scene.after]} value={on} set={set} />
    </TimeStage>
  );
}
