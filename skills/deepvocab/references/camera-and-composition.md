# Camera and composition

## Tone Mapping

Squeezes very bright light into what a screen can show without turning it flat white.

- **Code:** Apply AgX or ACES filmic tone mapping in linear HDR space so bright highlights roll off smoothly without harsh hue skew or clipping.
- **Prompt:** Grade highlights with rich filmic tone mapping: velvety shoulder roll-off in bright light and deep, clean shadow contrast.
- **Right:** The curtain keeps its folds beside a brilliant sky.
- **Avoid:** A fitted RGB curve alone does not reproduce the entire ACES colour pipeline.
- **Page:** https://mikasawa.github.io/deepvocab/t/tone-mapping/

## Depth of Field & Bokeh

Keeps the subject sharp and blurs the background into soft discs of light, like a real camera.

- **Code:** Compute physical circle-of-confusion bokeh depth of field with near/far separation so out-of-focus highlights form crisp optical discs.
- **Prompt:** Focus crisply on the subject with shallow bokeh depth of field that melts background highlights into smooth optical discs.
- **Right:** Streetlights become aperture shapes while the eyes stay crisp.
- **Avoid:** One depth sample per pixel cannot recover the hidden background behind a wide foreground blur.
- **Page:** https://mikasawa.github.io/deepvocab/t/bokeh-depth-of-field/

## HDR Bloom

A soft glow around very bright things, like a street lamp at night.

- **Code:** Use energy-conserving multi-mip physically plausible bloom (low blend 0.03–0.06, no hard threshold) so only true HDR sources glow.
- **Prompt:** Add a restrained, physically plausible bloom: a soft optical halo blooming gently around the brightest light sources, never milky haze.
- **Right:** The glow falls away gradually with distance.
- **Avoid:** An additive blur with no normalization lifts the whole image and changes exposure.
- **Page:** https://mikasawa.github.io/deepvocab/t/bloom/

## Shift Lens

The lens slides up while the camera stays level, so tall buildings stand upright instead of leaning back.

- **Code:** Frame this like a shift lens: camera level at about 1.6 m, zero pitch, and the building brought into frame with a vertical projection shift (an off-axis frustum), so all vertical edges stay parallel to the frame; no miniature blur.
- **Prompt:** Photograph it as if with a shift lens: eye-level view, camera perfectly level, all vertical lines upright and parallel to the edges of the picture, everything in focus, no miniature effect.
- **Right:** The camera stays level, the lens moves up, and the walls run parallel to the frame.
- **Avoid:** Most people know tilt-shift as the blur that turns streets into toy models; that is the tilt, not the shift. A very large shift stretches the top of the building, and a dramatic low angle may want its converging walls.
- **Page:** https://mikasawa.github.io/deepvocab/t/shift-lens/

## Notan

Reduce the whole picture to flat dark and light shapes first, and go on only if that arrangement already works.

- **Code:** Start from a two-value notan: a few large connected dark and light shapes with one tone dominant; then add colour and detail without breaking those value groups, and show me the thresholded version.
- **Prompt:** Compose from a two-value notan: a few large connected dark shapes against a few large connected light ones, one tone clearly dominant, readable at thumbnail size.
- **Right:** Against the low sun, trees and bank join into one dark shape, water and sky into one light one.
- **Avoid:** It is a plan made before the picture, not a filter put on afterwards. Exactly half dark and half light tends to look restless, so let one side win.
- **Page:** https://mikasawa.github.io/deepvocab/t/notan/

## Lost and Found Edges

Parts of an outline melt into the background and return elsewhere, so the viewer’s eye completes the shape.

- **Code:** Use lost and found edges: let the shadow side merge into a background of matching value, and keep the crispest, highest-contrast edge at the focal point; no uniform rim or outline all the way round.
- **Prompt:** Paint it with lost and found edges: the shadow side dissolves into a background of the same darkness, while the edge at the focal point stays crisp and bright.
- **Right:** The lit profile is sharp; the back of the head and the far shoulder sink into the dark.
- **Avoid:** Keep it for images and hero scenes. A player or a user who has to find an object at once needs its whole outline, and that is the job of a rim light.
- **Page:** https://mikasawa.github.io/deepvocab/t/lost-and-found-edges/

## Tangents

Outlines that only just touch or line up, which flattens depth and makes separate things look joined.

- **Code:** Check this composition for visual tangents: wherever two contours, or a contour and the frame, barely touch or line up, move the object or the camera until they clearly overlap or clearly separate; list the ones you fixed.
- **Prompt:** Avoid visual tangents: no outlines that just touch or line up; every object either clearly overlaps the one behind it or stands clearly apart from it and from the edge of the picture.
- **Right:** One step to the side puts clear wall between them, and the room has depth again.
- **Avoid:** Say “visual tangents”, or a coding agent will reach for trigonometry. Look again after every camera move, because fixing one can create the next.
- **Page:** https://mikasawa.github.io/deepvocab/t/tangents/

## Counterchange

One object goes from light against dark to dark against light along its length, so it reads all the way.

- **Code:** Use counterchange on the main vertical form: light against the dark ground at the base, dark against the bright sky at the top, with one short soft transition; do not add an outline.
- **Prompt:** Use counterchange: the main subject is light where the background is dark and dark where the background is bright, with one short soft transition along its length and no outline.
- **Right:** A cloud shadow turns the top dark, so the tower is clear against the woods and against the sky.
- **Avoid:** Spell out the flip next to the word: outside painting it is little known, and in heraldry it names a colour-swapping pattern. A changeover in the middle of a face or a logo damages the thing you want to show.
- **Page:** https://mikasawa.github.io/deepvocab/t/counterchange/
