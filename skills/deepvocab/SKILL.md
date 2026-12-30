---
name: deepvocab
description: >-
  Replace vague visual, 3D, UI, typography, motion, game-feel, and audio feedback with exact
  physical, optical, perceptual, and acoustic craft mechanisms. Activate whenever the user says
  something "looks plastic", "too flat", "too CG", "feels floaty", "looks like an AI template",
  "dark mode feels harsh", "animations glitch", or "sounds muddy"; when building 3D scenes,
  shaders, UI systems, interactive animations, game feel, or Web Audio from scratch; when
  reviewing visual or interaction polish; or when writing image/video generation prompts.
---

# DeepVocab — Craft Precision Protocol

Never iterate with vague adjectives ("more realistic", "cleaner", "smoother", "more tactile").
Diagnose the exact physical, optical, perceptual, or acoustic mechanism behind the flaw, apply a
focused set of levers with real math or observable cues, and verify against each lever's failure
mode before finishing.

## Execution protocol

1. **Diagnose before editing or prompting.** Map the complaint or brief to **1 surgical lever**
   (single flaw) or **1 Fix-it Recipe** below (multi-layer flaw).
2. **Pair craft mechanisms with concrete art direction.** DeepVocab supplies physical, optical,
   perceptual, and acoustic mechanisms — never era, place, or worldbuilding lore. For scenes and
   environments, pair **1 concrete paragraph of subject/era/material specifics** with **1 surgical
   lever** or **1 Fix-it Recipe (3–6 levers)**.
3. **Enforce the 3–6 lever budget.** Never dump 10+ techniques into one pass
   or prompt — overstuffed instructions collapse into generic averages. Apply one focused round,
   verify, then layer more only if a specific defect remains.
4. **Separate CODE vs IMAGE / VIDEO strictly:**
   - **Code, shaders, CSS, Web Audio:** Implement real physics, perceptual formulas, and explicit
     numeric parameters from the lever's trigger. Never fake mechanisms with static gradients,
     uniform grunge noise, or fixed non-interruptible timers.
   - **Image / video prompts:** Describe only *observable* light, material behavior, optics, and
     composition. Never leak shader math, CSS properties, or DSP jargon (`GGX`, `F0`, `OKLCH`,
     `BiquadFilter`, `r_inner`) into visual generation prompts.
5. **Run the Pitfall Gate before declaring done.** Check every applied lever against its pitfall
   column below and inspect the Fix-it Recipe's **Verify** criterion on the same frame/state before
   and after.
6. **Keep canonical craft terms in English.** Communicate in the user's language, but keep
   canonical term names (`Concentric Border Radius`, `Sidechain Ducking`, `Rim Light`) in
   English in code, prompts, and summaries so every model recognizes them.

## Symptom → Fix-it Recipe router

| User complaint | Start with recipe | Key levers |
| --- | --- | --- |
| "looks plastic" | `fix-plastic-3d` | Fresnel Effect, Microfacet Roughness, Contact Shadows, Bevel & Chamfer Edges |
| "feels floaty" | `tactile-game-motion-audio` | Coyote Time, Hitstop, Spring-Damper Physics, Interruptible Transitions |
| "too flat" | `cinematic-lighting-stack` | Multi-Bounce GI, Rim Light, GTAO Ambient Occlusion, Contact Shadows |
| "lighting feels fake" | `cinematic-lighting-stack` | Motivated Lighting, Kelvin Color Temp, Color Bleeding, PCSS Soft Shadows |
| "looks too CG" | `atmosphere-optics-camera` | Height-Stratified Wear, Macro-Waviness, Volumetric Fog, Depth of Field & Bokeh |
| "buttons feel dead" | `studio-native-ui` | Fitts’s Law, Spring-Damper Physics, Optical Alignment, Concentric Border Radius |
| "looks cluttered" | `studio-native-ui` | Visual Hierarchy, Tonal Layering, Typographic Measure, Optical Alignment |
| "dark mode looks flat" | `fix-dark-mode-craft` | Dark Mode Elevation, APCA Perceptual Contrast, Tonal Layering, OKLCH Color Space |
| "sounds muddy" | `tactile-game-motion-audio` | Sidechain Ducking, Audio Occlusion, Hysteresis, Hitstop |
| "UI flickers" | `tactile-game-motion-audio` | Hysteresis, Interruptible Transitions, Tabular Numerals, Spring-Damper Physics |

## Fix-it Recipes

### `fix-plastic-3d` — Everything looks like shiny molded vinyl or cheap 3D plastic
- **Apply in order (6 core):** Fresnel Effect → Microfacet Roughness → Specular Occlusion → Contact Shadows → Bevel & Chamfer Edges → Edge Wear *(optional: Height-Stratified Wear, Macro-Waviness)*
- **Verify:** Compare the same camera angle before and after: highlights vary across parts, crevices stay dark, the base sits firmly on the floor, and edges catch thin light strips.

### `cinematic-lighting-stack` — Lighting feels flat, fake, or evenly washed out from nowhere
- **Apply in order (6 core):** Motivated Lighting → Kelvin Color Temp → Multi-Bounce GI → Color Bleeding → Rim Light → Tone Mapping
- **Verify:** You can point to the exact light source, see warm vs cool contrast, spot tinted bounce light in shadows, and still read detail inside the brightest highlight.

### `atmosphere-optics-camera` — 3D render looks sterile, pin-sharp and airless like clinical CG
- **Apply in order (6 core):** Volumetric Fog → Gobos → PCSS Soft Shadows → GTAO Ambient Occlusion → HDR Bloom → Depth of Field & Bokeh
- **Verify:** You can see the light direction in the air, shadows stay sharp where objects touch, crevices read as dark, only true emitters glow, and the subject stays tack-sharp against a soft background.

### `studio-native-ui` — Interface looks cluttered, flat, or like a generic AI template
- **Apply in order (6 core):** Visual Hierarchy → Optical Alignment → Concentric Border Radius → Typographic Measure → Tabular Numerals → Fitts’s Law
- **Verify:** Squint at the screen: one focal point leads, icons look centered, nested corners keep an even gap, numbers do not move while updating, and no click lands on the wrong action.

### `fix-dark-mode-craft` — Dark UI feels harsh, muddy, or strains your eyes after two minutes
- **Apply in order (5 core):** APCA Perceptual Contrast → Dark Mode Elevation → Tonal Layering → OKLCH Color Space → Visual Hierarchy
- **Verify:** Read a full paragraph on a dim monitor: zero eye-straining halo, captions pass APCA Lc >= 60, raised layers read clearly without glowing borders.

### `tactile-game-motion-audio` — Game or app feels floaty, mushy and unresponsive, and sounds muddy
- **Apply in order (6 core):** Hitstop → Coyote Time → Spring-Damper Physics → Interruptible Transitions → Hysteresis → Sidechain Ducking *(optional: Audio Occlusion)*
- **Verify:** Every hit lands with a readable freeze, late jumps still register, animations bend instantly to new input, states never flicker at a threshold, and dialogue cuts through the mix.

## Craft Lever Reference (64 levers)

Use directly with zero external tools. Each row gives the canonical lever, the vague symptom it
replaces, the exact mechanism to implement, and the failure mode to block.

### 3D Graphics & Real-Time Rendering (`graphics`)

| Lever | Symptom | Exact trigger & mechanism | Pitfall — never do this |
| --- | --- | --- | --- |
| **Motivated Lighting** (`motivated-lighting`) | lighting feels fake; where is that light coming from | Use motivated lighting from visible practical fixtures with inverse-square decay; cut ambient fill below 0.15. | A second strong key can imply a window on a solid wall. |
| **Rim Light** (`rim-light`) | the figure disappears into the background; the character has a sticker outline | Add a narrow rear kicker SpotLight (145° behind camera) for a crisp rim light separating the silhouette from darkness. | A view-dependent rim with no visibility test shines through the collar. |
| **Volumetric Fog** (`volumetric-fog`) | fog looks like a white overlay; the flashlight leaves a trail | Add anisotropic volumetric fog (Henyey-Greenstein g≈0.65) and shadow-mapped god rays to separate scene depth. | Long history weights smear moving flashlights. |
| **Gobos** (`gobos`) | wall looks empty; the light is too clean and boring | Attach a monochrome gobo / light cookie mask to the key light with subtle UV drift to break up blank lit surfaces. | Razor-sharp cookies at every distance read as a texture stamp, not as shadow from a real object. |
| **Color Bleeding** (`color-bleeding`) | the red rug has no effect on the room; objects look pasted in | Enable multi-bounce diffuse GI (lightmaps, DDGI, or SH probes) for realistic color bleeding into neighboring shadows. | Overbright saturated albedo turns a subtle reflex into a neon spill. |
| **Contact Shadows** (`contact-shadows`) | feet look floaty; objects look pasted in | Add short screen-space contact shadows toward the key light (0.05–0.25 m) so grounded objects never float. | Long traces invent shadows across unrelated depth layers. |
| **Bevel & Chamfer Edges** (`bevel-edges`) | the edges look computer generated; the box has no edge highlights | Add 1–3 mm beveled edges or weighted-normal chamfers on hard surfaces so grazing light catches clean specular rims. | One oversized radius makes sheet metal look like a foam toy. |
| **Microfacet Roughness** (`microfacet-roughness`) | looks like plastic; everything looks wet | Drive PBR microfacet roughness from authored roughness maps (never one scalar), separating polished, satin, and matte zones. | A gloss map has the opposite convention in many pipelines. Check before packing channels. |
| **Specular Occlusion** (`specular-occlusion`) | metal glows in cracks; sky reflections leak indoors | Derive specular occlusion from cavity AO and roughness (Lagarde formula) so recessed crevices never leak bright sky reflections. | Scalar diffuse AO can erase a valid mirror reflection through a narrow gap. |
| **Edge Wear** (`edge-wear`) | the prop looks factory new; all the edges are scratched the same | Mask paint chips and roughness polish with baked convex curvature-based edge wear instead of uniform grunge overlays. | A baked curvature map can include UV seams and triangulation marks. |
| **Height-Stratified Wear** (`height-stratified-wear`) | the dirt looks pasted on evenly; the wall looks like random grunge noise | Drive surface aging with world-space height-stratified wear: damp dark splash band near floor contact, hand-polished satin roughness at reach height, and gravity streaks below overhangs instead of uniform grunge. | Cranking every band to maximum turns a lived-in building into a haunted house; keep wear subtle and motivated by floor contact, touch zones, and overhangs. |
| **Macro-Waviness** (`macro-waviness`) | walls look like flat polygons; large surfaces feel mathematically dead | Perturb large architectural and metallic normals with subtle low-frequency macro-waviness (0.3–1.5° tilt across 0.4–2 m wavelengths) so raking light and reflections undulate naturally instead of reading as dead flat planes. | High-frequency bump noise reads as lumpy plastic or wet clay; keep amplitudes tiny and wavelengths broad so surfaces stay flat head-on and reveal ripples only at grazing angles. |
| **Fresnel Effect** (`fresnel`) | looks plastic; glass looks painted on | Apply physically accurate Schlick Fresnel reflections (dielectric F0 ≈ 0.04) so grazing edges brighten naturally toward mirror. | Adding a second Fresnel rim to an existing PBR shader doubles the edge response. |
| **Tone Mapping** (`tone-mapping`) | everything blows out to white; bright colours turn into flat patches | Apply AgX or ACES filmic tone mapping in linear HDR space so bright highlights roll off smoothly without harsh hue skew or clipping. | A fitted RGB curve alone does not reproduce the entire ACES colour pipeline. |
| **Subsurface Scattering** (`subsurface-scattering`) | skin looks waxy; ears look like solid stone | Enable physically calibrated subsurface scattering (Burley SSS + thickness map) for soft backlit organic glow. | A scene scale mismatch can turn skin into candle wax. |
| **Depth of Field & Bokeh** (`bokeh-depth-of-field`) | the blur looks like portrait mode cutout; background lights look like mush | Compute physical circle-of-confusion bokeh depth of field with near/far separation so out-of-focus highlights form crisp optical discs. | One depth sample per pixel cannot recover the hidden background behind a wide foreground blur. |
| **HDR Bloom** (`bloom`) | everything has a neon halo; bright lamps have no glow | Use energy-conserving multi-mip physically plausible bloom (low blend 0.03–0.06, no hard threshold) so only true HDR sources glow. | An additive blur with no normalization lifts the whole image and changes exposure. |
| **PCSS Soft Shadows** (`pcss`) | shadows look airbrushed; the whole shadow is razor sharp | Use PCSS blocker search for contact-hardening soft shadows: razor-sharp at contact, softening smoothly with distance. | Using nonlinear depth in the distance ratio distorts the penumbra. |
| **GTAO Ambient Occlusion** (`gtao`) | corners look dirty; the grooves have no depth | Compute horizon-based GTAO ambient occlusion with multi-bounce albedo so corners darken without muddy gray halos. | Multiplying the final image by AO darkens direct sunlight too. |
| **Multi-Bounce GI** (`multi-bounce-gi`) | corners turn into black holes; light stops at the doorway | Enable multi-bounce indirect light (3+ diffuse bounces) with energy conservation so recesses stay softly readable. | Reinjecting the full accumulated light at every step makes the room gain energy. |
| **Kelvin Color Temp** (`kelvin-color-temperature`) | all the lights are the same white; the room feels sterile | Set every light by physical Kelvin color temperature (2700K–3200K warm keys vs 6500K–9000K cool sky fill) for clean contrast. | Temperature alone cannot describe a green fluorescent cast. |
| **Parallax Occlusion** (`parallax-occlusion-mapping`) | bricks look like wallpaper; the grooves vanish from the side | Ray-march heightmaps with self-shadowed POM for genuine parallax occlusion depth on flat architectural surfaces. | The mesh silhouette stays flat. Model deep breaks along exposed edges. |
| **Gerstner Waves** (`gerstner-waves`) | waves look like rolling tubes; water moves straight up and down | Displace water vertices with summed multi-directional Gerstner waves and analytical normals for pinched crests and broad troughs. | Excess combined steepness folds the surface through itself. |
| **Negative Fill** (`negative-fill`) | the face has no shape; the lighting is flat even though I added more lights | Add negative fill on the shadow side: a large black, non-reflective card just out of frame that blocks ambient and bounce light, with the key light unchanged and no extra lamp. | Turning down the ambient light instead darkens the whole picture. Negative fill works on one side only, and it needs bounced light to take away: in a black room it does nothing. |
| **Family of Angles** (`family-of-angles`) | the metal looks flat and gray; there's an ugly hotspot and moving the light doesn't help | Light the shiny surface by its family of angles: compute what the camera sees reflected in it, place one large softbox so its edge falls inside that zone for a smooth gradient, and keep every other light outside it. | The zone moves with the camera. A highlight tuned for one view is gone in the next, and a curved surface sees almost the whole room, so it needs very large sources. |
| **Shift Lens** (`shift-lens`) | the building looks like it's falling over; the architecture render looks amateur | Frame this like a shift lens: camera level at about 1.6 m, zero pitch, and the building brought into frame with a vertical projection shift (an off-axis frustum), so all vertical edges stay parallel to the frame; no miniature blur. | Most people know tilt-shift as the blur that turns streets into toy models; that is the tilt, not the shift. A very large shift stretches the top of the building, and a dramatic low angle may want its converging walls. |
| **Primary, Secondary, Tertiary Forms** (`primary-secondary-tertiary-forms`) | lots of detail but it still looks cheap; it looks like a smooth blob with noise on it | Model this in primary, secondary and tertiary forms: lock the silhouette first, then add the medium structural shapes, then fine detail in selected areas only; do not jump from a primitive straight to surface noise. | Fine detail everywhere hides the medium shapes again. Leave quiet areas, and judge the first two passes in plain gray clay before any texture goes on. |
| **Notan** (`notan`) | it looks like mush as a thumbnail; it's busy but nothing stands out | Start from a two-value notan: a few large connected dark and light shapes with one tone dominant; then add colour and detail without breaking those value groups, and show me the thresholded version. | It is a plan made before the picture, not a filter put on afterwards. Exactly half dark and half light tends to look restless, so let one side win. |
| **Lost and Found Edges** (`lost-and-found-edges`) | it looks cut out and pasted on; everything is equally sharp | Use lost and found edges: let the shadow side merge into a background of matching value, and keep the crispest, highest-contrast edge at the focal point; no uniform rim or outline all the way round. | Keep it for images and hero scenes. A player or a user who has to find an object at once needs its whole outline, and that is the job of a rim light. |
| **Tangents** (`tangents`) | it looks like the lamp is growing out of her head; something about the framing bugs me and I can't say what | Check this composition for visual tangents: wherever two contours, or a contour and the frame, barely touch or line up, move the object or the camera until they clearly overlap or clearly separate; list the ones you fixed. | Say “visual tangents”, or a coding agent will reach for trigonometry. Look again after every camera move, because fixing one can create the next. |
| **Counterchange** (`counterchange`) | the subject disappears halfway up; I had to add an outline to make it visible | Use counterchange on the main vertical form: light against the dark ground at the base, dark against the bright sky at the top, with one short soft transition; do not add an outline. | Spell out the flip next to the word: outside painting it is little known, and in heraldry it names a colour-swapping pattern. A changeover in the middle of a face or a logo damages the thing you want to show. |

### Game Feel, Animation & World Craft (`gamefeel`)

| Lever | Symptom | Exact trigger & mechanism | Pitfall — never do this |
| --- | --- | --- | --- |
| **Modular Assets** (`modular-assets`) | repetitive gray boxes; impossible to iterate on levels | Use global modular assets on a shared snap grid with corner, trim, and variant-breaker pieces so worlds assemble seamlessly. | Too few breaker pieces make the grid rhythm obvious within a single corridor. |
| **Hitstop** (`hitstop`) | combat feels weightless; hits feel weak | Add 4-frame hitstop (65 ms impact freeze on attacker and target) while keeping sparks and damped camera trauma live. | Repeated overlap events can restart the freeze indefinitely. |
| **Coyote Time** (`coyote-time`) | jumping feels unfair; jumps feel unforgiving | Add 100 ms coyote time after leaving ledges paired with a 100 ms jump input buffer before landing. | Starting the timer on deliberate takeoff grants an accidental double jump. |
| **Compression and Release** (`compression-and-release`) | the big hall doesn't feel big; I made the room larger and it is still not impressive | Use compression and release before the main space: a low, narrow, dim passage that hides it, then open height, width and light at one threshold, without enlarging the main space. | Every big room cannot be a reveal; leave a quiet stretch between them. In a combat game the open side may be the frightening one, and a passage that is too long or too tight only annoys. |
| **Weenie** (`weenie`) | I keep getting lost; I did not know where to go next | Guide people with a level-design weenie instead of markers: one contrasting landmark visible from the entrance and from each junction, briefly hidden and revealed closer on the way, with the next one in view on arrival. | Two landmarks of equal pull cancel each other out. A landmark also only gets people there: the place itself still has to be worth the walk. Say “level-design weenie”, because the bare word has other meanings. |
| **Softlock** (`softlock`) | I got stuck and had to start over; the form will not let me continue and does not say why | Audit this flow for every softlock: list each reachable state from which the goal can no longer be reached, name the move that causes it, and give each one a way out. | A dead end the player chose and understands is a loss, and a loss is fine if it is announced. Some game communities also say “soft lock” for loose aim targeting, so define the word when you use it. |
| **Shuffle Bag** (`shuffle-bag`) | the random is rigged; it played the same sound three times in a row | Use a shuffle bag instead of independent random picks: draw without replacement, refill when empty, and state the longest possible wait for any item. If two of the same in a row would be noticed, as with sounds, also block a repeat across the refill. | A small bag can be counted: near the end the player knows what is left. Use a bigger bag if that matters, and real independent draws for dice, lotteries and anything with money in it. |

### UI, Typography & Visual Design (`design`)

| Lever | Symptom | Exact trigger & mechanism | Pitfall — never do this |
| --- | --- | --- | --- |
| **Concentric Border Radius** (`concentric-border-radius`) | corners look off; nested cards look clumsy | Use concentric border radius on every nested surface: derive inner radius = outer radius − padding (clamped at 0) from shared radius and spacing tokens so corner gaps stay even at every nesting level. | When the padding exceeds the outer radius the inner corner must go square (0), not negative; and do not force concentricity on loose, widely spaced children whose arcs no longer read as nested. |
| **Tonal Layering** (`tonal-layering`) | dark mode looks muddy; too many borders | Build depth with tonal layering: a 3–4 step neutral OKLCH surface ramp (base → card → inset → popover, ΔL ≈ 0.02–0.04 per step) plus 1 px low-alpha hairlines instead of heavy borders, drop shadows and card-in-card boxes. | Pure black (#000) canvas leaves no room below for wells and kills tonal layering in dark mode; start around L 0.15–0.2. |
| **Dark Mode Elevation** (`dark-mode-halation`) | dark mode looks flat; cards disappear in dark mode | Build dark mode elevation from deep ink, not #000: off-white copy (~L 0.92), surfaces that step lighter as they rise, and a 1 px top-edge specular rim on raised layers instead of invisible drop shadows. | Do not just invert the light theme or reuse its shadows; and keep the rim subtle — a bright white outline on every card reads as a cheap stroke, not light. |
| **Tabular Numerals** (`tabular-numerals`) | the counter jitters; numbers in the table look messy | Render every live or comparative number with tabular numerals (font-variant-numeric: tabular-nums), right-aligned in fixed-decimal columns so digits and decimal points stay locked as values tick. | In running prose tabular figures look gappy around “1”; keep proportional figures for body text. |
| **Fitts’s Law** (`fitts-law`) | hard to tap; I keep missing the button | Size and place every control by Fitts’s law: ≥ 44 px hit targets with padded invisible hitboxes, primary actions on the pointer’s path or pinned to screen edges, and destructive actions spaced well away from frequent ones. | Making destructive actions big and close accelerates mistakes; Fitts’s law also tells you to put “Delete” farther away. |
| **Optical Alignment** (`optical-alignment`) | buttons look off-center; the play icon is not in the middle | Use optical alignment instead of raw bbox centering: nudge directional triangles right by ~w/6 and balance icon-text baselines. | Don’t hand-nudge each instance with margins; the fix belongs in the glyph or component, or it rots on the next refactor. |
| **Visual Hierarchy** (`visual-hierarchy`) | make it pop; I don’t know where to look | Enforce visual hierarchy: one dominant focal point per view, 2–3 secondary anchors, and muted metadata that passes a blur test. | Fixing hierarchy by adding color is the trap; most bad hierarchy is fixed by removing emphasis, not adding it. |
| **Typographic Measure** (`typographic-measure`) | wall of text; the text is tiring to read | Set body copy to a typographic measure of 60–75 characters (max-width: 66ch) with 1.5–1.6 line height on a 4 px baseline rhythm, narrowing to ~45ch on mobile instead of edge-to-edge lines. | Measure rules are for continuous reading; applying 65ch to table cells, labels or code blocks wastes space. |
| **APCA Perceptual Contrast** (`apca-perceptual-contrast`) | passes contrast but still hard to read; dark mode text looks muddy | Validate text with APCA perceptual contrast (Lc ≥75 body, ≥60 UI labels, ≥45 headlines), scoring light and dark polarity separately. | APCA is not yet a legal standard; for compliance work you must still meet WCAG 2.x AA and use APCA as the stricter perceptual check on top. |
| **OKLCH Color Space** (`oklch-color-space`) | palette looks uneven; gradient goes muddy in the middle | Author ramps in OKLCH color space: step lightness L evenly, match L across semantic hues at equal steps, and interpolate gradients in oklch. | High-chroma OKLCH values silently clip outside sRGB on older displays; always check gamut and supply a fallback. |
| **MECE** (`mece`) | I never know which menu it is under; the categories feel random | Make the grouping MECE: use one splitting question per level, list every item with its single home, show me each overlap and gap you found and how you resolved it, and do not hide leftovers in “Other”. | One home per item does not mean one way to reach it: a cross-link from a second place is fine. And tags, search filters and moods are allowed to overlap, so do not force them into boxes. |
| **Information Scent** (`information-scent`) | I had to click everything to find it; the menu looks clean but nobody finds anything | Strengthen the information scent: for each top user goal make the right link recognisable from its label alone, replace generic labels such as “Solutions” or “Resources” with words from the page behind them, and give me a table of goal to first click. | Scent is a promise. A label that smells right and opens the wrong page costs more trust than a vague one, and stuffing every keyword into a label makes all of them smell the same. |
| **Small Multiples** (`small-multiples`) | it is a spaghetti chart; I keep going back to the legend | Redraw this as small multiples: one panel per series with identical shared axes, ordered by change instead of alphabetically, labelled directly with no legend, and all other series faint in the background of each panel. | If each panel gets its own scale, a flat line and a crash look alike, which is worse than the tangle. For reading exact differences between two lines, put just those two in one chart. |
| **Poka-Yoke** (`poka-yoke`) | users keep entering it wrong; we added a warning and they still do it | Poka-yoke this flow: list every likely mistake, make each one impossible through the control itself, and keep error messages only for what cannot be prevented. | A constraint that is slightly wrong locks out real people: names with one letter, addresses without a street. Block only what can never be valid, and leave an undo for the rest. |
| **Natural Mapping** (`natural-mapping`) | I always turn on the wrong one; I have to read the labels every time | Use natural mapping: arrange the controls in the same layout and direction as the things they affect, or place them on those things, so the panel still works with its labels hidden. | Many settings have no place or direction to copy; forcing a spatial layout on “Language” or “Currency” only confuses. And left to right is not universal, so mirror the layout for right-to-left readers. |
| **Dark Cockpit** (`dark-cockpit`) | the dashboard is a Christmas tree; everything is green but I still have to check it all | Design this dashboard as a dark cockpit: readings in range stay neutral and silent, only deviations light up, graded by urgency and each with an action, and a quiet last-checked time proves the monitoring is alive. This is about alerts, not dark mode. | Silence only works if people trust it. Without a last-checked time nobody can tell “all fine” from “the monitor died”, and a limit set too tight brings the Christmas tree back. |
| **Make Illegal States Unrepresentable** (`make-illegal-states-unrepresentable`) | it shows a spinner and an error at once; it says no results while it is still loading | Make illegal states unrepresentable: replace the separate loading, error, empty and data flags with one discriminated union, let each state carry only its own data, and render exactly one designed view per state. | Do not prune real situations by mistake. “Showing old data while refreshing” is a true state, so give it a name instead of bringing the flag back. Data from outside still has to be checked on the way in. |
| **State Architecture** (`state-architecture`) | it stopped and I didn't notice; it looks the same whether it works or waits for me | Design the state architecture before the layout: calm when nothing needs me, working, a decision needed, and a closer look are four different screens in density and emphasis, and each has one thing that matters most. | Four screens must still feel like one product. Keep the name, the type and the place of the main action, and change what fills the screen. Do not give every small status its own screen: a new one is worth it only when the person has something different to do. |

### Motion & Interaction Physics (`motion`)

| Lever | Symptom | Exact trigger & mechanism | Pitfall — never do this |
| --- | --- | --- | --- |
| **Spring-Damper Physics** (`spring-damper`) | UI feels robotic; the animation feels fake | Drive motion with spring-damper physics (response 0.3–0.5s, ζ 0.75–1.0) seeded by live velocity instead of fixed duration timers. | Bouncy springs on everyday menus and toasts quickly feel toy-like; save visible bounce for things you actually grab and flick. |
| **Interruptible Transitions** (`interruptible-transitions`) | the animation glitches if I click fast; UI feels unresponsive during animations | Make UI transitions use interruptible motion with velocity-preserving spring physics instead of fixed non-interruptible timers. | Plain CSS transitions can reverse position, but they drop your speed, and @keyframes restart from scratch — use a spring or WAAPI with velocity tracking. |
| **Hysteresis** (`hysteresis`) | hover flickers; the header keeps jumping | Stabilize threshold states with hysteresis: split enter/exit thresholds beyond input noise plus 120 ms hover-intent and 300 ms grace. | Make the gap too wide and the UI starts feeling sticky or stubborn — size it just big enough to swallow real jitter. |
| **Twinning** (`twinning`) | the character moves like a robot; the character is stiff | Remove twinning: no two limbs or elements may share the same pose, start frame and stop frame unless the symmetry is deliberate; pick a leader and offset the rest by a few frames. | Symmetry is right when force or ceremony is the point: two fists hitting a desk, a salute, a choir. Too much delay and the second arm looks forgotten. |
| **Moving Hold** (`moving-hold`) | it looks dead when it stops; the character freezes between moves | Give every held pose a moving hold: overshoot slightly, settle, then keep a barely visible drift with breathing, blinks and small eye shifts, with no identical frames and no floaty sway. | It is for people and creatures. Panels and buttons should come to a full rest. A sudden dead freeze is also a good joke when you mean it. |

### Audio & Atmosphere Craft (`audio`)

| Lever | Symptom | Exact trigger & mechanism | Pitfall — never do this |
| --- | --- | --- | --- |
| **Sidechain Ducking** (`sidechain-ducking`) | dialogue gets lost in the music; music drowns out dialogue | Use continuous envelope-following sidechain ducking across music and ambience buses with short lookahead and master headroom limiting so dialogue always cuts cleanly. | Duck too hard or snap back too fast and the music will awkwardly pump on every syllable. Keep the dip gentle and let the release bridge the little pauses between words. |
| **Audio Occlusion** (`audio-occlusion`) | sound feels fake behind walls; sound behind wall feels fake | Model continuous partial audio occlusion with edge diffraction around obstacles, smooth distance-scaled low-pass filtering, and attenuated reverb reflections. | Don’t flip the filter on a single raycast hit — thin props and doorframes will make it flicker on and off. Cast a few rays (or add a small deadzone) and don’t muffle sounds so hard that players lose useful gameplay cues. |
| **Worldizing** (`worldizing`) | the music sounds pasted on top; the radio doesn't sound like it is in the room | Apply worldizing to in-scene music: band-limit it to the device that plays it, convolve it with the impulse response of that room, set direct sound against reflections by distance, and crossfade to the clean mix when it becomes score. | Reverb alone is not worldizing. Skip the speaker stage and you get a studio track in a cave. It is also a different job from audio occlusion, which is about a wall in the way. |

## Show the user

Every lever has a page with a live before and after: `https://mikasawa.github.io/deepvocab/t/<id>/`, for example
https://mikasawa.github.io/deepvocab/t/rim-light/. Link it when the user asks what a term means or has to choose between two.
