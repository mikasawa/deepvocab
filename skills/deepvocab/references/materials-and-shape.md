# Materials, reflections and shape

## Bevel & Chamfer Edges

Replaces razor-sharp 90-degree CG corners with tiny angled or rounded edges that catch a thin glint of light.

- **Code:** Add 1–3 mm beveled edges or weighted-normal chamfers on hard surfaces so grazing light catches clean specular rims.
- **Prompt:** Give hard surfaces precision beveled edges that catch thin, luminous highlights along every corner instead of razor-sharp CG lines.
- **Right:** A hairline reflection separates the panels.
- **Avoid:** One oversized radius makes sheet metal look like a foam toy.
- **Page:** https://mikasawa.github.io/deepvocab/t/bevel-edges/

## Microfacet Roughness

How rough a surface is decides whether its reflections look sharp like a mirror or blurry like brushed metal.

- **Code:** Drive PBR microfacet roughness from authored roughness maps (never one scalar), separating polished, satin, and matte zones.
- **Prompt:** Use varied microfacet roughness across materials: crisp glints on smooth accents next to soft satin and matte textures.
- **Right:** Frequent handling polishes just the thumb rest.
- **Avoid:** A gloss map has the opposite convention in many pipelines. Check before packing channels.
- **Page:** https://mikasawa.github.io/deepvocab/t/microfacet-roughness/

## Edge Wear

Automatically finds exposed corners and ridges where paint chips off and bare metal peeks through.

- **Code:** Mask paint chips and roughness polish with baked convex curvature-based edge wear instead of uniform grunge overlays.
- **Prompt:** Add restrained curvature-based edge wear: micro-chips and polish only on exposed ridges and contact points, keeping flat faces clean.
- **Right:** Bare metal peeks through near the latch.
- **Avoid:** A baked curvature map can include UV seams and triangulation marks.
- **Page:** https://mikasawa.github.io/deepvocab/t/edge-wear/

## Height-Stratified Wear

Places damp base marks, hand-rubbed sheen, and gravity streaks in physical height bands instead of scattering uniform grunge everywhere.

- **Code:** Drive surface aging with world-space height-stratified wear: damp dark splash band near floor contact, hand-polished satin roughness at reach height, and gravity streaks below overhangs instead of uniform grunge.
- **Prompt:** Show realistic height-stratified wear on walls and structures: damp darkened splash marks along the base, subtle hand-rubbed sheen at waist height, and delicate downward streaks under ledges instead of uniform dirt.
- **Right:** Damp dark base, hand-rubbed mid-band sheen, gravity streaks under ledges.
- **Avoid:** Cranking every band to maximum turns a lived-in building into a haunted house; keep wear subtle and motivated by floor contact, touch zones, and overhangs.
- **Page:** https://mikasawa.github.io/deepvocab/t/height-stratified-wear/

## Macro-Waviness

Adds gentle low-frequency waves to large flat planes so grazing light ripples softly across plaster, glass, and metal instead of exposing a dead CG polygon.

- **Code:** Perturb large architectural and metallic normals with subtle low-frequency macro-waviness (0.3–1.5° tilt across 0.4–2 m wavelengths) so raking light and reflections undulate naturally instead of reading as dead flat planes.
- **Prompt:** Give large walls, glass panes, and painted panels subtle macro-waviness that gently ripples under grazing raking light instead of looking mathematically flat and synthetic.
- **Right:** Gentle low-frequency waves ripple raking light across the wall and glass.
- **Avoid:** High-frequency bump noise reads as lumpy plastic or wet clay; keep amplitudes tiny and wavelengths broad so surfaces stay flat head-on and reveal ripples only at grazing angles.
- **Page:** https://mikasawa.github.io/deepvocab/t/macro-waviness/

## Fresnel Effect

Surfaces turn more mirror-like the more side-on you look at them.

- **Code:** Apply physically accurate Schlick Fresnel reflections (dielectric F0 ≈ 0.04) so grazing edges brighten naturally toward mirror.
- **Prompt:** Show physically realistic Fresnel reflections: soft and subtle head-on, brightening into crisp mirror glints along grazing edges.
- **Right:** The pane stays clear head-on and mirrors the room edge-on.
- **Avoid:** Adding a second Fresnel rim to an existing PBR shader doubles the edge response.
- **Page:** https://mikasawa.github.io/deepvocab/t/fresnel/

## Subsurface Scattering

Light sinks into skin, wax or leaves and glows back out softly, instead of bouncing off the surface.

- **Code:** Enable physically calibrated subsurface scattering (Burley SSS + thickness map) for soft backlit organic glow.
- **Prompt:** Add delicate subsurface scattering so light penetrates thin translucent edges and organic forms with a warm inner glow.
- **Right:** Light softens across the nose but pores still catch highlights.
- **Avoid:** A scene scale mismatch can turn skin into candle wax.
- **Page:** https://mikasawa.github.io/deepvocab/t/subsurface-scattering/

## Parallax Occlusion

Makes a flat texture look deep, with bricks that stick out and hide the gaps behind them.

- **Code:** Ray-march heightmaps with self-shadowed POM for genuine parallax occlusion depth on flat architectural surfaces.
- **Prompt:** Carve deep parallax occlusion depth into masonry, tiles, and relief surfaces so recessed joints visibly tuck behind raised edges.
- **Right:** Brick edges overlap the recessed joints as the camera slides.
- **Avoid:** The mesh silhouette stays flat. Model deep breaks along exposed edges.
- **Page:** https://mikasawa.github.io/deepvocab/t/parallax-occlusion-mapping/

## Gerstner Waves

Ocean waves with sharp peaks and wide flat valleys, like the real sea.

- **Code:** Displace water vertices with summed multi-directional Gerstner waves and analytical normals for pinched crests and broad troughs.
- **Prompt:** Shape open water with natural Gerstner waves: gently peaked crests, broad rolling troughs, and crisp grazing sky reflections.
- **Right:** Uneven crests lean into the swell.
- **Avoid:** Excess combined steepness folds the surface through itself.
- **Page:** https://mikasawa.github.io/deepvocab/t/gerstner-waves/

## Family of Angles

The set of positions from which a lamp reflects off a shiny surface straight into the camera.

- **Code:** Light the shiny surface by its family of angles: compute what the camera sees reflected in it, place one large softbox so its edge falls inside that zone for a smooth gradient, and keep every other light outside it.
- **Prompt:** Light the shiny surface by its family of angles: one large softbox is mirrored across it as a smooth bright gradient with a clean falloff, and there are no stray hotspots.
- **Right:** The same lamp moves into the wedge, and the blade turns bright from end to end.
- **Avoid:** The zone moves with the camera. A highlight tuned for one view is gone in the next, and a curved surface sees almost the whole room, so it needs very large sources.
- **Page:** https://mikasawa.github.io/deepvocab/t/family-of-angles/

## Primary, Secondary, Tertiary Forms

Build the big mass first, then the medium shapes that sit on it, and only then the fine surface detail.

- **Code:** Model this in primary, secondary and tertiary forms: lock the silhouette first, then add the medium structural shapes, then fine detail in selected areas only; do not jump from a primitive straight to surface noise.
- **Prompt:** Show clear primary, secondary and tertiary forms: a strong simple silhouette, medium structural shapes that explain how it is built, and fine detail only in a few selected places.
- **Right:** Shell plates, brow, neck folds and toes sit between the big shape and the fine texture.
- **Avoid:** Fine detail everywhere hides the medium shapes again. Leave quiet areas, and judge the first two passes in plain gray clay before any texture goes on.
- **Page:** https://mikasawa.github.io/deepvocab/t/primary-secondary-tertiary-forms/
