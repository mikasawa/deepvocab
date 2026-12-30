/**
 * The real-time WebGL2 PBR studio scenes as lazy `SpecimenComponent`s.
 *
 * Each wraps the shared `Studio3D` raymarcher with one scene spec (loading only
 * the single scene group containing that shader) and pulls its split captions,
 * slider titles and chrome from the active locale pack (English fallback per
 * field). Each draggable picture loads its own component on demand.
 */
import { lazy } from 'react';
import { SPECIMEN_BY_ID } from '@deepvocab/core/data/specimens';
import { EN_PACK, getCachedLocalePack } from '@deepvocab/core/i18n/loader';
import { STUDIO3D_SPECIMEN_IDS, type Studio3DSpecimenId } from '@deepvocab/core/types';
import type { SpecimenComponent, SpecimenProps } from '@/components/specimens/types';
import { PICTURE_COPY, type PictureSpecimenId } from './pictures/picture-copy';
import type { Studio3DSceneId, Studio3DSceneSpec } from './studio-3d-types';

type ScenePackLoader = () => Promise<Partial<Record<Studio3DSceneId, Studio3DSceneSpec>>>;

const loadLighting: ScenePackLoader = () =>
  import('./scenes-3d-lighting').then((m) => m.LIGHTING_3D_SCENES);
const loadMaterials: ScenePackLoader = () =>
  import('./scenes-3d-materials').then((m) => m.MATERIALS_3D_SCENES);
const loadSurfaceRealism: ScenePackLoader = () =>
  import('./scenes-3d-surface-realism').then((m) => m.SURFACE_REALISM_3D_SCENES);
const loadOptics: ScenePackLoader = () =>
  import('./scenes-3d-optics').then((m) => m.OPTICS_3D_SCENES);
const loadCameraWorld: ScenePackLoader = () =>
  import('./scenes-3d-camera-world').then((m) => m.CAMERA_WORLD_3D_SCENES);

const SCENE_LOADERS: Readonly<Record<Studio3DSceneId, ScenePackLoader>> = {
  'motivated-lighting': loadLighting,
  'rim-light': loadLighting,
  'volumetric-fog': loadLighting,
  gobos: loadLighting,
  'color-bleeding': loadLighting,
  'contact-shadows': loadMaterials,
  'bevel-edges': loadMaterials,
  'microfacet-roughness': loadMaterials,
  'specular-occlusion': loadMaterials,
  'edge-wear': loadMaterials,
  'height-stratified-wear': loadSurfaceRealism,
  'macro-waviness': loadSurfaceRealism,
  'subsurface-scattering': loadOptics,
  'gerstner-waves': loadOptics,
  fresnel: loadOptics,
  'parallax-occlusion-mapping': loadOptics,
  pcss: loadOptics,
  gtao: loadOptics,
  'multi-bounce-gi': loadCameraWorld,
  'tone-mapping': loadCameraWorld,
  'bokeh-depth-of-field': loadCameraWorld,
  'kelvin-color-temperature': loadCameraWorld,
  'modular-assets': loadCameraWorld,
};

const PICTURE_LOADERS: Readonly<
  Record<PictureSpecimenId, () => Promise<{ default: SpecimenComponent }>>
> = {
  'studio3d-negative-fill': () =>
    import('./pictures/negative-fill-specimen').then((m) => ({ default: m.NegativeFillSpecimen })),
  'studio3d-family-of-angles': () =>
    import('./pictures/family-specimen').then((m) => ({ default: m.FamilySpecimen })),
  'studio3d-lost-and-found-edges': () =>
    import('./pictures/lost-edges-specimen').then((m) => ({ default: m.LostEdgesSpecimen })),
  'studio3d-notan': () =>
    import('./pictures/notan-specimen').then((m) => ({ default: m.NotanSpecimen })),
  'studio3d-tangents': () =>
    import('./pictures/tangents-specimen').then((m) => ({ default: m.TangentsSpecimen })),
  'studio3d-counterchange': () =>
    import('./pictures/counterchange-specimen').then((m) => ({
      default: m.CounterchangeSpecimen,
    })),
  'studio3d-forms': () =>
    import('./pictures/forms-specimen').then((m) => ({ default: m.FormsSpecimen })),
  'studio3d-shift-lens': () =>
    import('./pictures/shift-lens-specimen').then((m) => ({ default: m.ShiftLensSpecimen })),
};

function isSceneId(id: string): id is Studio3DSceneId {
  return Object.hasOwn(SCENE_LOADERS, id);
}

function isPicture(id: Studio3DSpecimenId): id is PictureSpecimenId {
  return Object.hasOwn(PICTURE_COPY, id);
}

function studio(specimenId: Studio3DSpecimenId): SpecimenComponent {
  const sceneId = SPECIMEN_BY_ID.get(specimenId)?.termId;
  if (!sceneId || !isSceneId(sceneId)) {
    throw new Error(`Missing Studio3D scene for ${specimenId} (${sceneId})`);
  }
  const loadPack = SCENE_LOADERS[sceneId];
  return lazy(async () => {
    const [{ Studio3D }, pack] = await Promise.all([import('./studio-3d'), loadPack()]);
    const loaded = pack[sceneId];
    if (!loaded) throw new Error(`Missing Studio3D scene for ${specimenId} (${sceneId})`);
    const scene: Studio3DSceneSpec = loaded;
    function Studio3DSpecimen({ locale, theme, paused }: SpecimenProps) {
      const localePack = getCachedLocalePack(locale) ?? EN_PACK;
      const copy = localePack.specimens[specimenId];
      return (
        <Studio3D
          scene={scene}
          theme={theme}
          paused={paused}
          beforeLabel={copy?.beforeLabel || scene.beforeLabel}
          afterLabel={copy?.afterLabel || scene.afterLabel}
          sliderLabels={copy?.sliderLabels}
          chrome={localePack.ui.scene}
        />
      );
    }
    Studio3DSpecimen.displayName = `Studio3D(${sceneId})`;
    return { default: Studio3DSpecimen };
  });
}

const components = Object.fromEntries(
  STUDIO3D_SPECIMEN_IDS.map((id) => [id, isPicture(id) ? lazy(PICTURE_LOADERS[id]) : studio(id)]),
);

function hasAllStudios(
  registry: Partial<Record<Studio3DSpecimenId, SpecimenComponent>>,
): registry is Record<Studio3DSpecimenId, SpecimenComponent> {
  return STUDIO3D_SPECIMEN_IDS.every((id) => registry[id] !== undefined);
}

if (!hasAllStudios(components)) throw new Error('Incomplete Studio3D registry');

export const STUDIO3D_SPECIMENS: Readonly<Record<Studio3DSpecimenId, SpecimenComponent>> =
  components;
