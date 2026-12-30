import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { EN_PACK, getCachedLocalePack } from '@deepvocab/core/i18n/loader';
import type { SpecimenProps } from '@/components/specimens/types';
import { Segments } from '../shared/controls';
import { Caption } from '../shared/slots';
// oxlint-disable-next-line import/no-unassigned-import -- Vite injects these stylesheets.
import '../specimens.css';
// oxlint-disable-next-line import/no-unassigned-import -- Vite injects these stylesheets.
import './thinking.css';

export interface Size {
  w: number;
  h: number;
}

const sceneWords = (locale: SpecimenProps['locale']) =>
  (getCachedLocalePack(locale) ?? EN_PACK).ui.scene;

interface FrameProps extends Pick<SpecimenProps, 'theme' | 'locale'> {
  /** Stage height on a phone; on a desktop the frame decides. */
  phoneHeight: number;
  /** One short sentence under the prompt: what to drag or press. */
  caption: string;
}

interface ThinkStageProps extends FrameProps {
  /** Which side of the comparison is up, and how to change it. */
  after: boolean;
  setAfter: (after: boolean) => void;
  children: (size: Size) => ReactNode;
}

/** One measured drawing with Before and After under it. */
export function ThinkStage({
  theme,
  locale,
  phoneHeight,
  caption,
  after,
  setAfter,
  children,
}: ThinkStageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<Size>({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      setSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const words = sceneWords(locale);
  return (
    <div className="dv-specimen dv-think" data-domain="design" data-theme={theme} lang={locale}>
      <div className="dv-specimen-stage" ref={ref} style={tall(phoneHeight)}>
        {size.w > 0 && size.h > 0 && children(size)}
      </div>
      <Caption>{caption}</Caption>
      <div className="dv-specimen-controls">
        <Segments
          items={[words.before, words.after]}
          value={after ? 1 : 0}
          set={(i) => setAfter(i === 1)}
        />
      </div>
    </div>
  );
}

interface PairProps extends FrameProps {
  className: string;
  /** Across the top of both. */
  title?: ReactNode;
  before: ReactNode;
  after: ReactNode;
  /** One line of controls under both, or nothing. */
  children?: ReactNode;
}

/** Two whole screens next to each other, for drawings that a line would cut in half. */
export function ThinkPair({
  theme,
  locale,
  phoneHeight,
  caption,
  className,
  title,
  before,
  after,
  children,
}: PairProps) {
  const words = sceneWords(locale);
  return (
    <div className="dv-specimen dv-think" data-domain="design" data-theme={theme} lang={locale}>
      <div className={`dv-specimen-stage think-pair ${className}`} style={tall(phoneHeight)}>
        {title}
        <section>
          {before}
          <span className="pl-tag pl-tb">{words.before}</span>
        </section>
        <section>
          {after}
          <span className="pl-tag pl-ta">{words.after}</span>
        </section>
      </div>
      <Caption>{caption}</Caption>
      {children && <div className="dv-specimen-controls">{children}</div>}
    </div>
  );
}

const tall = (px: number): CSSProperties & Record<'--think-h', string> => ({
  '--think-h': `${px}px`,
});
