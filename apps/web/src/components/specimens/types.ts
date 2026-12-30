import type { Locale, SpecimenId } from '@deepvocab/core/types';

export type SpecimenTheme = 'light' | 'dark';

export interface SpecimenProps {
  locale: Locale;
  theme: SpecimenTheme;
  /** Compact mode when rendered inside a narrower drawer or mobile viewport. */
  compact?: boolean;
  /** Optional pause toggle controlled by parent shell; specimens also support internal controls. */
  paused?: boolean;
}

export interface SpecimenPalette {
  bgPlate: string;
  bgCanvas: string;
  bgControl: string;
  inkPrimary: string;
  inkSecondary: string;
  inkMuted: string;
  gridLine: string;
  gridDot: string;
  border: string;
  accent: string;
  accentSoft: string;
  accentAlt: string;
  danger: string;
  success: string;
}

const LIGHT_FALLBACK: SpecimenPalette = {
  bgPlate: '#f8f8f5',
  bgCanvas: '#f8f8f5',
  bgControl: '#ffffff',
  inkPrimary: '#0d0e10',
  inkSecondary: '#60636b',
  inkMuted: '#8a8d94',
  gridLine: 'rgba(13, 14, 16, 0.09)',
  gridDot: 'rgba(13, 14, 16, 0.16)',
  border: '#e0e0da',
  accent: '#e04f16',
  accentSoft: 'rgba(224, 79, 22, 0.14)',
  accentAlt: '#60636b',
  danger: '#b3261e',
  success: '#2e7d4f',
};

const DARK_FALLBACK: SpecimenPalette = {
  bgPlate: '#0f1012',
  bgCanvas: '#0f1012',
  bgControl: '#131417',
  inkPrimary: '#f2f2ee',
  inkSecondary: '#8d9098',
  inkMuted: '#6b6e76',
  gridLine: 'rgba(242, 242, 238, 0.09)',
  gridDot: 'rgba(242, 242, 238, 0.17)',
  border: '#26282e',
  accent: '#ff5a1f',
  accentSoft: 'rgba(255, 90, 31, 0.18)',
  accentAlt: '#8d9098',
  danger: '#f2665a',
  success: '#4cb782',
};

/**
 * Reads active design-system CSS tokens from the container/root so every
 * interactive Canvas/SVG specimen adapts seamlessly to the active theme and
 * domain accent without hard-coding mismatched colors.
 */
export function readSpecimenPalette(
  el: HTMLElement | null,
  theme: SpecimenTheme,
  domainAccentVar?: string,
): SpecimenPalette {
  const base = theme === 'dark' ? DARK_FALLBACK : LIGHT_FALLBACK;
  if (typeof window === 'undefined') return base;
  const style = getComputedStyle(el ?? document.documentElement);
  const pick = (name: string, fallback: string) => {
    const val = style.getPropertyValue(name).trim();
    return val || fallback;
  };
  const accent = domainAccentVar
    ? pick(domainAccentVar, pick('--specimen-accent', base.accent))
    : pick('--specimen-accent', base.accent);
  return {
    bgPlate: pick('--specimen-bg', pick('--bg-plate', base.bgPlate)),
    bgCanvas: pick('--bg-canvas', base.bgCanvas),
    bgControl: pick('--bg-surface', base.bgControl),
    inkPrimary: pick('--ink-primary', base.inkPrimary),
    inkSecondary: pick('--ink-secondary', base.inkSecondary),
    inkMuted: pick('--ink-muted', base.inkMuted),
    gridLine: pick('--specimen-grid', base.gridLine),
    gridDot: pick('--specimen-dot', base.gridDot),
    border: pick('--border-subtle', base.border),
    accent,
    accentSoft: pick('--specimen-accent-soft', base.accentSoft),
    accentAlt: pick('--specimen-accent-alt', base.accentAlt),
    danger: pick('--color-danger', base.danger),
    success: pick('--color-success', base.success),
  };
}

export type SpecimenComponent = React.ComponentType<SpecimenProps>;
export type SpecimenRegistryMap = Readonly<Record<SpecimenId, SpecimenComponent>>;
