import type { ReactNode } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { SplitStage } from '../shared/split-stage';
import type { StageCopy } from '../shared/time-stage';
// oxlint-disable-next-line import/no-unassigned-import -- Vite injects this stylesheet.
import './optical-alignment.css';

interface Copy {
  before: string;
  after: string;
  films: readonly [string, string];
}

const COPY: StageCopy<Copy> = {
  en: {
    before: 'Centered by numbers',
    after: 'Centered by eye',
    films: ['A morning on the lake', 'The last tram home'],
  },
  ru: {
    before: 'По центру на бумаге',
    after: 'По центру на глаз',
    films: ['Утро на озере', 'Последний трамвай'],
  },
  zh: { before: '按数值居中', after: '按视觉居中', films: ['湖上的清晨', '末班电车'] },
  ja: { before: '数値で中央', after: '目で見て中央', films: ['湖の朝', '最終の路面電車'] },
  es: {
    before: 'Centrado por números',
    after: 'Centrado a ojo',
    films: ['Una mañana en el lago', 'El último tranvía'],
  },
  ko: {
    before: '수치로 맞춘 중앙',
    after: '눈으로 맞춘 중앙',
    films: ['호수의 아침', '마지막 전차'],
  },
  fr: {
    before: 'Centré par le calcul',
    after: 'Centré à l’œil',
    films: ['Un matin sur le lac', 'Le dernier tramway'],
  },
  de: {
    before: 'Nach Zahlen mittig',
    after: 'Nach Augenmaß mittig',
    films: ['Ein Morgen am See', 'Die letzte Straßenbahn'],
  },
};

/** An equilateral play sign on a disc of 100 units. */
const SIDE = 44;
const WIDTH = (SIDE * Math.sqrt(3)) / 2;

/**
 * Numbers centre the box around the sign. The eye centres its weight, and a triangle
 * carries that a third of the way from its flat side: a sixth of the width further right.
 */
function Play({ optical }: { optical: boolean }) {
  const left = 50 - (optical ? WIDTH / 3 : WIDTH / 2);
  return (
    <svg className="film-play" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="50" />
      <path d={`M${left} ${50 - SIDE / 2}V${50 + SIDE / 2}L${left + WIDTH} 50Z`} />
    </svg>
  );
}

const Lake = (
  <>
    <path fill="#c9d3d6" d="M0 0h930v846H0z" />
    <circle fill="#eef0ea" cx="700" cy="170" r="62" />
    <path fill="#a3b3ba" d="M0 420 150 262l92 84 158-206 178 214 104-92 248 190v148H0z" />
    <path fill="#e4e9e8" d="m400 140-62 81 44 22 30-26 34 34 26-25z" />
    <path fill="#748a94" d="m0 470 118-74 140 78 176-96 214 104 132-60 150 62v92H0z" />
    <path fill="#8ea3ab" d="M0 560h930v286H0z" />
    <path fill="#7a919b" d="M0 560h930l-150 46-132-22-214 62-176-54-140 40L0 598z" />
    <path
      fill="#b4c3c8"
      d="M610 640h190v7H610zM650 674h110v6H650zM80 690h230v7H80zM140 726h120v6H140z"
    />
    <path fill="#2f434d" d="M0 846V598l22-60 22 60 16-88 24 88 14-46 20 60 30 60 60 84 80 90z" />
    <path fill="#22333c" d="M596 764h246c-14 40-44 58-84 58h-80c-38 0-68-18-82-58z" />
    <path fill="#22333c" d="M700 764c0-44 8-62 26-62s28 20 28 62z" />
    <circle fill="#22333c" cx="727" cy="684" r="18" />
    <path stroke="#22333c" strokeWidth="7" strokeLinecap="round" d="m716 726-128 82" />
  </>
);

const Tram = (
  <>
    <path fill="#28323f" d="M0 0h930v846H0z" />
    <circle fill="#d9d6c3" cx="560" cy="124" r="46" />
    <path
      fill="#364354"
      d="M0 400h84V300h110v70h70V236h54l28-62 28 62h54v134h96V280h130v84h70V210h116v120h90v350H0z"
    />
    <path
      fill="#d6b978"
      d="M112 330h20v28h-20zm44 0h20v28h-20zM290 270h20v30h-20zm84 0h20v30h-20zM560 312h22v28h-22zm52 0h22v28h-22zM752 244h22v30h-22zm44 0h22v30h-22zm-44 60h22v30h-22zM868 366h20v28h-20zM24 436h20v28H24z"
    />
    <path fill="#1b232d" d="M0 690h930v156H0z" />
    <path fill="#465468" d="M0 772h930v7H0zM0 812h930v9H0z" />
    <path
      fill="none"
      stroke="#465468"
      strokeWidth="4"
      d="M0 196c300 26 640 26 930 0M560 408l60-196"
    />
    <path
      fill="#7d3f36"
      d="M70 420c0-16 12-28 28-28h734c16 0 28 12 28 28v316c0 14-10 24-24 24H94c-14 0-24-10-24-24z"
    />
    <path fill="#e4dcc6" d="M70 430h790v158H70z" />
    <path
      fill="#e9c77d"
      d="M96 448h104v122H96zM218 448h110v122H218zM346 448h110v122H346zM474 448h110v122H474zM602 448h110v122H602zM730 448h104v122H730z"
    />
    <path
      fill="#3d3a38"
      d="M752 570v-52c0-20 10-30 24-30s24 10 24 30v52zM124 570v-44c0-18 9-28 22-28s22 10 22 28v44z"
    />
    <circle fill="#3d3a38" cx="776" cy="474" r="15" />
    <circle fill="#3d3a38" cx="146" cy="486" r="14" />
    <path fill="#10161d" d="M150 760h170v26H150zM610 760h170v26H610z" />
    <circle fill="#f3e3b3" cx="828" cy="674" r="18" />
    <circle fill="#f3e3b3" cx="102" cy="674" r="18" />
  </>
);

function Films({ copy, optical }: { copy: Copy; optical: boolean }) {
  const pictures: [string, ReactNode][] = [
    [copy.films[0], Lake],
    [copy.films[1], Tram],
  ];
  return (
    <div className="films">
      {pictures.map(([title, picture]) => (
        <div key={title} className="film">
          <svg viewBox="0 0 930 846" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            {picture}
          </svg>
          <p>{title}</p>
          <Play optical={optical} />
        </div>
      ))}
    </div>
  );
}

export function OpticalAlignmentSpecimen(props: SpecimenProps) {
  const copy = COPY[props.locale];
  return (
    <SplitStage
      {...props}
      domain="design"
      beforeLabel={copy.before}
      afterLabel={copy.after}
      before={<Films copy={copy} optical={false} />}
      after={<Films copy={copy} optical />}
    />
  );
}
