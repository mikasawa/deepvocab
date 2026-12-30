import { useState } from 'react';
import type { SpecimenProps } from '@/components/specimens/types';
import { FORMS } from './forms-scene';
import { PictureStage } from './picture-stage';
import { usePictureControl } from './use-picture';

export function FormsSpecimen(props: SpecimenProps) {
  const control = usePictureControl({ min: 0, max: 1, step: 0.01, before: 0, after: 1 });
  const [fine, setFine] = useState(1);
  return (
    <PictureStage
      {...props}
      specimenId="studio3d-forms"
      source={FORMS}
      control={control}
      values={[control.value, fine, -0.95]}
      handleAt={(value) => ({ x: 0.22 + 0.56 * value, y: 0.91 })}
      display={`${Math.round(control.value * 100)} %`}
      second={{ value: fine, set: setFine }}
    />
  );
}
