# Interface: layout, type and color

## Concentric Border Radius

Nested rounded corners share one center: inner radius = outer radius − padding, so the gap around every curve stays even.

- **Code:** Use concentric border radius on every nested surface: derive inner radius = outer radius − padding (clamped at 0) from shared radius and spacing tokens so corner gaps stay even at every nesting level.
- **Prompt:** Nested rounded panels with concentric border radius, every inner corner sharing its outer corner’s center so the gap stays perfectly even around each curve.
- **Right:** Outer 24 px, padding 8 px → inner 16 px → chip 8 px; the arcs share one center and the gap stays even.
- **Avoid:** When the padding exceeds the outer radius the inner corner must go square (0), not negative; and do not force concentricity on loose, widely spaced children whose arcs no longer read as nested.
- **Page:** https://mikasawa.github.io/deepvocab/t/concentric-border-radius/

## Tonal Layering

Showing depth by stepping background shades lighter or darker instead of drawing borders and heavy shadows.

- **Code:** Build depth with tonal layering: a 3–4 step neutral OKLCH surface ramp (base → card → inset → popover, ΔL ≈ 0.02–0.04 per step) plus 1 px low-alpha hairlines instead of heavy borders, drop shadows and card-in-card boxes.
- **Prompt:** Build depth through calm tonal layering using subtle neutral shade steps between page canvas, raised cards, and recessed input wells.
- **Right:** Soft off-white page (L 0.97), crisp white cards (L 1.0), slightly recessed inputs (L 0.95) — clear depth without a single line.
- **Avoid:** Pure black (#000) canvas leaves no room below for wells and kills tonal layering in dark mode; start around L 0.15–0.2.
- **Page:** https://mikasawa.github.io/deepvocab/t/tonal-layering/

## Dark Mode Elevation

Showing depth in dark mode by making higher surfaces lighter and catching their top edge with a faint rim of light — never pure black voids with pure white text.

- **Code:** Build dark mode elevation from deep ink, not #000: off-white copy (~L 0.92), surfaces that step lighter as they rise, and a 1 px top-edge specular rim on raised layers instead of invisible drop shadows.
- **Prompt:** Calm dark interface with dark mode elevation: deep ink canvas, raised panels that step slightly lighter, a faint specular rim along each top edge, and soft off-white text.
- **Right:** Ink base (L ≈ 0.16), each raised layer about +0.03 L, a 1 px top rim at ~8 % white, off-white copy around L 0.92.
- **Avoid:** Do not just invert the light theme or reuse its shadows; and keep the rim subtle — a bright white outline on every card reads as a cheap stroke, not light.
- **Page:** https://mikasawa.github.io/deepvocab/t/dark-mode-halation/

## Tabular Numerals

Numbers where every digit is the exact same width, so price columns line up and timers never wobble.

- **Code:** Render every live or comparative number with tabular numerals (font-variant-numeric: tabular-nums), right-aligned in fixed-decimal columns so digits and decimal points stay locked as values tick.
- **Prompt:** Display tabular numerals in financial tables, KPI counters, and timers so every digit stacks neatly in crisp vertical columns.
- **Right:** `tabular-nums` on every timer, metric and table, with numeric columns right-aligned so decimals line up cleanly.
- **Avoid:** In running prose tabular figures look gappy around “1”; keep proportional figures for body text.
- **Page:** https://mikasawa.github.io/deepvocab/t/tabular-numerals/

## Fitts’s Law

Bigger, closer buttons are faster and easier to hit; tiny, far-away ones make you miss.

- **Code:** Size and place every control by Fitts’s law: ≥ 44 px hit targets with padded invisible hitboxes, primary actions on the pointer’s path or pinned to screen edges, and destructive actions spaced well away from frequent ones.
- **Right:** The same crisp 16 px icon inside a generous 40–44 px hit area, with main actions right where your hand already is.
- **Avoid:** Making destructive actions big and close accelerates mistakes; Fitts’s law also tells you to put “Delete” farther away.
- **Page:** https://mikasawa.github.io/deepvocab/t/fitts-law/

## Optical Alignment

Positioning shapes so they look centered to the eye, even if the numbers say otherwise.

- **Code:** Use optical alignment instead of raw bbox centering: nudge directional triangles right by ~w/6 and balance icon-text baselines.
- **Prompt:** Use crisp optical alignment on directional icons and buttons so shapes sit balanced by visual weight, not raw bounding boxes.
- **Right:** Triangle shifted right by about a sixth of its width, icon-text gaps tuned per glyph, compensations baked into the icon component.
- **Avoid:** Don’t hand-nudge each instance with margins; the fix belongs in the glyph or component, or it rots on the next refactor.
- **Page:** https://mikasawa.github.io/deepvocab/t/optical-alignment/

## Visual Hierarchy

Making it obvious what to look at first, second and last on a screen.

- **Code:** Enforce visual hierarchy: one dominant focal point per view, 2–3 secondary anchors, and muted metadata that passes a blur test.
- **Prompt:** Build clear visual hierarchy with one unmistakable focal action, crisp bold headline, and quiet secondary metadata.
- **Right:** One high-contrast CTA, a strong title, metadata at 60% contrast; a blurred screenshot still shows the order.
- **Avoid:** Fixing hierarchy by adding color is the trap; most bad hierarchy is fixed by removing emphasis, not adding it.
- **Page:** https://mikasawa.github.io/deepvocab/t/visual-hierarchy/

## Typographic Measure

How long a line of text is — around 10–12 words per line reads best.

- **Code:** Set body copy to a typographic measure of 60–75 characters (max-width: 66ch) with 1.5–1.6 line height on a 4 px baseline rhythm, narrowing to ~45ch on mobile instead of edge-to-edge lines.
- **Prompt:** Set comfortable typographic measure with medium-width editorial text columns that never stretch edge-to-edge across wide screens.
- **Right:** Prose capped at 65ch with line-height 1.5–1.6; wide content (tables, images) breaks out of the column.
- **Avoid:** Measure rules are for continuous reading; applying 65ch to table cells, labels or code blocks wastes space.
- **Page:** https://mikasawa.github.io/deepvocab/t/typographic-measure/

## APCA Perceptual Contrast

A way to check text contrast that matches how readable it really looks to people.

- **Code:** Validate text with APCA perceptual contrast (Lc ≥75 body, ≥60 UI labels, ≥45 headlines), scoring light and dark polarity separately.
- **Prompt:** Ensure effortless legibility with APCA perceptual contrast so body copy, labels, and headlines read crisply in both light and dark modes.
- **Right:** Each text role has a target Lc tied to its size and weight; dark-theme tokens are tuned separately because polarity changes the score.
- **Avoid:** APCA is not yet a legal standard; for compliance work you must still meet WCAG 2.x AA and use APCA as the stricter perceptual check on top.
- **Page:** https://mikasawa.github.io/deepvocab/t/apca-perceptual-contrast/

## OKLCH Color Space

A way of writing colors where the same lightness number actually looks equally bright.

- **Code:** Author ramps in OKLCH color space: step lightness L evenly, match L across semantic hues at equal steps, and interpolate gradients in oklch.
- **Prompt:** Harmonize palettes in perceptual OKLCH color space so equal-importance badges and accents share uniform visual brightness across hues.
- **Right:** Tokens defined as oklch(L C H) with matched L per step; gradients use `in oklch`; chroma is clamped per hue to stay in gamut.
- **Avoid:** High-chroma OKLCH values silently clip outside sRGB on older displays; always check gamut and supply a fallback.
- **Page:** https://mikasawa.github.io/deepvocab/t/oklch-color-space/
