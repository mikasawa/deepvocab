# Light and shadow

## Motivated Lighting

Every light in the scene has a believable source, like a window, lamp or screen.

- **Code:** Use motivated lighting from visible practical fixtures with inverse-square decay; cut ambient fill below 0.15.
- **Prompt:** Use motivated lighting: every highlight and shadow comes from a visible light source in the scene, with zero flat fill.
- **Right:** The face darkens as the actor turns from the window.
- **Avoid:** A second strong key can imply a window on a solid wall.
- **Page:** https://mikasawa.github.io/deepvocab/t/motivated-lighting/

## Rim Light

A light from behind that outlines the edges of a subject so it pops off the background.

- **Code:** Add a narrow rear kicker SpotLight (145° behind camera) for a crisp rim light separating the silhouette from darkness.
- **Prompt:** Add a crisp rim light from behind to trace the silhouette edge and cleanly separate the subject from the dark background.
- **Right:** A strip of light breaks at the collar and returns on the hair.
- **Avoid:** A view-dependent rim with no visibility test shines through the collar.
- **Page:** https://mikasawa.github.io/deepvocab/t/rim-light/

## Volumetric Fog

Real 3D fog that actually catches flashlight beams and casts shadows through the air.

- **Code:** Add anisotropic volumetric fog (Henyey-Greenstein g≈0.65) and shadow-mapped god rays to separate scene depth.
- **Prompt:** Add subtle volumetric fog with directional light shafts and aerial perspective to separate depth layers.
- **Right:** Only the air inside the beam lights up.
- **Avoid:** Long history weights smear moving flashlights.
- **Page:** https://mikasawa.github.io/deepvocab/t/volumetric-fog/

## Gobos

A stencil placed in front of a light that projects dappled leaves, window blinds, or cloud shadows across a room.

- **Code:** Attach a monochrome gobo / light cookie mask to the key light with subtle UV drift to break up blank lit surfaces.
- **Prompt:** Project subtle gobo shadows (foliage, blinds, or architectural frames) across flat surfaces to break up uniform light.
- **Right:** A slowly swaying leaf cookie breaks the key light into dapples, motivated by an unseen tree.
- **Avoid:** Razor-sharp cookies at every distance read as a texture stamp, not as shadow from a real object.
- **Page:** https://mikasawa.github.io/deepvocab/t/gobos/

## Color Bleeding

A colored wall tints nearby objects with its color through bounced light.

- **Code:** Enable multi-bounce diffuse GI (lightmaps, DDGI, or SH probes) for realistic color bleeding into neighboring shadows.
- **Prompt:** Add natural color bleeding so strongly lit colored surfaces subtly tint adjacent shadows with bounce light.
- **Right:** Only the side exposed to the wall warms up.
- **Avoid:** Overbright saturated albedo turns a subtle reflex into a neon spill.
- **Page:** https://mikasawa.github.io/deepvocab/t/color-bleeding/

## Contact Shadows

Tiny sharp shadows exactly where objects touch the ground, so they don’t look like they float.

- **Code:** Add short screen-space contact shadows toward the key light (0.05–0.25 m) so grounded objects never float.
- **Prompt:** Ground every resting object with tight, dark contact shadows right where its base meets the supporting surface.
- **Right:** The heel sits firmly while the raised toe leaves a gap.
- **Avoid:** Long traces invent shadows across unrelated depth layers.
- **Page:** https://mikasawa.github.io/deepvocab/t/contact-shadows/

## Specular Occlusion

Stops shiny surfaces from reflecting the bright sky when they are tucked deep inside crevices or under roofs.

- **Code:** Derive specular occlusion from cavity AO and roughness (Lagarde formula) so recessed crevices never leak bright sky reflections.
- **Prompt:** Apply realistic specular occlusion inside deep grooves, vents, and overhangs so dark recesses block stray sky reflections.
- **Right:** The glint appears only at the open edge.
- **Avoid:** Scalar diffuse AO can erase a valid mirror reflection through a narrow gap.
- **Page:** https://mikasawa.github.io/deepvocab/t/specular-occlusion/

## PCSS Soft Shadows

Shadows that are sharp where an object touches the ground and blurry farther away.

- **Code:** Use PCSS blocker search for contact-hardening soft shadows: razor-sharp at contact, softening smoothly with distance.
- **Prompt:** Render natural contact-hardening soft shadows that stay crisp at contact points and soften gracefully farther out.
- **Right:** The feet print sharply while the seat casts a soft patch.
- **Avoid:** Using nonlinear depth in the distance ratio distorts the penumbra.
- **Page:** https://mikasawa.github.io/deepvocab/t/pcss/

## GTAO Ambient Occlusion

Soft darkening in corners and under objects, where less light can reach.

- **Code:** Compute horizon-based GTAO ambient occlusion with multi-bounce albedo so corners darken without muddy gray halos.
- **Prompt:** Deepen tight crevices, corners, and undersides with subtle ambient occlusion so forms feel solidly seated together.
- **Right:** Only tight recesses lose diffuse fill.
- **Avoid:** Multiplying the final image by AO darkens direct sunlight too.
- **Page:** https://mikasawa.github.io/deepvocab/t/gtao/

## Multi-Bounce GI

Light bouncing around a room several times, filling shadows and corners.

- **Code:** Enable multi-bounce indirect light (3+ diffuse bounces) with energy conservation so recesses stay softly readable.
- **Prompt:** Fill recessed corners with gentle multi-bounce indirect light so shadows stay luminous and layered rather than dead black.
- **Right:** The landing still catches a faint wash from the wall.
- **Avoid:** Reinjecting the full accumulated light at every step makes the room gain energy.
- **Page:** https://mikasawa.github.io/deepvocab/t/multi-bounce-gi/

## Kelvin Color Temp

A number for how warm (orange) or cool (blue) a light looks.

- **Code:** Set every light by physical Kelvin color temperature (2700K–3200K warm keys vs 6500K–9000K cool sky fill) for clean contrast.
- **Prompt:** Separate warm and cool zones with realistic Kelvin color temperature: amber practical glow against crisp blue shadow fill.
- **Right:** Warm lamplight meets cool daylight on the same page.
- **Avoid:** Temperature alone cannot describe a green fluorescent cast.
- **Page:** https://mikasawa.github.io/deepvocab/t/kelvin-color-temperature/

## Negative Fill

Something black beside the subject soaks up bounced light, so the shadow side gets darker without touching a lamp.

- **Code:** Add negative fill on the shadow side: a large black, non-reflective card just out of frame that blocks ambient and bounce light, with the key light unchanged and no extra lamp.
- **Prompt:** Use negative fill: a black surface just out of frame absorbs the bounced light, so the shadow side of the subject falls deep and shapely while the lit side stays the same.
- **Right:** The shadow cheek falls two stops below the lit one; the lit cheek and the wall stay as they were.
- **Avoid:** Turning down the ambient light instead darkens the whole picture. Negative fill works on one side only, and it needs bounced light to take away: in a black room it does nothing.
- **Page:** https://mikasawa.github.io/deepvocab/t/negative-fill/
