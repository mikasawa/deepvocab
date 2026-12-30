/**
 * Six Fix-it Recipes. Each turns a recognizable pain ("everything looks like
 * plastic") into an ordered walkthrough over the live levers, a focused 3–6
 * term core prompt, an observable image prompt and a verification check.
 * Every `termIds` / `coreTermIds` / `steps` entry is verified in Vitest.
 */
import type { GuidedPath } from '../types/vocab';

export const GUIDED_PATHS: readonly GuidedPath[] = [
  {
    id: 'fix-plastic-3d',
    featured: true,
    title: 'Fix “Looks Like Plastic”',
    subtitle:
      'Real reflections at grazing angles, varied roughness, dark crevices, grounded contact and edges that actually catch light.',
    symptom: 'Everything looks like shiny molded vinyl or cheap 3D plastic',
    beforeLabel: 'Uniform shiny vinyl floating over the surface',
    afterLabel: 'Believable material weight, texture, contact and edge highlights',
    coverSpecimenId: 'studio3d-microfacet-roughness',
    domainIds: ['graphics'],
    estimatedMinutes: 8,
    termIds: [
      'fresnel',
      'microfacet-roughness',
      'specular-occlusion',
      'contact-shadows',
      'bevel-edges',
      'edge-wear',
      'height-stratified-wear',
      'macro-waviness',
    ],
    coreTermIds: [
      'fresnel',
      'microfacet-roughness',
      'specular-occlusion',
      'contact-shadows',
      'bevel-edges',
      'edge-wear',
    ],
    steps: [
      {
        termId: 'fresnel',
        why: 'Start with how light bounces off real surfaces: head-on you see the object’s color; at a shallow angle, edges turn reflective.',
        lookFor:
          'Tilt the camera angle from overhead down toward the horizon — watch the stones fade and the sky take over.',
      },
      {
        termId: 'microfacet-roughness',
        why: 'Even with real Fresnel, a single flat gloss number makes metal, leather, and wood look like the same shiny toy.',
        lookFor:
          'Compare the velvety broad highlight on the leather grip against the tight crisp glint on the machined dial.',
      },
      {
        termId: 'specular-occlusion',
        why: 'Nothing screams “fake CGI” faster than bright sky reflections glowing inside deep cracks and grooves that sky light could never reach.',
        lookFor:
          'Peek inside the narrow grooves — realistic surfaces kill reflections inside blocked cavities.',
      },
      {
        termId: 'contact-shadows',
        why: 'When an object lacks a tight dark crease right where it touches the ground, your brain reads it as pasted-on or floating.',
        lookFor:
          'Look straight under the mug rim where ceramic meets concrete — that thin dark seam adds instant physical weight.',
      },
      {
        termId: 'bevel-edges',
        why: 'Real manufactured objects never have infinitely sharp 90-degree corners; tiny chamfers catch crisp lines of light that sell the silhouette.',
        lookFor:
          'Trace the corner lines of the dark metal blocks — thin gleaming light strips turn flat boxes into solid machined hardware.',
      },
      {
        termId: 'edge-wear',
        why: 'Spotless factory paint everywhere feels sterile. Subtle chipping strictly on handled corners adds lived-in realism without dirtifying the whole prop.',
        lookFor:
          'Notice how silver steel peeks through only along protruding ridges and the latch, while flat panels stay untouched.',
      },
      {
        termId: 'height-stratified-wear',
        why: 'Optional for walls and environments: uniform grunge clouds read like a procedural filter; banding dampness, touch sheen, and drips by height grounds the room immediately.',
        lookFor:
          'Scan from skirting board up to the cornice — damp base, satin touch patch around the switch, and vertical streaks under the overhang.',
        optional: true,
      },
      {
        termId: 'macro-waviness',
        why: 'Optional for large architecture and glass: mathematically flat planes betray CG at grazing angles; gentle low-frequency waves bring plaster and panels to life.',
        lookFor:
          'Drag the raking angle low and watch the wall and glass reflection gently ripple instead of staying laser-straight.',
        optional: true,
      },
    ],
    imagePrompt:
      'Natural physically believable materials: reflections strengthen toward grazing edges, varied satin and matte roughness across handled surfaces, dark occluded crevices with no leaky sky shine, a crisp tight contact shadow grounding the object to the surface, fine light-catching beveled edges, and subtle localized wear only on exposed corners. Preserve the exact subject and framing.',
    verification:
      'Compare the same camera angle before and after: highlights vary across parts, crevices stay dark, the base sits firmly on the floor, and edges catch thin light strips.',
  },
  {
    id: 'cinematic-lighting-stack',
    featured: true,
    title: 'Make Flat Lighting Look Real',
    subtitle:
      'Give every light a visible reason to exist, mix warm and cool temperatures, let light bounce, carve the silhouette, and roll off bright highlights like film.',
    symptom: 'Lighting feels flat, fake, or evenly washed out from nowhere',
    beforeLabel: 'Even directionless overhead wash with gray shadows',
    afterLabel: 'Clear light source, warm/cool depth, colored bounce and filmic highlights',
    coverSpecimenId: 'studio3d-motivated-lighting',
    domainIds: ['graphics'],
    estimatedMinutes: 10,
    termIds: [
      'motivated-lighting',
      'kelvin-color-temperature',
      'multi-bounce-gi',
      'color-bleeding',
      'rim-light',
      'tone-mapping',
    ],
    coreTermIds: [
      'motivated-lighting',
      'kelvin-color-temperature',
      'multi-bounce-gi',
      'color-bleeding',
      'rim-light',
      'tone-mapping',
    ],
    steps: [
      {
        termId: 'motivated-lighting',
        why: 'Tie the main light to something visible in the room, like a desk lamp, a window or a fire, so every shadow immediately makes sense.',
        lookFor:
          'Compare the lifeless uniform room against the warm pool of light radiating straight from the brass lamp.',
      },
      {
        termId: 'kelvin-color-temperature',
        why: 'Pure white light looks clinical. Pairing a warm indoor lamp (2700K) with cool blue skylight (6500K+) adds instant depth and mood.',
        lookFor:
          'Slide the lamp temperature warm while the window stays cool — watch the sphere gain two distinct colored sides.',
      },
      {
        termId: 'multi-bounce-gi',
        why: 'With direct light only, shadows collapse into dead black holes. Real light bounces off walls and ceilings to gently lift every corner.',
        lookFor:
          'Switch from 0 Direct to 2–3 Bounces — dead black corners open up and the whole room breathes.',
      },
      {
        termId: 'color-bleeding',
        why: 'Bounced light carries the color of whatever it hit. A sunlit red wall subtly warms the shadow side of white objects nearby.',
        lookFor:
          'Look at the shaded cheek of the white bust — sterile gray turns into a believable warm terracotta bounce.',
      },
      {
        termId: 'rim-light',
        why: 'Dark subjects vanish into dark backgrounds unless a subtle backlight traces their edge and pulls the silhouette forward.',
        lookFor:
          'Trace the warm glowing outline along the dog’s ears and fur — instant separation without washing out the dark mood.',
      },
      {
        termId: 'tone-mapping',
        why: 'Bright sunlit windows and lamps clip into harsh flat white patches unless a filmic tone curve rolls off highlights smoothly.',
        lookFor:
          'Compare Clipped against ACES as you raise exposure — clouds outside the window stay detailed instead of turning pure white.',
      },
    ],
    imagePrompt:
      'Cinematic motivated lighting anchored to a visible warm practical lamp (2700K) contrasting with cool blue ambient skylight from a window, soft multi-bounce indirect fill lifting shadows, subtle warm color bleeding from nearby colored walls onto white surfaces, a crisp rim light separating the subject silhouette from the darker background, and natural filmic highlight roll-off that preserves window and lamp detail.',
    verification:
      'You can point to the exact light source, see warm vs cool contrast, spot tinted bounce light in shadows, and still read detail inside the brightest highlight.',
  },
  {
    id: 'atmosphere-optics-camera',
    featured: true,
    title: 'Add Atmosphere, Optics & Camera',
    subtitle:
      'Light you can see in the air, patterned shadows, contact-aware penumbras, grounded crevices, physical glow and real lens focus.',
    symptom: '3D render looks sterile, pin-sharp and airless like clinical CG',
    beforeLabel: 'Clear vacuum, flat light patches, sticker shadows and everything in focus',
    afterLabel: 'Visible light shafts, dappled gobos, grounded shadows, soft glow and lens depth',
    coverSpecimenId: 'studio3d-volumetric-fog',
    domainIds: ['graphics'],
    estimatedMinutes: 10,
    termIds: ['volumetric-fog', 'gobos', 'pcss', 'gtao', 'bloom', 'bokeh-depth-of-field'],
    coreTermIds: ['volumetric-fog', 'gobos', 'pcss', 'gtao', 'bloom', 'bokeh-depth-of-field'],
    steps: [
      {
        termId: 'volumetric-fog',
        why: 'Perfectly clear air flattens depth. A thin scattering volume lets light beams show their direction and pushes distant planes back.',
        lookFor:
          'Raise fog density in the colonnade — sun shafts appear between the piers and the far columns fade into haze.',
      },
      {
        termId: 'gobos',
        why: 'A bare light paints a flat, even patch. Breaking it with a pattern of leaves, blinds or a window frame tells a story about the world outside the frame.',
        lookFor:
          'Compare the bare window patch with dappled leaf shadows drifting over the wall, floor and bench.',
      },
      {
        termId: 'pcss',
        why: 'Uniformly blurred shadows look like stickers. Real shadows stay sharp at the contact point and soften with distance from the caster.',
        lookFor:
          'Lift the blocker higher — the PCSS penumbra widens while the contact edge stays crisp, unlike the fixed PCF blur.',
      },
      {
        termId: 'gtao',
        why: 'Soft ambient shading in corners and right under resting objects stops props from floating in bright rooms.',
        lookFor:
          'Drag the split divider across the grounded sphere — watch the contact seam darken without muddying the lit face.',
      },
      {
        termId: 'bloom',
        why: 'Camera lenses scatter a little of all light, but the halo only shows around very bright emitters. Matte objects beside them stay sharp.',
        lookFor:
          'Compare OFF vs Bloom on the neon lightning sign — notice the white matte paper sticker next to it stays razor-sharp.',
      },
      {
        termId: 'bokeh-depth-of-field',
        why: 'Nothing separates a film frame from raw CG faster than locking focus on your subject while distant lights melt into circular bokeh.',
        lookFor:
          'Slide focus onto the lighthouse — foreground and city window lights bloom into soft luminous circles.',
      },
    ],
    imagePrompt:
      'Cinematic interior photographed on a 50mm lens at f/2: soft sun shafts visibly scattering through light haze, dappled leaf-pattern shadows across the floor, shadows crisp at contact and softening with distance, gently darkened creases, restrained glow only around the brightest highlights, and creamy circular bokeh on distant lights.',
    verification:
      'You can see the light direction in the air, shadows stay sharp where objects touch, crevices read as dark, only true emitters glow, and the subject stays tack-sharp against a soft background.',
  },
  {
    id: 'studio-native-ui',
    featured: true,
    title: 'Stop AI UI From Looking Generic',
    subtitle:
      'One clear focal point, optically centered icons, concentric corners, a comfortable reading measure, locked numbers and generous hit targets.',
    symptom: 'Interface looks cluttered, flat, or like a generic AI template',
    beforeLabel: 'Everything shouts at once, corners bulge, numbers jitter and targets are tiny',
    afterLabel: 'One focal point, machined corners, calm columns and effortless clicks',
    coverSpecimenId: 'concentric-radius',
    domainIds: ['design'],
    estimatedMinutes: 8,
    termIds: [
      'visual-hierarchy',
      'optical-alignment',
      'concentric-border-radius',
      'typographic-measure',
      'tabular-numerals',
      'fitts-law',
    ],
    coreTermIds: [
      'visual-hierarchy',
      'optical-alignment',
      'concentric-border-radius',
      'typographic-measure',
      'tabular-numerals',
      'fitts-law',
    ],
    steps: [
      {
        termId: 'visual-hierarchy',
        why: 'When title, metadata, and buttons all use similar size and contrast, users freeze and have no idea where to look first.',
        lookFor:
          'Turn up the squint blur — in a strong layout, the primary action and headline still jump out first.',
      },
      {
        termId: 'optical-alignment',
        why: 'Play icons, arrows, and circles centered strictly by bounding box look visibly off-center to the human eye.',
        lookFor:
          'Toggle Geometric vs Optical on the Play button — a tiny rightward nudge suddenly locks it dead center.',
      },
      {
        termId: 'concentric-border-radius',
        why: 'Generic AI UI reuses one radius everywhere, so nested corners bulge. Subtracting the padding makes every layer look machined from one piece.',
        lookFor:
          'Switch Naive to Concentric and watch the corner loupe: the uneven gap Δ becomes one constant ring.',
      },
      {
        termId: 'typographic-measure',
        why: 'Edge-to-edge paragraphs make the eye lose its place on every line return. A 60–75 character measure keeps reading effortless.',
        lookFor:
          'Drag the measure past 90 characters and back to ~66 — line returns get easy again and the rhythm settles.',
      },
      {
        termId: 'tabular-numerals',
        why: 'Live numbers with proportional digits shimmy on every update, which reads as noise. Tabular figures keep dashboards calm and scannable.',
        lookFor:
          'Watch the decimal guides: the proportional column jitters every tick while the tabular column stays locked.',
      },
      {
        termId: 'fitts-law',
        why: 'Tiny crowded icons cost time and cause misclicks. Next to Delete, that is dangerous. Bigger padded targets and spacing make the UI feel effortless.',
        lookFor:
          'Turn on X-ray hitboxes and click Export in both modes — the index of difficulty drops and Delete misfires vanish.',
      },
    ],
    imagePrompt:
      'Clean studio-native software interface on calm matte neutral surfaces: one unmistakable headline and primary action, optically centered icons, concentric rounded corners on nested panels, comfortable short text lines, perfectly aligned tabular numbers, and generous, well-spaced click targets.',
    verification:
      'Squint at the screen: one focal point leads, icons look centered, nested corners keep an even gap, numbers do not move while updating, and no click lands on the wrong action.',
  },
  {
    id: 'fix-dark-mode-craft',
    featured: true,
    title: 'Fix Dark Mode That Feels Flat or Harsh',
    subtitle:
      'Perceptual APCA contrast, lighter-is-higher elevation with a top-edge rim, calm tonal layers, uniform OKLCH accents and a clear focal hierarchy.',
    symptom: 'Dark UI feels harsh, muddy, or strains your eyes after two minutes',
    beforeLabel: 'Pure #FFF vibrating on #000, muddy accents and unreadable gray captions',
    afterLabel: 'Calm dark ink canvas, crisp readable hierarchy and balanced OKLCH accents',
    coverSpecimenId: 'dark-elevation',
    domainIds: ['design'],
    estimatedMinutes: 8,
    termIds: [
      'apca-perceptual-contrast',
      'dark-mode-halation',
      'tonal-layering',
      'oklch-color-space',
      'visual-hierarchy',
    ],
    coreTermIds: [
      'apca-perceptual-contrast',
      'dark-mode-halation',
      'tonal-layering',
      'oklch-color-space',
      'visual-hierarchy',
    ],
    steps: [
      {
        termId: 'apca-perceptual-contrast',
        why: 'Old WCAG ratios often stamp “PASS” on dark-mode text that is practically invisible to real eyes. APCA accounts for dark polarity.',
        lookFor:
          'Test the Dark-mode trap preset — WCAG says PASS while APCA immediately catches the unreadable caption.',
      },
      {
        termId: 'dark-mode-halation',
        why: 'Shadows vanish on dark backgrounds, so layers merge into one void. Make higher surfaces lighter and catch their top edge with a faint rim.',
        lookFor:
          'Compare #000/#FFF with Craft: the popover now floats above the card, and the copy stops glowing.',
      },
      {
        termId: 'tonal-layering',
        why: 'Instead of stacking borders plus drop shadows everywhere, step surfaces subtly in lightness so depth feels effortless.',
        lookFor:
          'Distinguish canvas, primary surface, and raised panels through clean tonal contrast alone.',
      },
      {
        termId: 'oklch-color-space',
        why: 'HSL accents at “55% lightness” make yellow neon-bright and blue dark-muddy. OKLCH gives every domain color equal perceived brightness.',
        lookFor:
          'Flip Grayscale check in the OKLCH lab — the OKLCH bar stays a smooth even band while HSL jumps wildly.',
      },
      {
        termId: 'visual-hierarchy',
        why: 'When title, metadata, and buttons all use similar size and contrast, users freeze and have no idea where to look first.',
        lookFor:
          'Turn up the squint blur — in a strong layout, the primary action and headline still jump out first.',
      },
    ],
    imagePrompt:
      'Calm dark-mode interface on a deep ink canvas: raised panels that get slightly lighter as they rise, a faint specular rim along each top edge, soft off-white body text, quiet tonal steps instead of borders, and evenly bright accent colors.',
    verification:
      'Read a full paragraph on a dim monitor: zero eye-straining halo, captions pass APCA Lc >= 60, raised layers read clearly without glowing borders.',
  },
  {
    id: 'tactile-game-motion-audio',
    featured: true,
    title: 'Make It Feel Tactile: Impact, Motion & Mix',
    subtitle:
      'Frame-perfect impact pauses, forgiving jumps, springy motion that can be interrupted, debounced states and a mix where the important sound always cuts through.',
    symptom: 'Game or app feels floaty, mushy and unresponsive, and sounds muddy',
    beforeLabel:
      'Weightless hits, missed jumps, laggy animations, flickering states and a mushy mix',
    afterLabel: 'Punchy impacts, fair controls, fluid retargeting motion and a clean, readable mix',
    imagePrompt:
      'Punchy stylized action-game moment: the frame freezes for an instant on a heavy hit with a sharp spark burst and a short camera shake, the hero lands a jump just past the ledge edge, menus spring into place with a soft overshoot and settle, and the hit sound and dialogue stay crisp above a quieter music bed.',
    coverSpecimenId: 'hitstop-trauma',
    domainIds: ['gamefeel', 'motion', 'audio'],
    estimatedMinutes: 10,
    termIds: [
      'hitstop',
      'coyote-time',
      'spring-damper',
      'interruptible-transitions',
      'hysteresis',
      'sidechain-ducking',
      'audio-occlusion',
    ],
    coreTermIds: [
      'hitstop',
      'coyote-time',
      'spring-damper',
      'interruptible-transitions',
      'hysteresis',
      'sidechain-ducking',
    ],
    steps: [
      {
        termId: 'hitstop',
        why: 'Pausing animation for 3–6 frames at the exact moment of impact sells resistance, like hitting something solid instead of air.',
        lookFor:
          'Press Strike with Hitstop OFF vs ON — notice how freezing right at contact makes the dummy feel ten times heavier.',
      },
      {
        termId: 'coyote-time',
        why: 'Players naturally press jump a split second after visually leaving a ledge. A ~100 ms grace window makes controls feel fair instead of punishing.',
        lookFor:
          'Compare the two lanes in the lab — the exact same late tap drops the strict runner into the pit while Coyote Time clears the gap.',
      },
      {
        termId: 'spring-damper',
        why: 'Linear or sluggish fixed-duration CSS transitions feel robotic; lightly damped springs make panels settle with physical clarity.',
        lookFor:
          'Try the Snappy vs Bouncy spring presets — notice how a critically damped spring arrives fast with zero wobble.',
      },
      {
        termId: 'interruptible-transitions',
        why: 'Animations that must finish before responding feel laggy. Retargeting from the current position and velocity keeps every input instant.',
        lookFor:
          'Click rapidly mid-animation — the naive panel snaps back to its start while the interruptible one bends smoothly to the new target.',
      },
      {
        termId: 'hysteresis',
        why: 'One threshold makes states chatter when input hovers at the edge. Two thresholds, on high and off low, keep hover, sprint and stick states rock-solid.',
        lookFor:
          'Feed the noisy signal near the threshold — the single comparator flickers while the Schmitt trigger switches once.',
      },
      {
        termId: 'sidechain-ducking',
        why: 'Briefly dipping background music by a few dB on heavy hits gives the impact huge headroom without clipping the mix.',
        lookFor:
          'Hit Listen and trigger the signal — hear how ducking lets the foreground punch cut cleanly through the music.',
      },
      {
        termId: 'audio-occlusion',
        why: 'Sounds behind walls should lose crisp high frequencies via a low-pass filter, not just volume. That gives the room depth.',
        lookFor:
          'Press Listen and switch between Wood and Concrete wall — hear bright overtones muffle into a realistic thump.',
        optional: true,
      },
    ],
    verification:
      'Every hit lands with a readable freeze, late jumps still register, animations bend instantly to new input, states never flicker at a threshold, and dialogue cuts through the mix.',
  },
];

export const PATH_BY_ID: ReadonlyMap<string, GuidedPath> = new Map(
  GUIDED_PATHS.map((p) => [p.id, p]),
);
