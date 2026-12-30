/**
 * Catalog of the interactive specimens: real-time WebGL2 3D studio scenes and
 * real-math live labs. Exactly one specimen per term; the
 * dataset test enforces the 1:1 link. Canonical English; translations live in
 * `src/i18n/locales/*`.
 */
import type { SpecimenId, SpecimenMeta } from '../types/vocab';

export const SPECIMEN_CATALOG: readonly SpecimenMeta[] = [
  {
    id: 'studio3d-motivated-lighting',
    termId: 'motivated-lighting',
    domainId: 'graphics',
    title: 'Motivated Lighting',
    subtitle:
      'Every highlight and shadow points back to the brass desk lamp, instantly creating depth and mood.',
    physicsNote:
      'Raymarched SDF study: a 2700 K blackbody lamp as the single key with inverse-square falloff and soft area shadows, versus an unmotivated flat ambient fill.',
  },
  {
    id: 'studio3d-rim-light',
    termId: 'rim-light',
    domainId: 'graphics',
    title: 'Rim Light',
    subtitle:
      'Trace the warm bright edge along the ears and fur — one backlight cleanly pulls the dark subject forward.',
    physicsNote:
      'A back light behind the subject: rim intensity follows a Fresnel-weighted grazing term (1 − N·V)^k masked by the light direction.',
  },
  {
    id: 'studio3d-volumetric-fog',
    termId: 'volumetric-fog',
    domainId: 'graphics',
    title: 'Volumetric Fog',
    subtitle:
      'Watch the misty air catch shafts of sunlight and softly fade distant trunks into layered depth.',
    physicsNote:
      'Single-scattering volume integral through a colonnade: Beer–Lambert transmittance with a Henyey–Greenstein phase function and analytic pier shadows.',
  },
  {
    id: 'studio3d-gobos',
    termId: 'gobos',
    domainId: 'graphics',
    title: 'Gobos',
    subtitle:
      'Notice how projected tree-leaf shadows break up an empty wall and hint at an unseen world off-camera.',
    physicsNote:
      'A light-space canopy mask projected along the sun direction; the penumbra widens with blocker-to-receiver distance like a real soft shadow cone.',
  },
  {
    id: 'studio3d-color-bleeding',
    termId: 'color-bleeding',
    domainId: 'graphics',
    title: 'Color Bleeding',
    subtitle:
      'Look at the shaded side of the white bust — sunlit bounce from the terracotta wall bathes it in warm red.',
    physicsNote:
      'One-bounce diffuse transfer: red wall radiance × albedo × form factor tints the shaded cheek; Before replaces it with a neutral gray ambient.',
  },
  {
    id: 'studio3d-contact-shadows',
    termId: 'contact-shadows',
    domainId: 'graphics',
    title: 'Contact Shadows',
    subtitle:
      'Look right where the mug base meets the tabletop — that tight dark line pins its weight down.',
    physicsNote:
      'Short contact ray-march toward an area light near the base, versus a biased shadow map that detaches the object from the table.',
  },
  {
    id: 'studio3d-bevel-edges',
    termId: 'bevel-edges',
    domainId: 'graphics',
    title: 'Bevel & Chamfer Edges',
    subtitle:
      'Trace the corner edges of both blocks — thin gleaming lines along the bevels make solid objects read immediately.',
    physicsNote:
      'Rounded-box SDFs with a variable bevel radius: the curved normals catch specular highlights a perfect 90° edge can never reflect.',
  },
  {
    id: 'studio3d-microfacet-roughness',
    termId: 'microfacet-roughness',
    domainId: 'graphics',
    title: 'Microfacet Roughness',
    subtitle:
      'Watch how highlights go crisp on smooth dial edges and wide and velvety on the leather grip.',
    physicsNote:
      'Anisotropic GGX (Trowbridge–Reitz) with height-correlated Smith masking and per-material roughness, versus one uniform gloss value.',
  },
  {
    id: 'studio3d-specular-occlusion',
    termId: 'specular-occlusion',
    domainId: 'graphics',
    title: 'Specular Occlusion',
    subtitle:
      'Look inside the deep mechanical grooves — real crevices block sky reflections instead of glowing.',
    physicsNote:
      'Cone-visibility specular occlusion: the reflection lobe is masked by cavity depth, so grooves stop mirroring the bright sky.',
  },
  {
    id: 'studio3d-edge-wear',
    termId: 'edge-wear',
    domainId: 'graphics',
    title: 'Curvature-Based Edge Wear',
    subtitle:
      'Notice tiny silver chips only on exposed ridges and latches — the flat recessed paint stays intact.',
    physicsNote:
      'The discrete Laplacian of the signed distance field drives curvature: exposed ridges chip to bare steel while recesses keep their paint.',
  },
  {
    id: 'studio3d-height-stratified-wear',
    termId: 'height-stratified-wear',
    domainId: 'graphics',
    title: 'Height-Stratified Wear',
    subtitle:
      'Compare uniform grunge noise against gravity-grounded bands: damp dark base, hand-rubbed sheen around the switch, and streaks under the cornice.',
    physicsNote:
      'World-space height masks modulate albedo and GGX roughness across floor splash, reach-height oil polish, and overhang drip zones.',
  },
  {
    id: 'studio3d-macro-waviness',
    termId: 'macro-waviness',
    domainId: 'graphics',
    title: 'Macro-Waviness & Raking Light',
    subtitle:
      'Skim grazing light across the wall and glass panel — gentle broad normal waves break the sterile flatness of a mathematical polygon.',
    physicsNote:
      'Low-frequency multi-octave heightfield gradient perturbs surface normals by ~0.5–1.5°, amplifying contrast at low grazing incidence (N·L → 0).',
  },
  {
    id: 'fresnel-brdf',
    termId: 'fresnel',
    domainId: 'graphics',
    title: 'Fresnel & Microfacet Roughness',
    subtitle:
      'Look straight down into water and you see the bottom; look toward the horizon and it turns into a mirror. Real materials do this — without it, 3D looks like cheap plastic.',
    physicsNote:
      'Schlick: F(θ) = F0 + (1 − F0)(1 − cos θ)^5, with a GGX normal distribution for roughness.',
  },
  {
    id: 'tonemapping-hdr',
    termId: 'tone-mapping',
    domainId: 'graphics',
    title: 'HDR Tone Mapping',
    subtitle:
      'Stops bright sunlight and lamps from blowing out into ugly flat white blobs — keeps color and detail like a real film camera.',
    physicsNote:
      'Exposure 2^EV on scene-linear radiance, then clip vs Reinhard vs ACES-fitted curves.',
  },
  {
    id: 'subsurface-scattering',
    termId: 'subsurface-scattering',
    domainId: 'graphics',
    title: 'Subsurface Scattering (SSS)',
    subtitle:
      'Lets light pass through thin edges of skin, leaves, and wax with a warm glow instead of stopping dead like solid gray stone.',
    physicsNote:
      'Wrap diffuse + Beer-Lambert thickness transmission exp(−d·σ) weighted by backlit view alignment.',
  },
  {
    id: 'depth-of-field',
    termId: 'bokeh-depth-of-field',
    domainId: 'graphics',
    title: 'Depth of Field & Bokeh',
    subtitle:
      'Keeps your main subject razor-sharp while softly blurring the foreground and background lights into camera bokeh — instantly killing the fake all-sharp CG look.',
    physicsNote: 'Thin-lens circle of confusion CoC ∝ (f² / N) · |z − z_f| / (z · (z_f − f)).',
  },
  {
    id: 'studio3d-negative-fill',
    termId: 'negative-fill',
    domainId: 'graphics',
    title: 'Negative Fill',
    subtitle:
      'Drag the black flag towards the face. The shadow side falls away while the lit side stays where it was.',
    physicsNote:
      'Irradiance on the plaster is estimated: the form factor of the window with an approximate horizon, plus the light of six pale walls weighted by direction, minus the part that the flag covers. The meter compares one point on each cheek: log2(lit / shaded).',
  },
  {
    id: 'studio3d-family-of-angles',
    termId: 'family-of-angles',
    domainId: 'graphics',
    title: 'Family of Angles',
    subtitle:
      'Drag the softbox along its arc. The lemon is lit all the way; the blade lights up only inside the orange wedge.',
    physicsNote:
      'Rays leave the camera, reflect off the slightly hollow blade (r = d − 2(d·n)n) and meet the softbox or miss it. The picture and the side view use the same geometry.',
  },
  {
    id: 'studio3d-shift-lens',
    termId: 'shift-lens',
    domainId: 'graphics',
    title: 'Shift Lens',
    subtitle:
      'Drag from tilt to shift. The roof stays in the same place in the picture while the house straightens up.',
    physicsNote:
      'The camera pitch θ and the vertical offset s of the frustum trade places while tan(α − θ) = f·(y + s) holds the roof at one height. The lean is measured on the projected corner of the house.',
  },
  {
    id: 'studio3d-forms',
    termId: 'primary-secondary-tertiary-forms',
    domainId: 'graphics',
    title: 'Primary, Secondary, Tertiary Forms',
    subtitle:
      'Drag the medium shapes in and out. Then pull the fine detail down to zero: the tortoise still holds up.',
    physicsNote:
      'One distance field built from three bands of size: body masses, then plates, folds and toes, then rings, scales and grain. Each slider scales one band, and silhouette, normals and shadows are traced again.',
  },
  {
    id: 'studio3d-notan',
    termId: 'notan',
    domainId: 'graphics',
    title: 'Notan',
    subtitle:
      'Drag the sun from midday towards sunset. On the right is the same view in two values: crumbs turn into a few large shapes.',
    physicsNote:
      'Every frame is measured: luminance per pixel, Otsu’s threshold to split it in two, and a count of the connected dark and light areas larger than 0.04 % of the picture.',
  },
  {
    id: 'studio3d-lost-and-found-edges',
    termId: 'lost-and-found-edges',
    domainId: 'graphics',
    title: 'Lost and Found Edges',
    subtitle:
      'Drag the lamp round the head. The drawing on the right is as thick as the edge is strong, and it stops where the edge is lost.',
    physicsNote:
      'The silhouette is traced from the rendered frame. At each point the value just inside is compared with the value just outside, and that difference is the width of the line.',
  },
  {
    id: 'studio3d-tangents',
    termId: 'tangents',
    domainId: 'graphics',
    title: 'Tangents',
    subtitle:
      'Drag the camera to the side. Orange marks appear wherever two outlines run along each other without a clear gap or overlap.',
    physicsNote:
      'Head, lamp and picture frame are traced as separate outlines, hidden parts included. A touch counts when two outlines stay within a few pixels and run in the same direction for a stretch.',
  },
  {
    id: 'studio3d-counterchange',
    termId: 'counterchange',
    domainId: 'graphics',
    title: 'Counterchange',
    subtitle:
      'Drag the edge of the cloud shadow up and down the tower. Orange marks the heights where the tower has the same value as what is behind it.',
    physicsNote:
      'For every row of the picture, the mean value of the tower is plotted against the value right beside it. Where the two lines come closer than 0.12, the tower is lost.',
  },
  {
    id: 'bloom-hdr',
    termId: 'bloom',
    domainId: 'graphics',
    title: 'HDR Bloom & Threshold',
    subtitle:
      'Makes genuinely bright objects — lamps, sun, neon — softly glow into the air around them like a real camera lens instead of looking like flat white paint.',
    physicsNote:
      'The lab blurs only the light above 1.0 in HDR through a pyramid, and starts by spreading 42% of it so the glow is easy to see. Physically plausible bloom has no threshold and spreads 3–6% of all the light.',
  },
  {
    id: 'pcss-contact-shadows',
    termId: 'pcss',
    domainId: 'graphics',
    title: 'PCF vs PCSS & Contact Shadows',
    subtitle:
      'Real shadows are razor-sharp right where an object touches the floor and get softer and blurrier the farther they stretch away.',
    physicsNote:
      'Penumbra width w = (d_receiver − d_blocker) · w_light / d_blocker (similar triangles).',
  },
  {
    id: 'ambient-occlusion',
    termId: 'gtao',
    domainId: 'graphics',
    title: 'Ambient Occlusion (GTAO)',
    subtitle:
      'Adds soft dark shading inside corners and right under objects so crates, feet, and furniture feel grounded instead of floating.',
    physicsNote:
      'Horizon-based hemisphere visibility integral darkening ambient/indirect radiance only.',
  },
  {
    id: 'bounce-gi',
    termId: 'multi-bounce-gi',
    domainId: 'graphics',
    title: 'Multi-Bounce GI & Color Bleeding',
    subtitle:
      "Light doesn't stop on the first wall — it bounces around the room and tints nearby white surfaces with the wall's color.",
    physicsNote:
      'Radiosity: B_i = E_i + ρ_i Σ_j F_ij B_j, iterated per bounce with form factors F_ij.',
  },
  {
    id: 'kelvin-lighting',
    termId: 'kelvin-color-temperature',
    domainId: 'graphics',
    title: 'Kelvin & Motivated Lighting',
    subtitle:
      'Mixing warm indoor lamps with cool blue skylight instantly gives a scene depth, mood, and a clear time of day.',
    physicsNote:
      'Planck black-body spectrum integrated against CIE 1931 colour-matching functions → linear sRGB.',
  },
  {
    id: 'pom-parallax',
    termId: 'parallax-occlusion-mapping',
    domainId: 'graphics',
    title: 'POM vs Flat Normal Map',
    subtitle:
      'Flat brick textures look painted on from the side; parallax shifts the pixels with your camera so cracks and stones feel genuinely 3D.',
    physicsNote:
      'Ray-march the height field in tangent space along view vector V until h(uv) ≥ ray depth.',
  },
  {
    id: 'gerstner-waves',
    termId: 'gerstner-waves',
    domainId: 'graphics',
    title: 'Gerstner Waves',
    subtitle:
      'Real ocean waves pinch into sharp peaks with wide, flat valleys between them instead of rolling like smooth cartoon sine waves.',
    physicsNote:
      'Trochoidal displacement (x, y, z) summed over 3 wave vectors with deep-water dispersion ω² = g·k.',
  },
  {
    id: 'concentric-radius',
    termId: 'concentric-border-radius',
    domainId: 'design',
    title: 'Concentric Border Radius',
    subtitle:
      'Give nested corners the same radius and the gap bulges at every curve; subtract the padding and both arcs share one center.',
    physicsNote:
      'r_inner = max(0, r_outer − padding). The corner gap Δ along the diagonal equals the padding only when both arcs share a center.',
  },
  {
    id: 'tonal-layering',
    termId: 'tonal-layering',
    domainId: 'design',
    title: 'Tonal Layering',
    subtitle:
      'Heavy borders, drop shadows and card-in-card boxes versus three calm tonal layers held apart by 1 px hairlines.',
    physicsNote:
      'Surface steps are measured as CIE L* deltas of OKLCH-derived sRGB; edge contrast comes from alpha-compositing the hairline over each layer.',
  },
  {
    id: 'dark-elevation',
    termId: 'dark-mode-halation',
    domainId: 'design',
    title: 'Dark Mode Elevation',
    subtitle:
      'Pure black voids and pure white copy versus deep ink, layers that get lighter as they rise and a top-edge specular rim.',
    physicsNote:
      'Layer separation ΔL* and rim ΔL* are computed from relative luminance Y; halation risk rises with copy-to-background contrast.',
  },
  {
    id: 'tabular-numerals',
    termId: 'tabular-numerals',
    domainId: 'design',
    title: 'Tabular Numerals',
    subtitle:
      'Proportional digits make every decimal point jitter as values tick; tabular digits keep the whole column locked.',
    physicsNote:
      'Glyph advances are measured live with canvas measureText — proportional widths versus one fixed tnum advance; Δx is the decimal-point shift per tick.',
  },
  {
    id: 'fitts-target',
    termId: 'fitts-law',
    domainId: 'design',
    title: 'Fitts’s Law',
    subtitle:
      'Small, crowded toolbar icons versus large padded hitboxes with the destructive action spaced away from the frequent one.',
    physicsNote:
      'Index of difficulty ID = log₂(D / W + 1) bits, computed live from the pointer distance D and the effective target width W.',
  },
  {
    id: 'optical-alignment',
    termId: 'optical-alignment',
    domainId: 'design',
    title: 'Optical vs Geometric Alignment',
    subtitle:
      'A play ▶ icon centered by the numbers looks shifted left — nudge it toward its heavy side until it looks centered to the eye.',
    physicsNote:
      'Shift by the area centroid: a triangle’s centroid sits 1/3 from its base, not at the bbox centre.',
  },
  {
    id: 'squint-hierarchy',
    termId: 'visual-hierarchy',
    domainId: 'design',
    title: 'Visual Hierarchy & Squint Test',
    subtitle:
      'Squint at your screen until it blurs: whatever still jumps out is what people will actually notice first.',
    physicsNote:
      'Gaussian blur σ stands in for narrowed eyes: fine detail goes, size and contrast stay.',
  },
  {
    id: 'type-measure-rhythm',
    termId: 'typographic-measure',
    domainId: 'design',
    title: 'Measure & Vertical Rhythm',
    subtitle:
      'Keep lines to ~10–12 words with an even vertical rhythm so people can scan and read without their eyes losing their place.',
    physicsNote:
      'Live text metrics: characters per line from measured glyph advance; leading snapped to a baseline grid.',
  },
  {
    id: 'apca-contrast',
    termId: 'apca-perceptual-contrast',
    domainId: 'design',
    title: 'APCA vs WCAG Contrast',
    subtitle:
      'Old contrast rules approve gray-on-black text you can barely read; APCA scores how readable text actually looks to a human eye.',
    physicsNote:
      'APCA-W3 Lc polarity-aware exponents (0.56/0.57 light bg vs 0.65/0.62 dark bg) on sRGB luminance Y.',
  },
  {
    id: 'oklch-color',
    termId: 'oklch-color-space',
    domainId: 'design',
    title: 'OKLCH vs HSL Uniformity',
    subtitle:
      'In HSL, yellow and blue at the “same” lightness look nothing alike; in OKLCH the same number really looks equally bright.',
    physicsNote:
      'OKLCH → OKLab → LMS → linear sRGB perceptual uniformity verified against measured luminance Y.',
  },
  {
    id: 'mece-floor',
    termId: 'mece',
    domainId: 'design',
    title: 'A Floor Without Gaps',
    subtitle:
      'Drag the Adult floor: where two floors overlap people pay twice, where none reaches they fall through.',
    physicsNote:
      'Each person is tested against every group on every move; the floor height under them is the number of groups they belong to, and gravity does the rest.',
  },
  {
    id: 'information-scent',
    termId: 'information-scent',
    domainId: 'design',
    title: 'Follow the Scent',
    subtitle:
      'Someone wants their money back. Watch how far they wander with vague labels and with clear ones.',
    physicsNote:
      'Each label is scored against the goal by cosine similarity over a small hand-made word table; the pointer opens the strongest one first and goes on down the list until it finds the refund.',
  },
  {
    id: 'small-multiples',
    termId: 'small-multiples',
    domainId: 'design',
    title: 'Pull the Spaghetti Apart',
    subtitle: 'Drag one tangled chart apart until every line has its own panel on the same scale.',
    physicsNote:
      'One series of made-up sales draws both views: every line keeps its own values and one shared scale while its frame moves, and the panels are sorted by the change from the first months to the last.',
  },
  {
    id: 'poka-yoke-sim',
    termId: 'poka-yoke',
    domainId: 'design',
    title: 'The Cut Corner',
    subtitle:
      'Push the card in the wrong way round, then cut one corner off and try the same mistake again.',
    physicsNote:
      'The card outline is tested against the tray outline by exact polygon containment for all four ways of holding it.',
  },
  {
    id: 'natural-mapping',
    termId: 'natural-mapping',
    domainId: 'design',
    title: 'Which Switch Is It?',
    subtitle:
      'Turn on the ringed lamp with no labels: first from a neat row, then from switches placed like the lamps.',
    physicsNote:
      'Every lamp adds inverse-square light with soft furniture shadows; the second layout takes the place of each switch from the place of its lamp.',
  },
  {
    id: 'dark-cockpit',
    termId: 'dark-cockpit',
    domainId: 'design',
    title: 'One Light Means One Problem',
    subtitle:
      'Drag the line across one panel: everything lit on one side, only the fault lit on the other.',
    physicsNote:
      'Thirty-two noisy signals are tested against their own limits several times a second; the fault lights up only from the result of that test.',
  },
  {
    id: 'illegal-states',
    termId: 'make-illegal-states-unrepresentable',
    domainId: 'design',
    title: 'Four Switches or One Dial',
    subtitle:
      'Four switches let one page load, fail and show its orders at once; one handle with four places cannot.',
    physicsNote:
      'Both pages run the same code, which draws a layer for every state that is on. The switches can reach sixteen combinations, the handle only the four that make sense.',
  },
  {
    id: 'state-architecture',
    termId: 'state-architecture',
    domainId: 'design',
    title: 'One Night, Two Apps',
    subtitle:
      'A robot mows a pitch until a hedgehog sits in its way: one app changes a word, the other changes the whole screen.',
    physicsNote:
      'Both apps read the same simulated night: route, share mown, battery and clock. A stripe is light or dark by the direction the mower drove, as on a real pitch.',
  },
  {
    id: 'modular-assets',
    termId: 'modular-assets',
    domainId: 'gamefeel',
    title: 'Modular Assets & Grid Kits',
    subtitle:
      'Like LEGO for level art: walls, floors, and corners all sized to one grid, so they snap into whole buildings with no gaps.',
    physicsNote:
      'Shared power-of-two metric (4 m) + corner pivots eliminate seam gaps and overlapping Z-fighting.',
  },
  {
    id: 'hitstop-trauma',
    termId: 'hitstop',
    domainId: 'gamefeel',
    title: 'Hitstop & Camera Trauma',
    subtitle:
      'Freezing the game for a few frames on a hit and shaking the camera makes a punch feel heavy instead of like swinging through air.',
    physicsNote:
      'Shake = maxOffset · trauma² · noise(t); trauma decays linearly; hitstop scales Δt to 0.',
  },
  {
    id: 'coyote-buffer',
    termId: 'coyote-time',
    domainId: 'gamefeel',
    title: 'Coyote Time & Input Buffering',
    subtitle:
      'Lets you still jump a split second after running off a ledge, and remembers a jump pressed just before landing — so the game never eats your input.',
    physicsNote:
      'Fixed 60 Hz step: jump valid if t − t_leftGround ≤ coyote or t_land − t_press ≤ buffer.',
  },
  {
    id: 'compression-release',
    termId: 'compression-and-release',
    domainId: 'gamefeel',
    title: 'The Passage Before the Hall',
    subtitle:
      'Walk through a low passage and the hall bursts open. Come in through a high one and the same hall is ordinary.',
    physicsNote:
      'CPU ray tracer with bounced daylight. Exposure lags behind, as eyes do, so the hall is dazzling for a moment after the dark passage.',
  },
  {
    id: 'weenie-sightline',
    termId: 'weenie',
    domainId: 'gamefeel',
    title: 'The Tower Over the Roofs',
    subtitle:
      'Pull the tower up. Each street that can see it lights up, and the people who were wandering start walking the same way.',
    physicsNote:
      'A sightline from eye height to the tower top is tested against every roof; walkers turn toward the tower only while they can see it, or have just seen it.',
  },
  {
    id: 'softlock-map',
    termId: 'softlock',
    domainId: 'gamefeel',
    title: 'Where the Key Is, and Who Gets Stranded',
    subtitle:
      'Drag the key. Orange marks every place where the game still runs and you can no longer get out.',
    physicsNote:
      'States are (cell, has key). Forward search from the start minus backward search from the exit gives the softlocks, recomputed on every move.',
  },
  {
    id: 'shuffle-bag',
    termId: 'shuffle-bag',
    domainId: 'gamefeel',
    title: 'Two Boats, One Lake',
    subtitle:
      'Both boats fish by chance, and the share of fish is the same. Only one of them can sink under a run of old boots.',
    physicsNote:
      'Independent draws against Fisher–Yates bags. For n kinds and k of each, the longest possible wait is 2k(n − 1) other draws.',
  },
  {
    id: 'spring-damper',
    termId: 'spring-damper',
    domainId: 'motion',
    title: 'Spring-Damper Physics',
    subtitle:
      'Instead of “move in 300 ms”, things move as if attached to a real spring — snappy or bouncy — and come to rest on their own.',
    physicsNote: 'm·x″ + c·x′ + k·x = 0, integrated with semi-implicit Euler; ζ = c / (2√(km)).',
  },
  {
    id: 'interruptible-motion',
    termId: 'interruptible-transitions',
    domainId: 'motion',
    title: 'Interruptible Motion vs Fixed Easing',
    subtitle:
      'Change your mind mid-animation and a spring smoothly turns around; a fixed-time animation jerks and starts over from scratch.',
    physicsNote:
      'Spring carries (x, v) into the new target; a keyframe animation restarts from its own first frame.',
  },
  {
    id: 'hysteresis-schmitt',
    termId: 'hysteresis',
    domainId: 'motion',
    title: 'Hysteresis Anti-Flicker',
    subtitle:
      'Give “turn on” and “turn off” slightly different thresholds so a shaky cursor or sensor on the edge stops flickering back and forth.',
    physicsNote:
      'Schmitt trigger: on when x > T_high, off when x < T_low; noise is seeded Gaussian.',
  },
  {
    id: 'twinning-timing',
    termId: 'twinning',
    domainId: 'motion',
    title: 'Two Arms, One Gesture',
    subtitle:
      'Slide the second arm a few frames later and the same gesture stops looking like a machine.',
    physicsNote:
      'Forward kinematics at 24 frames per second; each joint follows its key pose through a damped spring.',
  },
  {
    id: 'moving-hold',
    termId: 'moving-hold',
    domainId: 'motion',
    title: 'A Statue and a Cat',
    subtitle: 'Both cats turn to look at you and stop. One of them stops completely.',
    physicsNote: 'Pose = damped settle + slow drift + breathing.',
  },
  {
    id: 'sidechain-headroom',
    termId: 'sidechain-ducking',
    domainId: 'audio',
    title: 'Sidechain Ducking & Headroom',
    subtitle:
      'When someone speaks, the music automatically dips so you hear every word — then swells back when they stop.',
    physicsNote:
      'Envelope follower (attack/release) on the key drives gain reduction = (L − T)(1 − 1/ratio) in dB.',
  },
  {
    id: 'audio-occlusion',
    termId: 'audio-occlusion',
    domainId: 'audio',
    title: 'Occlusion & Low-Pass Muffling',
    subtitle:
      "A sound behind a wall gets muffled and boomy, not just quieter — like music thumping through your neighbor's wall.",
    physicsNote:
      'Web Audio BiquadFilter low-pass; the cutoff falls as more of the wall covers the ray from the speaker to the ear.',
  },
  {
    id: 'worldizing-room',
    termId: 'worldizing',
    domainId: 'audio',
    title: 'The Radio in the Room',
    subtitle:
      'Walk away from the radio. The studio recording becomes a small speaker in a real room.',
    physicsNote:
      'Speaker band-pass and soft clipping, then convolution with a two-ear impulse response: image-source reflections of the drawn room, then a noise tail at its Eyring decay.',
  },
];

export const SPECIMEN_BY_ID: ReadonlyMap<SpecimenId, SpecimenMeta> = new Map(
  SPECIMEN_CATALOG.map((s) => [s.id, s]),
);
