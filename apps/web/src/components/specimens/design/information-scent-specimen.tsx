import { useState } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { useReduced } from '../shared/canvas-kit';
import type { StageCopy } from '../shared/time-stage';
import { PAGES, walk, type Page } from './information-scent-model';
import { useDemo, type Demo } from './thinking-hooks';
import { ThinkPair } from './thinking-kit';

type Menu = Readonly<Record<Page, string>>;
interface Copy {
  goal: string;
  caption: string;
  vague: Menu;
  clear: Menu;
}

const COPY: StageCopy<Copy> = {
  en: {
    goal: 'I want my money back.',
    caption: 'Look for the refund yourself: press the links.',
    vague: {
      shoes: 'Discover',
      refund: 'Solutions',
      account: 'My space',
      story: 'About',
      sizes: 'Resources',
    },
    clear: {
      shoes: 'All shoes',
      refund: 'Refunds and returns',
      account: 'Password and address',
      story: 'Our story',
      sizes: 'Sizes and shoe care',
    },
  },
  ru: {
    goal: 'Хочу вернуть деньги.',
    caption: 'Найди возврат: нажимай на ссылки.',
    vague: {
      shoes: 'Открой новое',
      refund: 'Решения',
      account: 'Моё пространство',
      story: 'О нас',
      sizes: 'Ресурсы',
    },
    clear: {
      shoes: 'Вся обувь',
      refund: 'Возврат денег',
      account: 'Пароль и адрес',
      story: 'Наша история',
      sizes: 'Размеры и уход',
    },
  },
  zh: {
    goal: '我想退款。',
    caption: '自己找找退款：点一点链接。',
    vague: {
      shoes: '发现',
      refund: '解决方案',
      account: '我的空间',
      story: '关于',
      sizes: '资源',
    },
    clear: {
      shoes: '全部鞋款',
      refund: '退货退款',
      account: '密码和地址',
      story: '我们的故事',
      sizes: '尺码与保养',
    },
  },
  ja: {
    goal: '返金してほしい。',
    caption: 'リンクを押して、返金の場所を探してみましょう。',
    vague: {
      shoes: 'ディスカバー',
      refund: 'ソリューション',
      account: 'マイスペース',
      story: 'About',
      sizes: 'リソース',
    },
    clear: {
      shoes: 'すべての靴',
      refund: '返品と返金',
      account: 'パスワードと住所',
      story: '私たちの歩み',
      sizes: 'サイズとお手入れ',
    },
  },
  es: {
    goal: 'Quiero que me devuelvan el dinero.',
    caption: 'Busca tú el reembolso: pulsa los enlaces.',
    vague: {
      shoes: 'Descubre',
      refund: 'Soluciones',
      account: 'Mi espacio',
      story: 'Nosotros',
      sizes: 'Recursos',
    },
    clear: {
      shoes: 'Todos los zapatos',
      refund: 'Devoluciones',
      account: 'Clave y dirección',
      story: 'Nuestra historia',
      sizes: 'Tallas y cuidado',
    },
  },
  ko: {
    goal: '환불받고 싶어요.',
    caption: '링크를 눌러 환불을 직접 찾아보세요.',
    vague: {
      shoes: '둘러보기',
      refund: '솔루션',
      account: '마이 스페이스',
      story: '소개',
      sizes: '리소스',
    },
    clear: {
      shoes: '모든 신발',
      refund: '반품과 환불',
      account: '비밀번호와 주소',
      story: '브랜드 이야기',
      sizes: '사이즈와 관리법',
    },
  },
  fr: {
    goal: 'Je veux récupérer mon argent.',
    caption: 'Cherche le remboursement : clique sur les liens.',
    vague: {
      shoes: 'Découvrir',
      refund: 'Solutions',
      account: 'Mon espace',
      story: 'À propos',
      sizes: 'Ressources',
    },
    clear: {
      shoes: 'Toutes les chaussures',
      refund: 'Remboursements',
      account: 'Mot de passe, adresse',
      story: 'Notre histoire',
      sizes: 'Tailles et entretien',
    },
  },
  de: {
    goal: 'Ich will mein Geld zurück.',
    caption: 'Such die Erstattung selbst: Klick auf die Links.',
    vague: {
      shoes: 'Entdecken',
      refund: 'Lösungen',
      account: 'Mein Bereich',
      story: 'Über uns',
      sizes: 'Ressourcen',
    },
    clear: {
      shoes: 'Alle Schuhe',
      refund: 'Geld zurück',
      account: 'Passwort, Adresse',
      story: 'Unsere Geschichte',
      sizes: 'Größen und Pflege',
    },
  },
};

/** What is really behind each link, on a 48 × 32 field. */
const PICTURES: Readonly<Record<Page, string>> = {
  shoes:
    'M4 8c3 3 8 3 11-1l9 8c3 2.6 7 3.4 12 4 5 .6 8 2.5 8 6v2H4zM4 21.5h40M19 11l-3 3M23 14.5l-3 3M27.5 17l-2.5 3',
  refund:
    'M4 6h40v20H4zM24 11a5 5 0 1 0 .01 0zM10 6a6 6 0 0 1-6 6M38 6a6 6 0 0 0 6 6M10 26a6 6 0 0 0-6-6M38 26a6 6 0 0 1 6-6',
  account: 'M12 14h24v14H12zM17 14v-4a7 7 0 0 1 14 0v4M24 19v4',
  story: 'M7 28V13M41 28V13M4 28h40M8 4h32l4 9H4zM13 28v-9h9v9M27 19h9v5h-9z',
  sizes: 'M4 10h40v12H4zM10 10v5M16 10v7M22 10v5M28 10v7M34 10v5M40 10v7',
};
const Picture = ({ page, label }: { page: Page; label?: string }) => (
  <svg
    viewBox="0 0 48 32"
    role={label ? 'img' : undefined}
    aria-label={label}
    aria-hidden={label ? undefined : true}
  >
    <path d={PICTURES[page]} />
  </svg>
);

interface MenuProps {
  links: Menu;
  /** What each page is, in clear words, for a screen reader. */
  names: Menu;
  tried: readonly Page[];
  /** The visitor of the demonstration; gone once a real one takes over. */
  guide: boolean;
  press: (page: Page) => void;
}

/** Where the pointer lands on each link, in percent of the menu. */
const LANDS: Readonly<Record<Page, number>> = {
  shoes: 80,
  refund: 84,
  account: 74,
  story: 79,
  sizes: 82,
};
const spot = (page: Page) => [LANDS[page], (PAGES.indexOf(page) + 0.5) * 20] as const;

/** The way from the top of the menu through every link that was opened. */
function trail(tried: readonly Page[]) {
  let [x, y] = [78, -2.5];
  let d = `M${x} ${y}`;
  for (const page of tried) {
    const [u, v] = spot(page);
    const bend = u > x ? -9 : 9;
    d += `C${x + bend} ${(y * 2 + v) / 3} ${u + bend} ${(y + v * 2) / 3} ${u} ${v}`;
    [x, y] = [u, v];
  }
  return { d, x, y };
}

function ShopMenu({ links, names, tried, guide, press }: MenuProps) {
  const { d, x, y } = trail(tried);
  return (
    <ul className="is-menu">
      <li className="is-trail" aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d={d} vectorEffect="non-scaling-stroke" />
        </svg>
      </li>
      {PAGES.map((page) => {
        const seen = tried.includes(page);
        return (
          <li key={page}>
            <button
              type="button"
              data-seen={seen || undefined}
              data-right={page === 'refund' || undefined}
              onClick={() => press(page)}
            >
              <span>{links[page]}</span>
              {seen && <Picture page={page} label={names[page]} />}
            </button>
          </li>
        );
      })}
      {guide && (
        <li className="is-guide" style={{ left: `${x}%`, top: `${y}%` }} aria-hidden="true">
          <svg viewBox="0 0 20 28">
            <path d="M1.5 1.5v20.5l5-4.5 3.5 8 4-1.7-3.5-7.8h7z" />
          </svg>
        </li>
      )}
    </ul>
  );
}

const WALKS = [walk('vague'), walk('clear')] as const;

export function InformationScentSpecimen({ theme, locale }: SpecimenProps) {
  const copy = COPY[locale];
  const reduced = useReduced();
  const [tried, setTried] = useState<readonly (readonly Page[])[]>(reduced ? WALKS : [[], []]);
  const [guide, setGuide] = useState(true);
  const demo = useDemo(
    WALKS[0].map((_, step): Demo[number] => [
      step ? 1100 : 700,
      () => setTried(WALKS.map((path) => path.slice(0, step + 1))),
    ]),
  );
  const press = (side: number) => (page: Page) => {
    demo.stop();
    setGuide(false);
    setTried((all) =>
      all.map((own, i) => {
        if (i !== side) return own;
        // The first press, and the first one after the money is found, starts a new search.
        if (guide || own.includes('refund')) return [page];
        return own.includes(page) ? own : [...own, page];
      }),
    );
  };
  const side = (index: 0 | 1) => (
    <ShopMenu
      links={index ? copy.clear : copy.vague}
      names={copy.clear}
      tried={tried[index] ?? []}
      guide={guide}
      press={press(index)}
    />
  );
  return (
    <ThinkPair
      theme={theme}
      locale={locale}
      phoneHeight={570}
      className="is"
      caption={copy.caption}
      title={
        <h3 className="is-goal">
          <Picture page="refund" />
          {copy.goal}
        </h3>
      }
      before={side(0)}
      after={side(1)}
    />
  );
}
