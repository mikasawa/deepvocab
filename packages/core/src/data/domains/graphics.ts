/**
 * Light & 3D — real-time WebGL2 studio scenes, draggable pictures and an HDR Bloom lab.
 * Canonical English base data; translations live in `src/i18n/locales/*`.
 */
import type { DomainDefinition } from '../../types/vocab';

export const GRAPHICS_DOMAIN: DomainDefinition = {
  id: 'graphics',
  name: '3D Graphics & Real-Time Rendering',
  shortName: '3D Graphics',
  tagline:
    'Trace a highlight from the light source to the final pixel, then fit it into a frame budget.',
  accentToken: '--accent-graphics',
  categories: [
    {
      id: 'lighting-gi',
      domainId: 'graphics',
      name: 'Lighting & Global Illumination',
      description: 'Place the sources and follow the light as it bounces around a room.',
      order: 1,
    },
    {
      id: 'shadows-occlusion',
      domainId: 'graphics',
      name: 'Shadows & Occlusion',
      description: 'Read the gap beneath a foot in the width and position of its shadow.',
      order: 2,
    },
    {
      id: 'reflections',
      domainId: 'graphics',
      name: 'Reflections',
      description: 'Keep reflected objects in place as the camera moves past them.',
      order: 3,
    },
    {
      id: 'pbr-materials',
      domainId: 'graphics',
      name: 'PBR Materials & Surfaces',
      description:
        'Shape the highlights, relief and wear that distinguish brass from painted plastic.',
      order: 4,
    },
    {
      id: 'geometry-culling',
      domainId: 'graphics',
      name: 'Geometry & Culling',
      description: 'Spend triangles on visible contours and edges that catch the light.',
      order: 5,
    },
    {
      id: 'atmosphere-sky',
      domainId: 'graphics',
      name: 'Atmosphere & Sky',
      description: 'Carry sunlight through haze, cloud banks and shafts of dust.',
      order: 6,
    },
    {
      id: 'water',
      domainId: 'graphics',
      name: 'Water',
      description: 'Connect wave motion at the surface to light patterns on the bed.',
      order: 7,
    },
    {
      id: 'post-camera',
      domainId: 'graphics',
      name: 'Post-Processing & Camera',
      description: 'Control focus and exposure from a dim interior to a sunlit window.',
      order: 8,
    },
    {
      id: 'composition',
      domainId: 'graphics',
      name: 'Composition & Edges',
      description: 'Arrange dark, light and outlines before you spend time on detail.',
      order: 9,
    },
  ],
  terms: [
    {
      id: 'motivated-lighting',
      term: 'Motivated Lighting',
      aliases: ['Source Motivation'],
      domainId: 'graphics',
      categoryId: 'lighting-gi',
      level: 'core',
      summary: 'Every light in the scene has a believable source, like a window, lamp or screen.',
      explanation:
        'In a good film scene you can always tell where light comes from: the warm glow from a desk lamp, the blue from a TV, the bright patch from a window. Motivated lighting means every light is explained by such a source, even if the real light is a big softbox off-screen. Shadows and eye reflections must still point back to it.',
      naiveVsCraft: {
        naive: 'A frontal light follows the camera.',
        craft: 'The face darkens as the actor turns from the window.',
      },
      insteadOf: ['lighting feels fake', 'where is that light coming from'],
      promptFragment:
        'Use motivated lighting from visible practical fixtures with inverse-square decay; cut ambient fill below 0.15.',
      imagePrompt:
        'Use motivated lighting: every highlight and shadow comes from a visible light source in the scene, with zero flat fill.',
      triggerHighlight: 'motivated lighting',
      pitfall: 'A second strong key can imply a window on a solid wall.',
      relatedIds: ['kelvin-color-temperature', 'rim-light', 'gobos', 'color-bleeding'],
      specimenId: 'studio3d-motivated-lighting',
    },
    {
      id: 'rim-light',
      term: 'Rim Light',
      aliases: ['Edge Light', 'Kicker'],
      domainId: 'graphics',
      categoryId: 'lighting-gi',
      level: 'core',
      summary:
        'A light from behind that outlines the edges of a subject so it pops off the background.',
      explanation:
        'Picture someone standing in front of a sunset: their hair and shoulders get a thin glowing outline. That rim of light separates them from a dark background. Rim light places a source behind the subject; the bright strip appears on edges that face it, and its width depends on how curved the surface is and how big the light is.',
      naiveVsCraft: {
        naive: 'A white outline surrounds the entire figure.',
        craft: 'A strip of light breaks at the collar and returns on the hair.',
      },
      insteadOf: [
        'the figure disappears into the background',
        'the character has a sticker outline',
      ],
      promptFragment:
        'Add a narrow rear kicker SpotLight (145° behind camera) for a crisp rim light separating the silhouette from darkness.',
      imagePrompt:
        'Add a crisp rim light from behind to trace the silhouette edge and cleanly separate the subject from the dark background.',
      triggerHighlight: 'rim light',
      pitfall: 'A view-dependent rim with no visibility test shines through the collar.',
      relatedIds: ['motivated-lighting', 'volumetric-fog', 'fresnel'],
      specimenId: 'studio3d-rim-light',
    },
    {
      id: 'volumetric-fog',
      term: 'Volumetric Fog',
      aliases: ['Froxel Fog', 'Participating Media'],
      domainId: 'graphics',
      categoryId: 'atmosphere-sky',
      level: 'intermediate',
      summary:
        'Real 3D fog that actually catches flashlight beams and casts shadows through the air.',
      explanation:
        'Unlike old-school fog that just slaps a flat grey veil over distant objects, volumetric fog divides the air in front of the camera into a 3D grid of cells ("froxels"). Each cell knows how thick the mist is and which lights reach it, so a car’s headlights carve glowing cones right through the night air.',
      naiveVsCraft: {
        naive: 'A white overlay washes out every lamp.',
        craft: 'Only the air inside the beam lights up.',
      },
      insteadOf: ['fog looks like a white overlay', 'the flashlight leaves a trail'],
      promptFragment:
        'Add anisotropic volumetric fog (Henyey-Greenstein g≈0.65) and shadow-mapped god rays to separate scene depth.',
      imagePrompt:
        'Add subtle volumetric fog with directional light shafts and aerial perspective to separate depth layers.',
      triggerHighlight: 'volumetric fog',
      pitfall: 'Long history weights smear moving flashlights.',
      relatedIds: ['gobos', 'rim-light', 'bloom', 'motivated-lighting'],
      specimenId: 'studio3d-volumetric-fog',
    },
    {
      id: 'gobos',
      term: 'Gobos',
      aliases: ['Cookies', 'Light Cookies', 'Light Functions', 'Cucoloris'],
      domainId: 'graphics',
      categoryId: 'lighting-gi',
      level: 'intermediate',
      summary:
        'A stencil placed in front of a light that projects dappled leaves, window blinds, or cloud shadows across a room.',
      explanation:
        'In movies, lighting crews slide a cut-out plate ("gobo" — goes before optics) in front of a spotlight to cast leafy shadows or noir venetian-blind stripes, hinting at a whole world just outside the camera frame. In 3D, a simple mask texture on a light adds that instant atmosphere for almost zero GPU cost.',
      naiveVsCraft: {
        naive: 'An even, clean spotlight disc on the floor.',
        craft:
          'A slowly swaying leaf cookie breaks the key light into dapples, motivated by an unseen tree.',
      },
      insteadOf: [
        'wall looks empty',
        'the light is too clean and boring',
        'the room feels empty outside the frame',
        'spotlight looks like a flashlight circle',
      ],
      promptFragment:
        'Attach a monochrome gobo / light cookie mask to the key light with subtle UV drift to break up blank lit surfaces.',
      imagePrompt:
        'Project subtle gobo shadows (foliage, blinds, or architectural frames) across flat surfaces to break up uniform light.',
      triggerHighlight: 'gobo',
      pitfall:
        'Razor-sharp cookies at every distance read as a texture stamp, not as shadow from a real object.',
      relatedIds: ['motivated-lighting', 'volumetric-fog', 'pcss'],
      specimenId: 'studio3d-gobos',
    },
    {
      id: 'color-bleeding',
      term: 'Color Bleeding',
      aliases: ['Colour Bleeding', 'Diffuse Interreflection'],
      domainId: 'graphics',
      categoryId: 'lighting-gi',
      level: 'core',
      summary: 'A colored wall tints nearby objects with its color through bounced light.',
      explanation:
        'Put a white vase next to a red wall and the side facing the wall turns faintly pink. Light hits the red paint, picks up its color and bounces onto the vase. Color bleeding is what makes objects feel like they share the same space; without it, everything looks pasted in separately.',
      naiveVsCraft: {
        naive: 'A red grade tints the whole vase.',
        craft: 'Only the side exposed to the wall warms up.',
      },
      insteadOf: [
        'the red rug has no effect on the room',
        'objects look pasted in',
        'everything nearby turns pink',
      ],
      promptFragment:
        'Enable multi-bounce diffuse GI (lightmaps, DDGI, or SH probes) for realistic color bleeding into neighboring shadows.',
      imagePrompt:
        'Add natural color bleeding so strongly lit colored surfaces subtly tint adjacent shadows with bounce light.',
      triggerHighlight: 'color bleeding',
      pitfall: 'Overbright saturated albedo turns a subtle reflex into a neon spill.',
      relatedIds: ['multi-bounce-gi', 'motivated-lighting', 'gtao'],
      specimenId: 'studio3d-color-bleeding',
    },
    {
      id: 'contact-shadows',
      term: 'Contact Shadows',
      aliases: ['Screen-Space Contact Shadows'],
      domainId: 'graphics',
      categoryId: 'shadows-occlusion',
      level: 'core',
      summary:
        'Tiny sharp shadows exactly where objects touch the ground, so they don’t look like they float.',
      explanation:
        'Look at a shoe on a floor: there’s a thin dark line right where the sole meets the ground. Regular shadow maps are too coarse to catch it, so characters look like they hover a few centimeters up. Contact shadows march a few short steps through screen depth toward the light to recover those tiny touch points.',
      naiveVsCraft: {
        naive: 'A bright seam runs under the boot.',
        craft: 'The heel sits firmly while the raised toe leaves a gap.',
      },
      insteadOf: ['feet look floaty', 'objects look pasted in', 'the mug floats above the table'],
      promptFragment:
        'Add short screen-space contact shadows toward the key light (0.05–0.25 m) so grounded objects never float.',
      imagePrompt:
        'Ground every resting object with tight, dark contact shadows right where its base meets the supporting surface.',
      triggerHighlight: 'contact shadows',
      pitfall: 'Long traces invent shadows across unrelated depth layers.',
      relatedIds: ['pcss', 'gtao', 'specular-occlusion'],
      specimenId: 'studio3d-contact-shadows',
    },
    {
      id: 'bevel-edges',
      term: 'Bevel & Chamfer Edges',
      aliases: ['Bevel', 'Chamfer'],
      domainId: 'graphics',
      categoryId: 'geometry-culling',
      level: 'core',
      summary:
        'Replaces razor-sharp 90-degree CG corners with tiny angled or rounded edges that catch a thin glint of light.',
      explanation:
        'Look at the edge of your desk, phone, or laptop: almost nothing in the real world ends in a mathematically sharp knife edge. Even a millimeter-wide bevel catches a crisp hairline highlight that separates one surface from the next and instantly makes a 3D model feel solid and manufactured instead of like a default cube.',
      naiveVsCraft: {
        naive: 'Two panels meet at a mathematically sharp corner.',
        craft: 'A hairline reflection separates the panels.',
      },
      insteadOf: ['the edges look computer generated', 'the box has no edge highlights'],
      promptFragment:
        'Add 1–3 mm beveled edges or weighted-normal chamfers on hard surfaces so grazing light catches clean specular rims.',
      imagePrompt:
        'Give hard surfaces precision beveled edges that catch thin, luminous highlights along every corner instead of razor-sharp CG lines.',
      triggerHighlight: 'beveled edges',
      pitfall: 'One oversized radius makes sheet metal look like a foam toy.',
      relatedIds: ['edge-wear', 'microfacet-roughness', 'fresnel'],
      specimenId: 'studio3d-bevel-edges',
    },
    {
      id: 'microfacet-roughness',
      term: 'Microfacet Roughness',
      aliases: ['Roughness Map', 'Surface Roughness'],
      domainId: 'graphics',
      categoryId: 'pbr-materials',
      level: 'core',
      summary:
        'How rough a surface is decides whether its reflections look sharp like a mirror or blurry like brushed metal.',
      explanation:
        'A polished spoon shows a crisp reflection of the window; a brushed steel pan shows only a soft blurry stripe. Up close, rough surfaces are covered in tiny scratches pointing every which way, each reflecting in a slightly different direction. Microfacet models (usually GGX) use one roughness value to describe how spread out those tiny mirrors are.',
      naiveVsCraft: {
        naive: 'One gloss value makes the entire door look moulded.',
        craft: 'Frequent handling polishes just the thumb rest.',
      },
      insteadOf: ['looks like plastic', 'everything looks wet', 'all the highlights are identical'],
      promptFragment:
        'Drive PBR microfacet roughness from authored roughness maps (never one scalar), separating polished, satin, and matte zones.',
      imagePrompt:
        'Use varied microfacet roughness across materials: crisp glints on smooth accents next to soft satin and matte textures.',
      triggerHighlight: 'microfacet roughness',
      pitfall:
        'A gloss map has the opposite convention in many pipelines. Check before packing channels.',
      relatedIds: ['fresnel', 'specular-occlusion', 'bevel-edges', 'edge-wear'],
      specimenId: 'studio3d-microfacet-roughness',
    },
    {
      id: 'specular-occlusion',
      term: 'Specular Occlusion',
      aliases: ['Specular AO', 'GTSO'],
      domainId: 'graphics',
      categoryId: 'shadows-occlusion',
      level: 'intermediate',
      summary:
        'Stops shiny surfaces from reflecting the bright sky when they are tucked deep inside crevices or under roofs.',
      explanation:
        'Look underneath a metal shelf in a garage: you shouldn’t see a bright blue sky gleaming on its underside, because the shelf itself is blocking the sky. Specular occlusion checks whether a surface’s reflection direction is actually open to the environment or blocked by nearby geometry, killing those weird glowing cracks on metal.',
      naiveVsCraft: {
        naive: 'Sky shines through the underside of a shelf.',
        craft: 'The glint appears only at the open edge.',
      },
      insteadOf: ['metal glows in cracks', 'sky reflections leak indoors'],
      promptFragment:
        'Derive specular occlusion from cavity AO and roughness (Lagarde formula) so recessed crevices never leak bright sky reflections.',
      imagePrompt:
        'Apply realistic specular occlusion inside deep grooves, vents, and overhangs so dark recesses block stray sky reflections.',
      triggerHighlight: 'specular occlusion',
      pitfall: 'Scalar diffuse AO can erase a valid mirror reflection through a narrow gap.',
      relatedIds: ['gtao', 'microfacet-roughness', 'contact-shadows', 'fresnel'],
      specimenId: 'studio3d-specular-occlusion',
    },
    {
      id: 'edge-wear',
      term: 'Edge Wear',
      aliases: ['Curvature-Based Edge Wear', 'Curvature Map', 'Wear and Tear'],
      domainId: 'graphics',
      categoryId: 'pbr-materials',
      level: 'intermediate',
      summary:
        'Automatically finds exposed corners and ridges where paint chips off and bare metal peeks through.',
      explanation:
        'Pick up an old metal toolbox or camera: the paint isn’t worn evenly across flat sides — it’s chipped along the sharp corners and right where hands grab the latch. Curvature maps detect those sticking-out edges, and combining them with a handling mask adds believable, lived-in wear instead of a fake silver outline everywhere.',
      naiveVsCraft: {
        naive: 'Every bevel has a silver outline.',
        craft: 'Bare metal peeks through near the latch.',
      },
      insteadOf: ['the prop looks factory new', 'all the edges are scratched the same'],
      promptFragment:
        'Mask paint chips and roughness polish with baked convex curvature-based edge wear instead of uniform grunge overlays.',
      imagePrompt:
        'Add restrained curvature-based edge wear: micro-chips and polish only on exposed ridges and contact points, keeping flat faces clean.',
      triggerHighlight: 'curvature-based edge wear',
      pitfall: 'A baked curvature map can include UV seams and triangulation marks.',
      relatedIds: [
        'bevel-edges',
        'microfacet-roughness',
        'height-stratified-wear',
        'macro-waviness',
      ],
      specimenId: 'studio3d-edge-wear',
    },
    {
      id: 'height-stratified-wear',
      term: 'Height-Stratified Wear',
      aliases: ['Height-Stratified Weathering', 'Grounded Weathering', 'Vertical Grime'],
      domainId: 'graphics',
      categoryId: 'pbr-materials',
      level: 'intermediate',
      summary:
        'Places damp base marks, hand-rubbed sheen, and gravity streaks in physical height bands instead of scattering uniform grunge everywhere.',
      explanation:
        'Walk down any real hallway or street and weathering follows gravity and human reach. The bottom 25 cm near the floor collects dark damp splash marks and boot scuffs; waist-to-shoulder height around doors and switches gets polished smooth from thousands of hands; upper ledges gather downward water streaks and rising warm-air soot. Real walls tell a vertical story instead of wearing one flat sheet of random noise.',
      naiveVsCraft: {
        naive: 'Uniform Perlin grunge clouds the entire wall equally.',
        craft: 'Damp dark base, hand-rubbed mid-band sheen, gravity streaks under ledges.',
      },
      insteadOf: [
        'the dirt looks pasted on evenly',
        'the wall looks like random grunge noise',
        'the aging feels fake and flat',
      ],
      promptFragment:
        'Drive surface aging with world-space height-stratified wear: damp dark splash band near floor contact, hand-polished satin roughness at reach height, and gravity streaks below overhangs instead of uniform grunge.',
      imagePrompt:
        'Show realistic height-stratified wear on walls and structures: damp darkened splash marks along the base, subtle hand-rubbed sheen at waist height, and delicate downward streaks under ledges instead of uniform dirt.',
      triggerHighlight: 'height-stratified wear',
      pitfall:
        'Cranking every band to maximum turns a lived-in building into a haunted house; keep wear subtle and motivated by floor contact, touch zones, and overhangs.',
      relatedIds: ['edge-wear', 'microfacet-roughness', 'macro-waviness', 'contact-shadows'],
      specimenId: 'studio3d-height-stratified-wear',
    },
    {
      id: 'macro-waviness',
      term: 'Macro-Waviness',
      aliases: ['Surface Waviness', 'Trowel Imperfection', 'Raking Light Relief', 'Oil-Canning'],
      domainId: 'graphics',
      categoryId: 'pbr-materials',
      level: 'intermediate',
      summary:
        'Adds gentle low-frequency waves to large flat planes so grazing light ripples softly across plaster, glass, and metal instead of exposing a dead CG polygon.',
      explanation:
        'No real wall, window pane, or sheet-metal panel is mathematically flat. Hand-troweled plaster bows by a few millimeters across a meter; tempered glass warps subtly between mullions; stamped aluminum oil-cans between seams. You barely notice it head-on, yet the moment raking light skims across the plane, those broad low-frequency normal undulations turn a sterile computer quad into something unmistakably physical.',
      naiveVsCraft: {
        naive: 'A mathematically flat polygon casts a rigid laser-straight highlight.',
        craft: 'Gentle low-frequency waves ripple raking light across the wall and glass.',
      },
      insteadOf: [
        'walls look like flat polygons',
        'large surfaces feel mathematically dead',
        'the glass reflection looks too rigid and CG',
      ],
      promptFragment:
        'Perturb large architectural and metallic normals with subtle low-frequency macro-waviness (0.3–1.5° tilt across 0.4–2 m wavelengths) so raking light and reflections undulate naturally instead of reading as dead flat planes.',
      imagePrompt:
        'Give large walls, glass panes, and painted panels subtle macro-waviness that gently ripples under grazing raking light instead of looking mathematically flat and synthetic.',
      triggerHighlight: 'macro-waviness',
      pitfall:
        'High-frequency bump noise reads as lumpy plastic or wet clay; keep amplitudes tiny and wavelengths broad so surfaces stay flat head-on and reveal ripples only at grazing angles.',
      relatedIds: ['microfacet-roughness', 'height-stratified-wear', 'bevel-edges', 'fresnel'],
      specimenId: 'studio3d-macro-waviness',
    },
    {
      id: 'fresnel',
      term: 'Fresnel Effect',
      aliases: ['Fresnel', 'Schlick Approximation', 'F0'],
      domainId: 'graphics',
      categoryId: 'reflections',
      level: 'core',
      summary: 'Surfaces turn more mirror-like the more side-on you look at them.',
      explanation:
        'Look straight down into a pond and you see the bottom; look across it toward the far shore and it becomes a mirror of the sky. Windows, car paint, wet roads and even skin do the same. Shaders model this with Schlick’s approximation: reflectance starts at a base value F₀ when you look head-on and climbs toward 100% as the view gets more side-on.',
      naiveVsCraft: {
        naive: 'Glass reflects a fixed fraction at every angle.',
        craft: 'The pane stays clear head-on and mirrors the room edge-on.',
      },
      insteadOf: ['looks plastic', 'glass looks painted on', 'water is a mirror from every angle'],
      promptFragment:
        'Apply physically accurate Schlick Fresnel reflections (dielectric F0 ≈ 0.04) so grazing edges brighten naturally toward mirror.',
      imagePrompt:
        'Show physically realistic Fresnel reflections: soft and subtle head-on, brightening into crisp mirror glints along grazing edges.',
      triggerHighlight: 'Fresnel reflections',
      pitfall: 'Adding a second Fresnel rim to an existing PBR shader doubles the edge response.',
      relatedIds: ['microfacet-roughness', 'specular-occlusion', 'rim-light', 'gerstner-waves'],
      specimenId: 'fresnel-brdf',
    },
    {
      id: 'tone-mapping',
      term: 'Tone Mapping',
      aliases: ['HDR Tone Mapping', 'ACES', 'AgX', 'Filmic', 'Reinhard'],
      domainId: 'graphics',
      categoryId: 'post-camera',
      level: 'core',
      summary:
        'Squeezes very bright light into what a screen can show without turning it flat white.',
      explanation:
        'Real sunlight is thousands of times brighter than a lamp, but your monitor can only show so much. Without tone mapping everything bright clips into the same flat white. A tone mapper gently rolls off the brightest values — like film or a good camera — so a sunlit curtain and a glowing bulb still look different and keep their color.',
      naiveVsCraft: {
        naive: 'The entire window clips to white.',
        craft: 'The curtain keeps its folds beside a brilliant sky.',
      },
      insteadOf: [
        'everything blows out to white',
        'bright colours turn into flat patches',
        'highlights are clipped',
      ],
      promptFragment:
        'Apply AgX or ACES filmic tone mapping in linear HDR space so bright highlights roll off smoothly without harsh hue skew or clipping.',
      imagePrompt:
        'Grade highlights with rich filmic tone mapping: velvety shoulder roll-off in bright light and deep, clean shadow contrast.',
      triggerHighlight: 'filmic tone mapping',
      pitfall: 'A fitted RGB curve alone does not reproduce the entire ACES colour pipeline.',
      relatedIds: ['bloom', 'kelvin-color-temperature', 'bokeh-depth-of-field'],
      specimenId: 'tonemapping-hdr',
    },
    {
      id: 'subsurface-scattering',
      term: 'Subsurface Scattering',
      aliases: ['SSS', 'BSSRDF'],
      domainId: 'graphics',
      categoryId: 'pbr-materials',
      level: 'intermediate',
      summary:
        'Light sinks into skin, wax or leaves and glows back out softly, instead of bouncing off the surface.',
      explanation:
        'Hold a flashlight behind your fingers and they glow red; a candle looks soft and warm near its edges. That’s light entering the material, scattering inside, and coming out somewhere else. Subsurface scattering models this, which is why skin without it looks like gray plastic or stone. Red light travels farthest in skin, so shadow edges turn warm.',
      naiveVsCraft: {
        naive: 'The whole face gets a beauty blur.',
        craft: 'Light softens across the nose but pores still catch highlights.',
      },
      insteadOf: ['skin looks waxy', 'ears look like solid stone', 'wax looks like chalk'],
      promptFragment:
        'Enable physically calibrated subsurface scattering (Burley SSS + thickness map) for soft backlit organic glow.',
      imagePrompt:
        'Add delicate subsurface scattering so light penetrates thin translucent edges and organic forms with a warm inner glow.',
      triggerHighlight: 'subsurface scattering',
      pitfall: 'A scene scale mismatch can turn skin into candle wax.',
      relatedIds: ['microfacet-roughness', 'rim-light', 'fresnel'],
      specimenId: 'subsurface-scattering',
    },
    {
      id: 'bokeh-depth-of-field',
      term: 'Depth of Field & Bokeh',
      aliases: ['Bokeh Depth of Field', 'DoF', 'DOF', 'Bokeh', 'Circle of Confusion'],
      domainId: 'graphics',
      categoryId: 'post-camera',
      level: 'intermediate',
      summary:
        'Keeps the subject sharp and blurs the background into soft discs of light, like a real camera.',
      explanation:
        'Take a portrait with a phone in portrait mode: the face is sharp, and the city lights behind turn into soft round blobs. A real lens can only focus at one distance; everything nearer or farther blurs more the farther it is from that plane. Depth of field recreates this, and bokeh is the shape of those blurred highlights — set by the lens aperture.',
      naiveVsCraft: {
        naive: 'A uniform blur cuts around the subject.',
        craft: 'Streetlights become aperture shapes while the eyes stay crisp.',
      },
      insteadOf: ['the blur looks like portrait mode cutout', 'background lights look like mush'],
      promptFragment:
        'Compute physical circle-of-confusion bokeh depth of field with near/far separation so out-of-focus highlights form crisp optical discs.',
      imagePrompt:
        'Focus crisply on the subject with shallow bokeh depth of field that melts background highlights into smooth optical discs.',
      triggerHighlight: 'bokeh depth of field',
      pitfall:
        'One depth sample per pixel cannot recover the hidden background behind a wide foreground blur.',
      relatedIds: ['bloom', 'tone-mapping', 'volumetric-fog'],
      specimenId: 'depth-of-field',
    },
    {
      id: 'bloom',
      term: 'HDR Bloom',
      aliases: ['Physically Plausible Bloom', 'Bloom', 'Veiling Glare'],
      domainId: 'graphics',
      categoryId: 'post-camera',
      level: 'intermediate',
      summary: 'A soft glow around very bright things, like a street lamp at night.',
      explanation:
        'Look at a street lamp at night and you see a soft halo spilling into the dark around it: your eye and camera lenses scatter a little of all the light that reaches them. Bloom recreates that. Every pixel spreads a few percent of its light around it, but only the brightest sources give enough for you to see: a tight bright core and a wide faint haze.',
      naiveVsCraft: {
        naive: 'A hard threshold gives every bulb a neon ring.',
        craft: 'The glow falls away gradually with distance.',
      },
      insteadOf: ['everything has a neon halo', 'bright lamps have no glow'],
      promptFragment:
        'Use energy-conserving multi-mip physically plausible bloom (low blend 0.03–0.06, no hard threshold) so only true HDR sources glow.',
      imagePrompt:
        'Add a restrained, physically plausible bloom: a soft optical halo blooming gently around the brightest light sources, never milky haze.',
      triggerHighlight: 'physically plausible bloom',
      pitfall: 'An additive blur with no normalization lifts the whole image and changes exposure.',
      relatedIds: ['tone-mapping', 'bokeh-depth-of-field', 'volumetric-fog'],
      specimenId: 'bloom-hdr',
    },
    {
      id: 'pcss',
      term: 'PCSS Soft Shadows',
      aliases: ['Percentage-Closer Soft Shadows', 'PCSS', 'Contact Hardening Shadows'],
      domainId: 'graphics',
      categoryId: 'shadows-occlusion',
      level: 'deep',
      summary: 'Shadows that are sharp where an object touches the ground and blurry farther away.',
      explanation:
        'Hold a pencil upright on a desk under a lamp: the shadow is crisp at the tip touching the desk and fuzzy at the far end. The bigger the light and the bigger the gap between object and floor, the blurrier the shadow. PCSS (percentage-closer soft shadows) measures that gap per pixel and widens the blur to match.',
      naiveVsCraft: {
        naive: 'The chair legs and seat cast equally blurry shadows.',
        craft: 'The feet print sharply while the seat casts a soft patch.',
      },
      insteadOf: ['shadows look airbrushed', 'the whole shadow is razor sharp'],
      promptFragment:
        'Use PCSS blocker search for contact-hardening soft shadows: razor-sharp at contact, softening smoothly with distance.',
      imagePrompt:
        'Render natural contact-hardening soft shadows that stay crisp at contact points and soften gracefully farther out.',
      triggerHighlight: 'contact-hardening soft shadows',
      pitfall: 'Using nonlinear depth in the distance ratio distorts the penumbra.',
      relatedIds: ['contact-shadows', 'gobos', 'gtao'],
      specimenId: 'pcss-contact-shadows',
    },
    {
      id: 'gtao',
      term: 'GTAO Ambient Occlusion',
      aliases: [
        'Ground Truth Ambient Occlusion',
        'GTAO',
        'SSAO',
        'Ambient Occlusion',
        'AO',
        'HBAO+',
        'Screen-Space Ambient Occlusion',
      ],
      domainId: 'graphics',
      categoryId: 'shadows-occlusion',
      level: 'deep',
      summary: 'Soft darkening in corners and under objects, where less light can reach.',
      explanation:
        'Look at the corner where two walls meet, or the floor right under a sofa: it’s slightly darker, because less of the surrounding light can get in. Ambient occlusion adds that subtle shading so objects sit on the ground instead of floating. GTAO (ground-truth ambient occlusion) estimates it from the depth buffer by checking how much nearby geometry rises above each point.',
      naiveVsCraft: {
        naive: 'Every outline gets a dirty halo.',
        craft: 'Only tight recesses lose diffuse fill.',
      },
      insteadOf: ['corners look dirty', 'the grooves have no depth'],
      promptFragment:
        'Compute horizon-based GTAO ambient occlusion with multi-bounce albedo so corners darken without muddy gray halos.',
      imagePrompt:
        'Deepen tight crevices, corners, and undersides with subtle ambient occlusion so forms feel solidly seated together.',
      triggerHighlight: 'ambient occlusion',
      pitfall: 'Multiplying the final image by AO darkens direct sunlight too.',
      relatedIds: ['contact-shadows', 'specular-occlusion', 'multi-bounce-gi'],
      specimenId: 'ambient-occlusion',
    },
    {
      id: 'multi-bounce-gi',
      term: 'Multi-Bounce GI',
      aliases: [
        'Multi-Bounce Global Illumination',
        'Global Illumination',
        'GI',
        'Multi-Bounce Indirect Light',
        'Radiosity',
      ],
      domainId: 'graphics',
      categoryId: 'lighting-gi',
      level: 'intermediate',
      summary: 'Light bouncing around a room several times, filling shadows and corners.',
      explanation:
        'Sunlight through a window hits the floor, bounces up to the ceiling, then into the hallway — that’s why a room is never pitch-black in the parts the sun doesn’t touch directly. Each bounce is a bit dimmer because surfaces absorb some light. Multi-bounce global illumination (GI) simulates several of those bounces instead of just one.',
      naiveVsCraft: {
        naive: 'The stairwell goes black past the first corner.',
        craft: 'The landing still catches a faint wash from the wall.',
      },
      insteadOf: ['corners turn into black holes', 'light stops at the doorway'],
      promptFragment:
        'Enable multi-bounce indirect light (3+ diffuse bounces) with energy conservation so recesses stay softly readable.',
      imagePrompt:
        'Fill recessed corners with gentle multi-bounce indirect light so shadows stay luminous and layered rather than dead black.',
      triggerHighlight: 'multi-bounce indirect light',
      pitfall: 'Reinjecting the full accumulated light at every step makes the room gain energy.',
      relatedIds: ['color-bleeding', 'gtao', 'motivated-lighting'],
      specimenId: 'bounce-gi',
    },
    {
      id: 'kelvin-color-temperature',
      term: 'Kelvin Color Temp',
      aliases: ['Kelvin Color Temperature', 'CCT', 'Correlated Color Temperature'],
      domainId: 'graphics',
      categoryId: 'lighting-gi',
      level: 'core',
      summary: 'A number for how warm (orange) or cool (blue) a light looks.',
      explanation:
        'A candle is deep orange, a kitchen bulb is warm yellow, noon daylight is neutral, an overcast sky is bluish. Kelvin puts a number on that: around 1900 K for candlelight, 2700 K for a home lamp, 6500 K for daylight. Mixing warm and cool sources in one scene is what makes a room at dusk feel cosy against the blue window.',
      naiveVsCraft: {
        naive: 'An orange filter warms the whole frame.',
        craft: 'Warm lamplight meets cool daylight on the same page.',
      },
      insteadOf: ['all the lights are the same white', 'the room feels sterile'],
      promptFragment:
        'Set every light by physical Kelvin color temperature (2700K–3200K warm keys vs 6500K–9000K cool sky fill) for clean contrast.',
      imagePrompt:
        'Separate warm and cool zones with realistic Kelvin color temperature: amber practical glow against crisp blue shadow fill.',
      triggerHighlight: 'Kelvin color temperature',
      pitfall: 'Temperature alone cannot describe a green fluorescent cast.',
      relatedIds: ['motivated-lighting', 'tone-mapping', 'color-bleeding'],
      specimenId: 'kelvin-lighting',
    },
    {
      id: 'parallax-occlusion-mapping',
      term: 'Parallax Occlusion',
      aliases: ['Parallax Occlusion Mapping', 'POM', 'Height Field Ray Marching'],
      domainId: 'graphics',
      categoryId: 'pbr-materials',
      level: 'intermediate',
      summary:
        'Makes a flat texture look deep, with bricks that stick out and hide the gaps behind them.',
      explanation:
        'Walk past a real brick wall and the deep mortar lines hide behind the bricks as your angle changes; on a flat painted texture they never move. Parallax occlusion mapping (POM) reads a height map and shifts which part of the texture you see based on the camera angle, so stones and cracks appear to have real depth without extra geometry.',
      naiveVsCraft: {
        naive: 'The grout looks printed on a flat card.',
        craft: 'Brick edges overlap the recessed joints as the camera slides.',
      },
      insteadOf: ['bricks look like wallpaper', 'the grooves vanish from the side'],
      promptFragment:
        'Ray-march heightmaps with self-shadowed POM for genuine parallax occlusion depth on flat architectural surfaces.',
      imagePrompt:
        'Carve deep parallax occlusion depth into masonry, tiles, and relief surfaces so recessed joints visibly tuck behind raised edges.',
      triggerHighlight: 'parallax occlusion depth',
      pitfall: 'The mesh silhouette stays flat. Model deep breaks along exposed edges.',
      relatedIds: ['edge-wear', 'bevel-edges', 'gtao'],
      specimenId: 'pom-parallax',
    },
    {
      id: 'gerstner-waves',
      term: 'Gerstner Waves',
      aliases: ['Trochoidal Waves'],
      domainId: 'graphics',
      categoryId: 'water',
      level: 'intermediate',
      summary: 'Ocean waves with sharp peaks and wide flat valleys, like the real sea.',
      explanation:
        'Watch a floating cork: it doesn’t just bob up and down, it moves in a small circle — forward on the crest, back in the trough. That sideways motion bunches the water together at the top into a sharp peak and stretches it out at the bottom into a wide valley. Gerstner waves move every vertex in that circle, summed over several wave directions.',
      naiveVsCraft: {
        naive: 'Parallel sine ridges rise and fall like pistons.',
        craft: 'Uneven crests lean into the swell.',
      },
      insteadOf: ['waves look like rolling tubes', 'water moves straight up and down'],
      promptFragment:
        'Displace water vertices with summed multi-directional Gerstner waves and analytical normals for pinched crests and broad troughs.',
      imagePrompt:
        'Shape open water with natural Gerstner waves: gently peaked crests, broad rolling troughs, and crisp grazing sky reflections.',
      triggerHighlight: 'Gerstner waves',
      pitfall: 'Excess combined steepness folds the surface through itself.',
      relatedIds: ['fresnel', 'macro-waviness', 'microfacet-roughness'],
      specimenId: 'gerstner-waves',
    },
    {
      id: 'negative-fill',
      term: 'Negative Fill',
      aliases: ['Black Flag', 'Subtractive Lighting'],
      domainId: 'graphics',
      categoryId: 'lighting-gi',
      level: 'intermediate',
      summary:
        'Something black beside the subject soaks up bounced light, so the shadow side gets darker without touching a lamp.',
      explanation:
        'In a pale room the walls act as weak lamps: they throw light back into every shadow, and a face goes flat. Film crews stand a black flag or a sheet of black cloth just out of frame on the shadow side. The wall behind it no longer reaches the face, so the shadow deepens and the cheekbone appears. The lit side hardly changes, because its light comes from the lamp. Start about two stops below the lit side and move the black closer or further away to adjust.',
      naiveVsCraft: {
        naive: 'The walls fill the shadow, and both cheeks have nearly the same value.',
        craft:
          'The shadow cheek falls two stops below the lit one; the lit cheek and the wall stay as they were.',
      },
      insteadOf: [
        'the face has no shape',
        'the lighting is flat even though I added more lights',
        'shadows look gray and milky',
      ],
      promptFragment:
        'Add negative fill on the shadow side: a large black, non-reflective card just out of frame that blocks ambient and bounce light, with the key light unchanged and no extra lamp.',
      imagePrompt:
        'Use negative fill: a black surface just out of frame absorbs the bounced light, so the shadow side of the subject falls deep and shapely while the lit side stays the same.',
      triggerHighlight: 'negative fill',
      pitfall:
        'Turning down the ambient light instead darkens the whole picture. Negative fill works on one side only, and it needs bounced light to take away: in a black room it does nothing.',
      relatedIds: ['motivated-lighting', 'multi-bounce-gi', 'lost-and-found-edges'],
      specimenId: 'studio3d-negative-fill',
      tags: ['lighting', 'portrait', 'contrast'],
    },
    {
      id: 'family-of-angles',
      term: 'Family of Angles',
      aliases: ['Light: Science and Magic', 'Specular Zone'],
      domainId: 'graphics',
      categoryId: 'reflections',
      level: 'deep',
      summary:
        'The set of positions from which a lamp reflects off a shiny surface straight into the camera.',
      explanation:
        'Polished metal has no brightness of its own. It shows whatever stands where the camera’s line of sight lands after it bounces off. Trace that line from the camera to both ends of the surface, reflect it, and you get a wedge in space: the family of angles. A lamp inside the wedge makes the metal glow. A lamp outside it leaves no mirror image in flat, polished metal, however strong it is, and the metal shows the rest of the room instead. So plan backwards from the camera: fill the wedge with a large soft source for bright metal, keep it empty to remove glare, or let the edge of the source end inside it for a smooth gradient.',
      naiveVsCraft: {
        naive:
          'A strong lamp stands outside the wedge, and the blade stays black while the lemon next to it is well lit.',
        craft: 'The same lamp moves into the wedge, and the blade turns bright from end to end.',
      },
      insteadOf: [
        'the metal looks flat and gray',
        "there's an ugly hotspot and moving the light doesn't help",
        'the screen is covered in glare',
      ],
      promptFragment:
        'Light the shiny surface by its family of angles: compute what the camera sees reflected in it, place one large softbox so its edge falls inside that zone for a smooth gradient, and keep every other light outside it.',
      imagePrompt:
        'Light the shiny surface by its family of angles: one large softbox is mirrored across it as a smooth bright gradient with a clean falloff, and there are no stray hotspots.',
      triggerHighlight: 'family of angles',
      pitfall:
        'The zone moves with the camera. A highlight tuned for one view is gone in the next, and a curved surface sees almost the whole room, so it needs very large sources.',
      relatedIds: ['microfacet-roughness', 'fresnel', 'specular-occlusion'],
      specimenId: 'studio3d-family-of-angles',
      tags: ['product', 'metal', 'reflection'],
    },
    {
      id: 'shift-lens',
      term: 'Shift Lens',
      aliases: ['Perspective Control Lens', 'Off-Axis Projection', 'Two-Point Perspective'],
      domainId: 'graphics',
      categoryId: 'post-camera',
      level: 'intermediate',
      summary:
        'The lens slides up while the camera stays level, so tall buildings stand upright instead of leaning back.',
      explanation:
        'Point a camera up at a tall building and its walls lean towards each other, because the sensor is no longer parallel to them. A shift lens leaves the camera level and slides the lens upwards, which brings the roof into the frame while every vertical stays vertical. Architecture photographers work this way, and that is why their pictures look calm. In 3D it is an off-axis projection matrix: keep the pitch at zero, put the camera at about 1.6 m, and move the frustum up.',
      naiveVsCraft: {
        naive: 'The camera tilts up to fit the roof, and the house seems to fall backwards.',
        craft:
          'The camera stays level, the lens moves up, and the walls run parallel to the frame.',
      },
      insteadOf: [
        "the building looks like it's falling over",
        'the architecture render looks amateur',
        'the room looks distorted even though the model is right',
      ],
      promptFragment:
        'Frame this like a shift lens: camera level at about 1.6 m, zero pitch, and the building brought into frame with a vertical projection shift (an off-axis frustum), so all vertical edges stay parallel to the frame; no miniature blur.',
      imagePrompt:
        'Photograph it as if with a shift lens: eye-level view, camera perfectly level, all vertical lines upright and parallel to the edges of the picture, everything in focus, no miniature effect.',
      triggerHighlight: 'shift lens',
      pitfall:
        'Most people know tilt-shift as the blur that turns streets into toy models; that is the tilt, not the shift. A very large shift stretches the top of the building, and a dramatic low angle may want its converging walls.',
      relatedIds: ['bokeh-depth-of-field', 'modular-assets', 'tangents'],
      specimenId: 'studio3d-shift-lens',
      tags: ['camera', 'architecture', 'perspective'],
    },
    {
      id: 'primary-secondary-tertiary-forms',
      term: 'Primary, Secondary, Tertiary Forms',
      aliases: ['Big Medium Small', 'Form Hierarchy', 'Primary Forms'],
      domainId: 'graphics',
      categoryId: 'geometry-culling',
      level: 'core',
      summary:
        'Build the big mass first, then the medium shapes that sit on it, and only then the fine surface detail.',
      explanation:
        'Sculptors work in three passes. Primary forms are the big masses that make the silhouette. Secondary forms are the medium shapes that explain how the thing is built: plates, folds, brows, joints. Tertiary forms are the fine surface: scales, pores, scratches. Models that code or AI builds tend to jump from the first pass to the third, a smooth blob covered in noise. The missing middle is what makes them look cheap, and more fine detail does not replace it.',
      naiveVsCraft: {
        naive: 'A smooth body with scales and scratches all over it.',
        craft:
          'Shell plates, brow, neck folds and toes sit between the big shape and the fine texture.',
      },
      insteadOf: [
        'lots of detail but it still looks cheap',
        'it looks like a smooth blob with noise on it',
        'it looks like a primitive with a texture slapped on',
      ],
      promptFragment:
        'Model this in primary, secondary and tertiary forms: lock the silhouette first, then add the medium structural shapes, then fine detail in selected areas only; do not jump from a primitive straight to surface noise.',
      imagePrompt:
        'Show clear primary, secondary and tertiary forms: a strong simple silhouette, medium structural shapes that explain how it is built, and fine detail only in a few selected places.',
      triggerHighlight: 'primary, secondary and tertiary forms',
      pitfall:
        'Fine detail everywhere hides the medium shapes again. Leave quiet areas, and judge the first two passes in plain gray clay before any texture goes on.',
      relatedIds: ['bevel-edges', 'macro-waviness', 'modular-assets'],
      specimenId: 'studio3d-forms',
      tags: ['sculpting', 'modeling', 'hierarchy'],
    },
    {
      id: 'notan',
      term: 'Notan',
      aliases: ['Two-Value Study', 'Light-Dark Design'],
      domainId: 'graphics',
      categoryId: 'composition',
      level: 'deep',
      summary:
        'Reduce the whole picture to flat dark and light shapes first, and go on only if that arrangement already works.',
      explanation:
        'Notan is a Japanese word for the balance of dark and light. Painters use it as a plan: before colour or detail, every area is assigned to dark or to light, and neighbouring areas of one tone are joined into a few large shapes. If that two-tone sketch is already interesting, the painting will carry across a room and as a thumbnail. If it breaks into crumbs, no colour will save it. Check a finished image the same way: cut it at one brightness and count the shapes.',
      naiveVsCraft: {
        naive: 'Midday light breaks the view into dozens of small dark and light islands.',
        craft:
          'Against the low sun, trees and bank join into one dark shape, water and sky into one light one.',
      },
      insteadOf: [
        'it looks like mush as a thumbnail',
        "it's busy but nothing stands out",
        'the colours are nice but the picture is weak',
      ],
      promptFragment:
        'Start from a two-value notan: a few large connected dark and light shapes with one tone dominant; then add colour and detail without breaking those value groups, and show me the thresholded version.',
      imagePrompt:
        'Compose from a two-value notan: a few large connected dark shapes against a few large connected light ones, one tone clearly dominant, readable at thumbnail size.',
      triggerHighlight: 'notan',
      pitfall:
        'It is a plan made before the picture, not a filter put on afterwards. Exactly half dark and half light tends to look restless, so let one side win.',
      relatedIds: ['visual-hierarchy', 'counterchange', 'lost-and-found-edges'],
      specimenId: 'studio3d-notan',
      tags: ['composition', 'value', 'thumbnail'],
    },
    {
      id: 'lost-and-found-edges',
      term: 'Lost and Found Edges',
      aliases: ['Lost Edges', 'Soft and Hard Edges'],
      domainId: 'graphics',
      categoryId: 'composition',
      level: 'deep',
      summary:
        'Parts of an outline melt into the background and return elsewhere, so the viewer’s eye completes the shape.',
      explanation:
        'An outline that is equally clear all the way round looks cut out with scissors. Painters let it go where subject and background have the same value, and bring it back, crisp, where you should look. The eye fills in the missing part by itself, and the figure sits inside the space instead of on top of it. To get there, light from the side and match the background to the value of the shadow side.',
      naiveVsCraft: {
        naive: 'Light from the camera draws an even outline round the whole head, like a sticker.',
        craft:
          'The lit profile is sharp; the back of the head and the far shoulder sink into the dark.',
      },
      insteadOf: [
        'it looks cut out and pasted on',
        'everything is equally sharp',
        'it looks like a sticker instead of being in the scene',
      ],
      promptFragment:
        'Use lost and found edges: let the shadow side merge into a background of matching value, and keep the crispest, highest-contrast edge at the focal point; no uniform rim or outline all the way round.',
      imagePrompt:
        'Paint it with lost and found edges: the shadow side dissolves into a background of the same darkness, while the edge at the focal point stays crisp and bright.',
      triggerHighlight: 'lost and found edges',
      pitfall:
        'Keep it for images and hero scenes. A player or a user who has to find an object at once needs its whole outline, and that is the job of a rim light.',
      relatedIds: ['rim-light', 'negative-fill', 'notan'],
      specimenId: 'studio3d-lost-and-found-edges',
      tags: ['composition', 'edges', 'portrait'],
    },
    {
      id: 'tangents',
      term: 'Tangents',
      aliases: ['Visual Tangents', 'Kissing Edges'],
      domainId: 'graphics',
      categoryId: 'composition',
      level: 'intermediate',
      summary:
        'Outlines that only just touch or line up, which flattens depth and makes separate things look joined.',
      explanation:
        'When the edge of one object only grazes the edge of another, the eye cannot tell which is in front, and it glues them together: a lamp becomes a hat, a horizon balances a ball. Illustrators call this a tangent and hunt for it in every sketch. The cure is to choose. Either let the shapes overlap clearly or leave a clear gap. One step to the side with the camera is usually enough, because near and far things move by different amounts.',
      naiveVsCraft: {
        naive: 'The lampshade rests exactly on her hair, so she seems to wear it.',
        craft: 'One step to the side puts clear wall between them, and the room has depth again.',
      },
      insteadOf: [
        'it looks like the lamp is growing out of her head',
        "something about the framing bugs me and I can't say what",
        "I can't tell which thing is in front",
      ],
      promptFragment:
        'Check this composition for visual tangents: wherever two contours, or a contour and the frame, barely touch or line up, move the object or the camera until they clearly overlap or clearly separate; list the ones you fixed.',
      imagePrompt:
        'Avoid visual tangents: no outlines that just touch or line up; every object either clearly overlaps the one behind it or stands clearly apart from it and from the edge of the picture.',
      triggerHighlight: 'visual tangents',
      pitfall:
        'Say “visual tangents”, or a coding agent will reach for trigonometry. Look again after every camera move, because fixing one can create the next.',
      relatedIds: ['visual-hierarchy', 'shift-lens', 'counterchange'],
      specimenId: 'studio3d-tangents',
      tags: ['composition', 'framing', 'depth'],
    },
    {
      id: 'counterchange',
      term: 'Counterchange',
      aliases: ['Counterchanged Values'],
      domainId: 'graphics',
      categoryId: 'composition',
      level: 'deep',
      summary:
        'One object goes from light against dark to dark against light along its length, so it reads all the way.',
      explanation:
        'A tall object often crosses two backgrounds, dark woods below and bright sky above. If it has the same value from top to bottom, it is bound to vanish against one of them. Counterchange flips it: light where the background is dark, dark where the background is light, with a short soft change in between. Painters look for a reason in the scene, such as the shadow of a cloud. It does the work of an outline without drawing one.',
      naiveVsCraft: {
        naive: 'The white tower stands out from the woods and disappears into the pale sky.',
        craft:
          'A cloud shadow turns the top dark, so the tower is clear against the woods and against the sky.',
      },
      insteadOf: [
        'the subject disappears halfway up',
        'I had to add an outline to make it visible',
        "it's flat, everything sits on one plane",
      ],
      promptFragment:
        'Use counterchange on the main vertical form: light against the dark ground at the base, dark against the bright sky at the top, with one short soft transition; do not add an outline.',
      imagePrompt:
        'Use counterchange: the main subject is light where the background is dark and dark where the background is bright, with one short soft transition along its length and no outline.',
      triggerHighlight: 'counterchange',
      pitfall:
        'Spell out the flip next to the word: outside painting it is little known, and in heraldry it names a colour-swapping pattern. A changeover in the middle of a face or a logo damages the thing you want to show.',
      relatedIds: ['notan', 'lost-and-found-edges', 'rim-light'],
      specimenId: 'studio3d-counterchange',
      tags: ['composition', 'value', 'contrast'],
    },
  ],
};
