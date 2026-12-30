import { useEffect, useRef, useState, type ReactNode } from 'react';
import { copyText } from './clipboard';
import type { Atlas } from './use-atlas';

/** Copies `text` and confirms in place for 1.4 s. `main` is the one thing to do here. */
export function CopyButton({
  app,
  text,
  label,
  done,
  main = false,
  className = 'btn',
  disabled = false,
}: {
  app: Atlas;
  text: string;
  label: ReactNode;
  done?: string;
  main?: boolean;
  className?: string;
  disabled?: boolean;
}) {
  const [result, setResult] = useState<{ text: string; ok: boolean }>();
  const status = result?.text === text ? (result.ok ? 'ok' : 'error') : undefined;
  const timer = useRef<number>(undefined);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      window.clearTimeout(timer.current);
    };
  }, []);
  async function run() {
    const ok = await copyText(text);
    if (!mounted.current) return;
    setResult({ text, ok });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setResult(undefined), 1400);
  }
  return (
    <button
      type="button"
      className={main ? `${className} main` : className}
      aria-live="polite"
      disabled={disabled}
      onClick={() => void run()}
    >
      {status === 'ok'
        ? (done ?? app.copy.common.copied)
        : status === 'error'
          ? app.copy.common.failed
          : label}
    </button>
  );
}

/** Every icon is drawn on the same 16-unit grid with the same line. */
function Icon({ path, flip = false }: { path: string; flip?: boolean }) {
  return (
    <svg
      className="icon"
      viewBox="0 0 16 16"
      aria-hidden="true"
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      <path d={path} />
    </svg>
  );
}

export const CloseIcon = () => <Icon path="M3.5 3.5l9 9M12.5 3.5l-9 9" />;
export const ArrowIcon = ({ back = false }: { back?: boolean }) => (
  <Icon path="M2.5 8h11M9 3.5L13.5 8 9 12.5" flip={back} />
);
export const ChevronIcon = () => <Icon path="M4 6.5l4 4 4-4" />;

export function BrandMark() {
  return <span className="brand-mark" aria-hidden="true" />;
}
