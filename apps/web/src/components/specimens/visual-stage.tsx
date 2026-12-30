import { Suspense } from 'react';
import type { Locale, SpecimenId } from '@deepvocab/core/types';
import { ensureRoundRect } from '@/lib/round-rect';
import { SPECIMEN_REGISTRY } from './registry';
import type { SpecimenTheme } from './types';

ensureRoundRect();

export interface VisualStageProps {
  termName: string;
  specimenId: SpecimenId;
  kind: '3d' | 'lab';
  locale: Locale;
  theme: SpecimenTheme;
  compact: boolean;
  label: string;
}

/**
 * The cinema-scale 16:9 exhibition stage. Every term is live: a real-time
 * WebGL2 3D scene (with its own in-frame Before/After split) or a real-math lab.
 */
export function VisualStage({
  termName,
  specimenId,
  kind,
  locale,
  theme,
  compact,
  label,
}: VisualStageProps) {
  const Specimen = SPECIMEN_REGISTRY[specimenId];
  return (
    <div
      className={'plate is-lab' + (kind === '3d' ? ' is-3d' : '')}
      role="group"
      aria-label={`${termName} — ${label}`}
    >
      <Suspense fallback={<div className="dv-specimen" />}>
        <Specimen key={specimenId} locale={locale} theme={theme} compact={compact} />
      </Suspense>
    </div>
  );
}
