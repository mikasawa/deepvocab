import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { LOCALE_META, LOCALES_META } from '@deepvocab/core/i18n/types';
import type { Locale } from '@deepvocab/core/types';
import { ChevronIcon } from './actions';

/**
 * Language switch: the current language, opening a list of all of them in their
 * own names. Keyboard: ArrowUp/Down,
 * Home/End, Enter/Space to choose, Escape or Tab to close. Hovering a row
 * prefetches its locale pack so the switch lands instantly.
 */
export function LanguageMenu({
  locale,
  label,
  onSelect,
  prefetch,
}: {
  locale: Locale;
  label: string;
  onSelect: (next: Locale) => void;
  /** Warms a locale's copy on hover and focus. */
  prefetch: (next: Locale) => void;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();
  const current = LOCALE_META[locale];
  const selectedIndex = Math.max(
    0,
    LOCALES_META.findIndex((m) => m.code === locale),
  );

  useEffect(() => {
    if (!open) return undefined;
    list.current?.focus();
    const onDown = (e: PointerEvent) => {
      if (e.target instanceof Node && !root.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  function show() {
    setActive(selectedIndex);
    setOpen(true);
  }
  function choose(index: number) {
    const meta = LOCALES_META[index];
    setOpen(false);
    button.current?.focus();
    if (meta) onSelect(meta.code);
  }
  function move(index: number) {
    const count = LOCALES_META.length;
    const next = (index + count) % count;
    setActive(next);
    const meta = LOCALES_META[next];
    if (meta) prefetch(meta.code);
  }
  function onButtonKey(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      show();
    }
  }
  function onListKey(e: KeyboardEvent<HTMLUListElement>) {
    switch (e.key) {
      case 'ArrowDown':
        move(active + 1);
        break;
      case 'ArrowUp':
        move(active - 1);
        break;
      case 'Home':
        move(0);
        break;
      case 'End':
        move(LOCALES_META.length - 1);
        break;
      case 'Enter':
      case ' ':
        choose(active);
        break;
      case 'Escape':
        e.stopPropagation();
        setOpen(false);
        button.current?.focus();
        break;
      case 'Tab':
        setOpen(false);
        return;
      default:
        return;
    }
    e.preventDefault();
  }

  const activeMeta = LOCALES_META[active];
  return (
    <div className="lang-menu" ref={root}>
      <button
        ref={button}
        type="button"
        className="ub lang"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={`${label}: ${current.nativeName}`}
        title={label}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onButtonKey}
      >
        <span className="lang-name">{current.nativeName}</span>
        <span className="lang-code">{current.short}</span>
        <ChevronIcon />
      </button>
      {open && (
        <ul
          ref={list}
          id={id}
          className="lang-pop"
          role="listbox"
          tabIndex={-1}
          aria-label={label}
          aria-activedescendant={activeMeta ? `${id}-${activeMeta.code}` : undefined}
          onKeyDown={onListKey}
        >
          {LOCALES_META.map((meta, index) => (
            <li
              key={meta.code}
              id={`${id}-${meta.code}`}
              role="option"
              lang={meta.bcp47}
              aria-selected={meta.code === locale}
              data-active={index === active}
              onPointerEnter={() => {
                setActive(index);
                prefetch(meta.code);
              }}
              onClick={() => choose(index)}
            >
              {meta.nativeName}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
