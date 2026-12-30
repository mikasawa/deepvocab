import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { EN_PACK, getCachedLocalePack } from '@deepvocab/core/i18n/loader';
import type { SpecimenProps } from '@/components/specimens/types';
import { useReduced } from '../shared/canvas-kit';
import { Caption } from '../shared/slots';
import type { StageCopy } from '../shared/time-stage';
// oxlint-disable-next-line import/no-unassigned-import -- Vite injects these stylesheets.
import '../specimens.css';
// oxlint-disable-next-line import/no-unassigned-import -- Vite injects these stylesheets.
import './squint-hierarchy.css';

interface Copy {
  squint: string;
  title: readonly string[];
  day: string;
  time: string;
  place: string;
  price: string;
  music: string;
  towels: string;
  buy: string;
}

const COPY: StageCopy<Copy> = {
  en: {
    squint: 'Press the picture to squint at both.',
    title: ['Moon', 'swim'],
    day: 'Friday, June 21',
    time: 'From 9 pm',
    place: 'City pool',
    price: '$18',
    music: 'Live music',
    towels: 'Free towels',
    buy: 'Get a ticket',
  },
  ru: {
    squint: 'Нажми на картинку, чтобы прищуриться.',
    title: ['Ночной', 'заплыв'],
    day: 'Пятница, 21 июня',
    time: 'С 21:00',
    place: 'Городской бассейн',
    price: '900 ₽',
    music: 'Живая музыка',
    towels: 'Полотенца даём',
    buy: 'Купить билет',
  },
  zh: {
    squint: '点一下画面，眯起眼看。',
    title: ['夜泳'],
    day: '6月21日，周五',
    time: '晚上9点起',
    place: '市游泳馆',
    price: '¥88',
    music: '现场音乐',
    towels: '免费毛巾',
    buy: '买票',
  },
  ja: {
    squint: '絵を押すと、目を細めた見え方になります。',
    title: ['夜の', 'プール'],
    day: '6月21日（金）',
    time: '21時から',
    place: '市民プール',
    price: '2,000円',
    music: '生演奏あり',
    towels: 'タオル無料',
    buy: 'チケットを買う',
  },
  es: {
    squint: 'Pulsa la imagen para entrecerrar los ojos.',
    title: ['Baño', 'nocturno'],
    day: 'Viernes, 21 de junio',
    time: 'Desde las 21:00',
    place: 'Piscina municipal',
    price: '18 €',
    music: 'Música en vivo',
    towels: 'Toallas gratis',
    buy: 'Comprar entrada',
  },
  ko: {
    squint: '그림을 누르면 눈을 가늘게 뜬 것처럼 보여요.',
    title: ['밤', '수영'],
    day: '6월 21일 금요일',
    time: '밤 9시부터',
    place: '시립 수영장',
    price: '18,000원',
    music: '라이브 음악',
    towels: '수건 무료',
    buy: '표 사기',
  },
  fr: {
    squint: 'Appuie sur l’image pour plisser les yeux.',
    title: ['Bain', 'de nuit'],
    day: 'Vendredi 21 juin',
    time: 'Dès 21 h',
    place: 'Piscine municipale',
    price: '18 €',
    music: 'Musique live',
    towels: 'Serviettes offertes',
    buy: 'Prendre un billet',
  },
  de: {
    squint: 'Drück aufs Bild, um die Augen zusammenzukneifen.',
    title: ['Nacht', 'im Bad'],
    day: 'Freitag, 21. Juni',
    time: 'Ab 21 Uhr',
    place: 'Stadtbad',
    price: '18 €',
    music: 'Live-Musik',
    towels: 'Handtücher gratis',
    buy: 'Ticket kaufen',
  },
};

/** One evening, announced twice: every line shouting, and one thing first. A press blurs both. */
export function SquintHierarchySpecimen({ locale, theme }: SpecimenProps) {
  const copy = COPY[locale];
  const chrome = (getCachedLocalePack(locale) ?? EN_PACK).ui.scene;
  const reduced = useReduced();
  const [squint, setSquint] = useState(false);
  const pressed = useRef(false);

  // Once by itself, so that the still picture explains what a press does.
  useEffect(() => {
    if (reduced) return undefined;
    const shut = setTimeout(() => pressed.current || setSquint(true), 1400);
    const open = setTimeout(() => pressed.current || setSquint(false), 3400);
    return () => {
      clearTimeout(shut);
      clearTimeout(open);
    };
  }, [reduced]);

  const lines = [
    copy.title.join(locale === 'ja' ? '' : ' '),
    copy.day,
    copy.time,
    copy.place,
    copy.price,
    copy.music,
    copy.towels,
    copy.buy,
  ];
  // How many times wider than its own size the longest word of the title is, roughly.
  const em = { zh: 1, ja: 1, ko: 1, en: 0.66, ru: 0.66, de: 0.55, es: 0.55, fr: 0.55 }[locale];
  const wide = Math.max(...copy.title.map((word) => word.length)) * em;
  return (
    <div className="dv-specimen" data-domain="design" data-theme={theme} lang={locale}>
      <button
        type="button"
        className="dv-specimen-stage squint"
        aria-pressed={squint}
        aria-label={copy.squint}
        onClick={() => {
          pressed.current = true;
          setSquint(!squint);
        }}
      >
        <span className="squint-side" data-side="before">
          <span className="squint-loud">
            {lines.map((line) => (
              <b key={line}>{line}</b>
            ))}
          </span>
          <span className="pl-tag pl-tb">{chrome.before}</span>
        </span>
        <span className="squint-side" data-side="after">
          <span className="squint-calm" style={{ '--wide': wide } as CSSProperties}>
            <b>
              {copy.title.map((word) => (
                <span key={word}>{word}</span>
              ))}
            </b>
            <span>
              {copy.day}
              <br />
              {copy.time}
              <br />
              {copy.place}
            </span>
            <small>
              {copy.price}
              <br />
              {copy.music}
              <br />
              {copy.towels}
            </small>
            <i>{copy.buy}</i>
          </span>
          <span className="pl-tag pl-ta">{chrome.after}</span>
        </span>
      </button>
      <Caption>{copy.squint}</Caption>
    </div>
  );
}
