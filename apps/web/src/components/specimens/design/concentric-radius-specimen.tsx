import { useState } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { Slider } from '../shared/controls';
import { SplitStage } from '../shared/split-stage';
import type { StageCopy } from '../shared/time-stage';
// oxlint-disable-next-line import/no-unassigned-import -- Vite injects this stylesheet.
import './concentric-radius.css';

interface Copy {
  before: string;
  after: string;
  round: string;
  gap: string;
  photo: string;
  song: string;
}

const COPY: StageCopy<Copy> = {
  en: {
    before: 'Same corners',
    after: 'Shared center',
    round: 'Roundness outside',
    gap: 'Space between edges',
    photo: 'Lake, last summer',
    song: 'Slow Morning',
  },
  ru: {
    before: 'Один радиус',
    after: 'Общий центр',
    round: 'Скругление снаружи',
    gap: 'Расстояние между краями',
    photo: 'Озеро, прошлое лето',
    song: 'Медленное утро',
  },
  zh: {
    before: '圆角相同',
    after: '圆心相同',
    round: '外层圆角',
    gap: '边缘间距',
    photo: '去年夏天的湖',
    song: '慢慢的早晨',
  },
  ja: {
    before: '丸みが同じ',
    after: '中心が同じ',
    round: '外側の丸み',
    gap: '縁と縁の間隔',
    photo: '去年の夏の湖',
    song: 'ゆっくりした朝',
  },
  es: {
    before: 'Mismo radio',
    after: 'Mismo centro',
    round: 'Redondez exterior',
    gap: 'Espacio entre bordes',
    photo: 'El lago, el verano pasado',
    song: 'Mañana lenta',
  },
  ko: {
    before: '둥글기가 같음',
    after: '중심이 같음',
    round: '바깥쪽 둥글기',
    gap: '가장자리 간격',
    photo: '지난여름 호수',
    song: '느린 아침',
  },
  fr: {
    before: 'Même arrondi',
    after: 'Même centre',
    round: 'Arrondi extérieur',
    gap: 'Espace entre les bords',
    photo: 'Le lac, l’été dernier',
    song: 'Matin lent',
  },
  de: {
    before: 'Gleiche Rundung',
    after: 'Gleiche Mitte',
    round: 'Rundung außen',
    gap: 'Abstand der Kanten',
    photo: 'Der See, letzter Sommer',
    song: 'Langsamer Morgen',
  },
};

/** A tablet on the kitchen wall: body, screen, tile and picture, each inside the last. */
function Tablet({ copy, radii, gap }: { copy: Copy; radii: readonly number[]; gap: number }) {
  const style = { '--gap': `calc(${gap} * var(--u))` } as Record<string, string>;
  radii.forEach((r, i) => {
    style[`--r${i}`] = `calc(${r} * var(--u))`;
  });
  return (
    <div className="nest" style={style}>
      <div className="nest-body">
        <div className="nest-screen">
          <div className="nest-tile">
            <svg viewBox="0 0 380 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <path fill="#c9d6d3" d="M0 0h380v460H0z" />
              <circle cx="262" cy="128" r="50" fill="#f6f4ee" />
              <path fill="#8fa9a8" d="M0 214 104 96l84 96 62-52 130 126v94H0z" />
              <path fill="#4f7072" d="m0 268 96-46 104 52 92-62 88 46v70H0z" />
              <path fill="#26474d" d="M0 318h380v142H0z" />
              <path fill="#c9d6d3" d="M208 344h108v7H208zm-22 26h146v7H186zm34 26h84v7h-84z" />
              <path fill="#14282c" d="M92 236 58 304h16l-30 58h34v98h28v-98h34l-30-58h16z" />
            </svg>
            <p>{copy.photo}</p>
          </div>
          <div className="nest-middle">
            <div className="nest-tile">
              <time>9:41</time>
            </div>
            <div className="nest-tile">
              <svg viewBox="0 0 380 460" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
                <path fill="#dfe3ea" d="M0 0h380v460H0z" />
                <path fill="#3f5f4c" d="M190 330C130 300 96 220 108 130c62 26 92 100 82 200z" />
                <path fill="#5b8067" d="M190 330c60-30 94-110 82-200-62 26-92 100-82 200z" />
                <path fill="#26443a" d="M190 330c-34-70-34-190 0-270 34 80 34 200 0 270z" />
                <path fill="#b9744f" d="M112 310h156l-22 150H134z" />
              </svg>
            </div>
          </div>
          <div className="nest-tile">
            <svg viewBox="0 0 380 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <path fill="#1f2b45" d="M0 0h380v460H0z" />
              <circle cx="190" cy="230" r="158" fill="#8a9cc4" />
              <path stroke="#f6f4ee" strokeWidth="26" d="m254 166 70-70" strokeLinecap="round" />
              <circle cx="190" cy="230" r="106" fill="#f6f4ee" />
              <circle cx="190" cy="230" r="86" fill="#4a2f25" />
              <path fill="#6e4838" d="M190 164a66 66 0 0 1 66 66 78 78 0 0 0-66-66z" />
            </svg>
            <p>{copy.song}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

const LEVELS = [0, 1, 2, 3];

export function ConcentricRadiusSpecimen(props: SpecimenProps) {
  const copy = COPY[props.locale];
  const [outer, setOuter] = useState(8);
  const [gap, setGap] = useState(2);
  return (
    <SplitStage
      {...props}
      domain="design"
      beforeLabel={copy.before}
      afterLabel={copy.after}
      before={<Tablet copy={copy} gap={gap} radii={LEVELS.map(() => outer)} />}
      after={
        <Tablet
          copy={copy}
          gap={gap}
          radii={LEVELS.map((level) => Math.max(0, outer - level * gap))}
        />
      }
      tuning={
        <>
          <Slider title={copy.round} value={outer} min={0} max={10} step={0.5} set={setOuter} />
          <Slider title={copy.gap} value={gap} min={0.5} max={3} step={0.25} set={setGap} />
        </>
      }
    />
  );
}
