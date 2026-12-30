/** The words that carry a way of seeing: one draggable picture each. */
import type { SpecimenComponent } from '@/components/specimens/types';
import { CounterchangeSpecimen } from './counterchange-specimen';
import { FamilySpecimen } from './family-specimen';
import { FormsSpecimen } from './forms-specimen';
import { LostEdgesSpecimen } from './lost-edges-specimen';
import { NegativeFillSpecimen } from './negative-fill-specimen';
import { NotanSpecimen } from './notan-specimen';
import type { PictureSpecimenId } from './picture-copy';
import { ShiftLensSpecimen } from './shift-lens-specimen';
import { TangentsSpecimen } from './tangents-specimen';

export const PICTURE_SPECIMENS: Readonly<Record<PictureSpecimenId, SpecimenComponent>> = {
  'studio3d-negative-fill': NegativeFillSpecimen,
  'studio3d-family-of-angles': FamilySpecimen,
  'studio3d-lost-and-found-edges': LostEdgesSpecimen,
  'studio3d-notan': NotanSpecimen,
  'studio3d-tangents': TangentsSpecimen,
  'studio3d-counterchange': CounterchangeSpecimen,
  'studio3d-forms': FormsSpecimen,
  'studio3d-shift-lens': ShiftLensSpecimen,
};
