/**
 * Specimen id → lazy component. Typed as a total `Record<SpecimenId, …>`, so a
 * missing registration fails the type check while each lab loads on demand.
 */
import { lazy } from 'react';
import { STUDIO3D_SPECIMENS } from '@/components/specimens/graphics/studio-3d-specimens';
import type { SpecimenComponent, SpecimenRegistryMap } from '@/components/specimens/types';

const load = <M>(importer: () => Promise<M>, pick: (mod: M) => SpecimenComponent) =>
  lazy(() => importer().then((mod) => ({ default: pick(mod) })));

/** Every specimen: real-time WebGL2 3D scenes and real-math live labs. */
export const SPECIMEN_REGISTRY: SpecimenRegistryMap = {
  ...STUDIO3D_SPECIMENS,
  'bloom-hdr': load(
    () => import('@/components/specimens/graphics/bloom-hdr-specimen'),
    (m) => m.BloomHdrSpecimen,
  ),
  'coyote-buffer': load(
    () => import('@/components/specimens/gamefeel/coyote-buffer-specimen'),
    (m) => m.CoyoteBufferSpecimen,
  ),
  'hitstop-trauma': load(
    () => import('@/components/specimens/gamefeel/hitstop-trauma-specimen'),
    (m) => m.HitstopTraumaSpecimen,
  ),
  'compression-release': load(
    () => import('@/components/specimens/gamefeel/compression-release-specimen'),
    (m) => m.CompressionReleaseSpecimen,
  ),
  'weenie-sightline': load(
    () => import('@/components/specimens/gamefeel/weenie-sightline-specimen'),
    (m) => m.WeenieSightlineSpecimen,
  ),
  'softlock-map': load(
    () => import('@/components/specimens/gamefeel/softlock-map-specimen'),
    (m) => m.SoftlockMapSpecimen,
  ),
  'shuffle-bag': load(
    () => import('@/components/specimens/gamefeel/shuffle-bag-specimen'),
    (m) => m.ShuffleBagSpecimen,
  ),
  'concentric-radius': load(
    () => import('@/components/specimens/design/concentric-radius-specimen'),
    (m) => m.ConcentricRadiusSpecimen,
  ),
  'tonal-layering': load(
    () => import('@/components/specimens/design/tonal-layering-specimen'),
    (m) => m.TonalLayeringSpecimen,
  ),
  'dark-elevation': load(
    () => import('@/components/specimens/design/dark-elevation-specimen'),
    (m) => m.DarkElevationSpecimen,
  ),
  'tabular-numerals': load(
    () => import('@/components/specimens/design/tabular-numerals-specimen'),
    (m) => m.TabularNumeralsSpecimen,
  ),
  'fitts-target': load(
    () => import('@/components/specimens/design/fitts-target-specimen'),
    (m) => m.FittsTargetSpecimen,
  ),
  'optical-alignment': load(
    () => import('@/components/specimens/design/optical-alignment-specimen'),
    (m) => m.OpticalAlignmentSpecimen,
  ),
  'squint-hierarchy': load(
    () => import('@/components/specimens/design/squint-hierarchy-specimen'),
    (m) => m.SquintHierarchySpecimen,
  ),
  'type-measure-rhythm': load(
    () => import('@/components/specimens/design/type-measure-rhythm-specimen'),
    (m) => m.TypeMeasureRhythmSpecimen,
  ),
  'apca-contrast': load(
    () => import('@/components/specimens/design/apca-contrast-specimen'),
    (m) => m.ApcaContrastSpecimen,
  ),
  'oklch-color': load(
    () => import('@/components/specimens/design/oklch-color-specimen'),
    (m) => m.OklchColorSpecimen,
  ),
  'mece-floor': load(
    () => import('@/components/specimens/design/mece-floor-specimen'),
    (m) => m.MeceFloorSpecimen,
  ),
  'information-scent': load(
    () => import('@/components/specimens/design/information-scent-specimen'),
    (m) => m.InformationScentSpecimen,
  ),
  'small-multiples': load(
    () => import('@/components/specimens/design/small-multiples-specimen'),
    (m) => m.SmallMultiplesSpecimen,
  ),
  'poka-yoke-sim': load(
    () => import('@/components/specimens/design/poka-yoke-sim-specimen'),
    (m) => m.PokaYokeSimSpecimen,
  ),
  'natural-mapping': load(
    () => import('@/components/specimens/design/natural-mapping-specimen'),
    (m) => m.NaturalMappingSpecimen,
  ),
  'dark-cockpit': load(
    () => import('@/components/specimens/design/dark-cockpit-specimen'),
    (m) => m.DarkCockpitSpecimen,
  ),
  'illegal-states': load(
    () => import('@/components/specimens/design/illegal-states-specimen'),
    (m) => m.IllegalStatesSpecimen,
  ),
  'state-architecture': load(
    () => import('@/components/specimens/design/state-architecture-specimen'),
    (m) => m.StateArchitectureSpecimen,
  ),
  'spring-damper': load(
    () => import('@/components/specimens/motion/spring-damper-specimen'),
    (m) => m.SpringDamperSpecimen,
  ),
  'interruptible-motion': load(
    () => import('@/components/specimens/motion/interruptible-motion-specimen'),
    (m) => m.InterruptibleMotionSpecimen,
  ),
  'hysteresis-schmitt': load(
    () => import('@/components/specimens/motion/hysteresis-schmitt-specimen'),
    (m) => m.HysteresisSchmittSpecimen,
  ),
  'twinning-timing': load(
    () => import('@/components/specimens/motion/twinning-timing-specimen'),
    (m) => m.TwinningTimingSpecimen,
  ),
  'moving-hold': load(
    () => import('@/components/specimens/motion/moving-hold-specimen'),
    (m) => m.MovingHoldSpecimen,
  ),
  'audio-occlusion': load(
    () => import('@/components/specimens/audio/audio-occlusion-specimen'),
    (m) => m.AudioOcclusionSpecimen,
  ),
  'sidechain-headroom': load(
    () => import('@/components/specimens/audio/sidechain-headroom-specimen'),
    (m) => m.SidechainHeadroomSpecimen,
  ),
  'worldizing-room': load(
    () => import('@/components/specimens/audio/worldizing-room-specimen'),
    (m) => m.WorldizingRoomSpecimen,
  ),
};
