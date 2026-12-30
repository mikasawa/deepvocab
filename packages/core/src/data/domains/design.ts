/**
 * UI & Type — live interface, typography, color and ways-of-thinking labs.
 * Canonical English base data; translations live in `src/i18n/locales/*`.
 */
import type { DomainDefinition } from '../../types/vocab';

export const DESIGN_DOMAIN: DomainDefinition = {
  id: 'design',
  name: 'UI, Typography & Visual Design',
  shortName: 'Design',
  tagline: 'The words that separate “make it pop” from interfaces that read in one glance.',
  accentToken: '--accent-design',
  categories: [
    {
      id: 'layout-geometry',
      domainId: 'design',
      name: 'Layout & Geometry',
      description:
        'Where things sit, how they align to the eye rather than the ruler, and the space between them.',
      order: 1,
    },
    {
      id: 'hierarchy-contrast',
      domainId: 'design',
      name: 'Hierarchy & Contrast',
      description:
        'What the eye sees first, second and never — engineered with value, weight and grouping.',
      order: 2,
    },
    {
      id: 'typography-rhythm',
      domainId: 'design',
      name: 'Typography & Rhythm',
      description:
        'Line length, scale, spacing and the small type features that make text effortless to read.',
      order: 3,
    },
    {
      id: 'surfaces-color',
      domainId: 'design',
      name: 'Surfaces & Color',
      description:
        'Elevation, tonal layers, edges and a color system where every hue carries meaning.',
      order: 4,
    },
    {
      id: 'interaction-systems',
      domainId: 'design',
      name: 'Interaction Systems',
      description:
        'The laws and states that make an interface predictable to point at, choose from and recover in.',
      order: 5,
    },
    {
      id: 'structure-findability',
      domainId: 'design',
      name: 'Structure & Findability',
      description:
        'How things are grouped, named and laid side by side, so people can find one and compare many.',
      order: 6,
    },
    {
      id: 'mistake-proofing',
      domainId: 'design',
      name: 'Mistake-Proofing',
      description:
        'Controls, alarms and states arranged so the wrong move is hard to make and easy to notice.',
      order: 7,
    },
  ],
  terms: [
    {
      id: 'concentric-border-radius',
      term: 'Concentric Border Radius',
      aliases: ['Concentric Corners', 'Nested Radius', 'Inner Radius = Outer − Padding'],
      domainId: 'design',
      categoryId: 'layout-geometry',
      level: 'intermediate',
      summary:
        'Nested rounded corners share one center: inner radius = outer radius − padding, so the gap around every curve stays even.',
      explanation:
        'When a rounded card holds a rounded button or image, giving both the same radius makes the corner gap swell at the diagonal and pinch along the straight edges — the inner shape looks bloated and pasted on. Concentric corners subtract the padding: a 24 px card with 8 px padding holds a 16 px child. Both arcs then share one center, the gap stays perfectly even all the way round, and nested surfaces read as one machined object, the way premium hardware and native widgets do.',
      naiveVsCraft: {
        naive:
          'Card, inner panel and chip all share the same 16 px radius, so the gap bulges at every corner.',
        craft:
          'Outer 24 px, padding 8 px → inner 16 px → chip 8 px; the arcs share one center and the gap stays even.',
      },
      insteadOf: [
        'corners look off',
        'nested cards look clumsy',
        'rounded corners feel bloated',
        'inner corners look wrong',
      ],
      promptFragment:
        'Use concentric border radius on every nested surface: derive inner radius = outer radius − padding (clamped at 0) from shared radius and spacing tokens so corner gaps stay even at every nesting level.',
      imagePrompt:
        'Nested rounded panels with concentric border radius, every inner corner sharing its outer corner’s center so the gap stays perfectly even around each curve.',
      triggerHighlight: 'concentric border radius',
      pitfall:
        'When the padding exceeds the outer radius the inner corner must go square (0), not negative; and do not force concentricity on loose, widely spaced children whose arcs no longer read as nested.',
      relatedIds: ['optical-alignment', 'tonal-layering', 'dark-mode-halation', 'visual-hierarchy'],
      specimenId: 'concentric-radius',
      tags: ['geometry', 'radius', 'surfaces'],
    },
    {
      id: 'tonal-layering',
      term: 'Tonal Layering',
      aliases: ['Tonal Surfaces', 'Surface Tints'],
      domainId: 'design',
      categoryId: 'surfaces-color',
      level: 'intermediate',
      summary:
        'Showing depth by stepping background shades lighter or darker instead of drawing borders and heavy shadows.',
      explanation:
        'Compare a clean modern app with an old boxed-in admin panel: instead of white cards with grey borders sitting on a white page, the page background is a soft off-white, cards are crisp white, and sunken input fields are a shade darker. In dark mode it flips — higher layers get slightly lighter. Six to eight neat neutral steps give you calm, obvious depth in both light and dark themes.',
      naiveVsCraft: {
        naive: 'Pure white cards on a pure white page, held apart only by grey borders.',
        craft:
          'Soft off-white page (L 0.97), crisp white cards (L 1.0), slightly recessed inputs (L 0.95) — clear depth without a single line.',
      },
      insteadOf: ['dark mode looks muddy', 'too many borders'],
      promptFragment:
        'Build depth with tonal layering: a 3–4 step neutral OKLCH surface ramp (base → card → inset → popover, ΔL ≈ 0.02–0.04 per step) plus 1 px low-alpha hairlines instead of heavy borders, drop shadows and card-in-card boxes.',
      imagePrompt:
        'Build depth through calm tonal layering using subtle neutral shade steps between page canvas, raised cards, and recessed input wells.',
      triggerHighlight: 'tonal layering',
      pitfall:
        'Pure black (#000) canvas leaves no room below for wells and kills tonal layering in dark mode; start around L 0.15–0.2.',
      relatedIds: [
        'dark-mode-halation',
        'concentric-border-radius',
        'oklch-color-space',
        'visual-hierarchy',
      ],
      specimenId: 'tonal-layering',
      tags: ['color', 'surfaces', 'dark-mode'],
    },
    {
      id: 'dark-mode-halation',
      term: 'Dark Mode Elevation',
      aliases: [
        'Dark Mode Halation',
        'Specular Rim',
        'Top-Edge Rim',
        'Halation',
        'Text Bloom',
        'Irradiation Illusion',
      ],
      domainId: 'design',
      categoryId: 'surfaces-color',
      level: 'deep',
      summary:
        'Showing depth in dark mode by making higher surfaces lighter and catching their top edge with a faint rim of light — never pure black voids with pure white text.',
      explanation:
        'Drop shadows vanish on a dark background, so dark interfaces need their own elevation language. Start from deep ink instead of #000, step each raised layer — card, popover, dialog — a little lighter, and add a 1 px top-edge specular rim so edges catch light like real glass. Keep body copy off-white: pure #FFF on #000 blooms and smears for the many readers with astigmatism (halation), which is where the old name comes from.',
      naiveVsCraft: {
        naive:
          'Pure #000 background, #FFF text and the same drop shadows as light mode — layers merge into one black void and the text glows.',
        craft:
          'Ink base (L ≈ 0.16), each raised layer about +0.03 L, a 1 px top rim at ~8 % white, off-white copy around L 0.92.',
      },
      insteadOf: [
        'dark mode looks flat',
        'cards disappear in dark mode',
        'dark mode text glows',
        'shadows do not show in dark mode',
      ],
      promptFragment:
        'Build dark mode elevation from deep ink, not #000: off-white copy (~L 0.92), surfaces that step lighter as they rise, and a 1 px top-edge specular rim on raised layers instead of invisible drop shadows.',
      imagePrompt:
        'Calm dark interface with dark mode elevation: deep ink canvas, raised panels that step slightly lighter, a faint specular rim along each top edge, and soft off-white text.',
      triggerHighlight: 'dark mode elevation',
      pitfall:
        'Do not just invert the light theme or reuse its shadows; and keep the rim subtle — a bright white outline on every card reads as a cheap stroke, not light.',
      relatedIds: [
        'tonal-layering',
        'apca-perceptual-contrast',
        'oklch-color-space',
        'concentric-border-radius',
      ],
      specimenId: 'dark-elevation',
      tags: ['dark-mode', 'accessibility', 'typography'],
    },
    {
      id: 'tabular-numerals',
      term: 'Tabular Numerals',
      aliases: ['Tabular Figures', 'tnum', 'Monospaced Digits'],
      domainId: 'design',
      categoryId: 'typography-rhythm',
      level: 'intermediate',
      summary:
        'Numbers where every digit is the exact same width, so price columns line up and timers never wobble.',
      explanation:
        'Watch a live countdown timer or stock ticker that jitters left and right every single second — that happens because “1” is narrower than “8” in most fonts. Flip on one CSS line (`font-variant-numeric: tabular-nums`) and every digit gets an equal-width box: timers stay rock-solid and price columns line up digit-for-digit.',
      naiveVsCraft: {
        naive:
          'A countdown timer that wobbles sideways every second, and a price column whose digits zigzag.',
        craft:
          '`tabular-nums` on every timer, metric and table, with numeric columns right-aligned so decimals line up cleanly.',
      },
      insteadOf: ['the counter jitters', 'numbers in the table look messy'],
      promptFragment:
        'Render every live or comparative number with tabular numerals (font-variant-numeric: tabular-nums), right-aligned in fixed-decimal columns so digits and decimal points stay locked as values tick.',
      imagePrompt:
        'Display tabular numerals in financial tables, KPI counters, and timers so every digit stacks neatly in crisp vertical columns.',
      triggerHighlight: 'tabular numerals',
      pitfall:
        'In running prose tabular figures look gappy around “1”; keep proportional figures for body text.',
      relatedIds: ['typographic-measure', 'optical-alignment', 'visual-hierarchy'],
      specimenId: 'tabular-numerals',
      tags: ['typography', 'numbers', 'opentype'],
    },
    {
      id: 'fitts-law',
      term: 'Fitts’s Law',
      aliases: ['Fitts Law', 'Target Size', 'Hit Area'],
      domainId: 'design',
      categoryId: 'interaction-systems',
      level: 'core',
      summary:
        'Bigger, closer buttons are faster and easier to hit; tiny, far-away ones make you miss.',
      explanation:
        'Try tapping a tiny 16 px “×” in the far corner of a mobile popup while walking — you miss it twice and accidentally close the wrong thing. That’s Fitts’s law in action: hitting a target gets harder the smaller and farther it is. Make touch targets at least 44×44 pt (you can keep the icon small and expand its invisible tap box), put common actions right near the thumb or cursor, and use screen edges where the mouse naturally stops.',
      naiveVsCraft: {
        naive:
          'A 16 px close icon with a strict 16 px click box tucked in the far corner of a modal.',
        craft:
          'The same crisp 16 px icon inside a generous 40–44 px hit area, with main actions right where your hand already is.',
      },
      insteadOf: ['hard to tap', 'I keep missing the button', 'feels fiddly'],
      promptFragment:
        'Size and place every control by Fitts’s law: ≥ 44 px hit targets with padded invisible hitboxes, primary actions on the pointer’s path or pinned to screen edges, and destructive actions spaced well away from frequent ones.',
      triggerHighlight: 'Fitts’s law',
      pitfall:
        'Making destructive actions big and close accelerates mistakes; Fitts’s law also tells you to put “Delete” farther away.',
      relatedIds: ['visual-hierarchy', 'optical-alignment', 'spring-damper', 'hysteresis'],
      specimenId: 'fitts-target',
      tags: ['interaction', 'targets', 'accessibility'],
    },
    {
      id: 'optical-alignment',
      term: 'Optical Alignment',
      aliases: ['Optical Centering', 'Optical vs Geometric Alignment', 'Visual Centering'],
      domainId: 'design',
      categoryId: 'layout-geometry',
      level: 'core',
      summary:
        'Positioning shapes so they look centered to the eye, even if the numbers say otherwise.',
      explanation:
        'Put a play ▶ triangle exactly in the middle of a circle button and it looks shifted left, because most of its “weight” sits on the flat side. Optical alignment nudges it to the right until it looks centered. The same goes for round icons next to square ones, which look smaller at the same size. Fix it once by eye (usually 1–3 px) and bake the offset into the component.',
      naiveVsCraft: {
        naive:
          'Icon centered with flexbox by its SVG viewBox; the play glyph drifts left, the chevron hugs the label.',
        craft:
          'Triangle shifted right by about a sixth of its width, icon-text gaps tuned per glyph, compensations baked into the icon component.',
      },
      insteadOf: [
        'buttons look off-center',
        'the play icon is not in the middle',
        'icons look misaligned with text',
      ],
      promptFragment:
        'Use optical alignment instead of raw bbox centering: nudge directional triangles right by ~w/6 and balance icon-text baselines.',
      imagePrompt:
        'Use crisp optical alignment on directional icons and buttons so shapes sit balanced by visual weight, not raw bounding boxes.',
      triggerHighlight: 'optical alignment',
      pitfall:
        'Don’t hand-nudge each instance with margins; the fix belongs in the glyph or component, or it rots on the next refactor.',
      relatedIds: ['concentric-border-radius', 'visual-hierarchy', 'tabular-numerals'],
      specimenId: 'optical-alignment',
      tags: ['alignment', 'icons', 'perception'],
    },
    {
      id: 'visual-hierarchy',
      term: 'Visual Hierarchy',
      aliases: ['Information Hierarchy', 'Value Hierarchy'],
      domainId: 'design',
      categoryId: 'hierarchy-contrast',
      level: 'core',
      summary: 'Making it obvious what to look at first, second and last on a screen.',
      explanation:
        'Glance at a good poster: your eye lands on the headline, then the image, then the small print. Visual hierarchy is that planned order of attention, built from contrast, size, weight, position and space. Each screen needs exactly one dominant element — if everything is bold, nothing stands out. Often it’s easier to quiet the small stuff than to make the main thing bigger.',
      naiveVsCraft: {
        naive:
          'Title, price, CTA and badges all bold and saturated; the eye bounces with nowhere to land.',
        craft:
          'One high-contrast CTA, a strong title, metadata at 60% contrast; a blurred screenshot still shows the order.',
      },
      insteadOf: [
        'make it pop',
        'I don’t know where to look',
        'everything looks equally important',
        'the screen feels noisy',
      ],
      promptFragment:
        'Enforce visual hierarchy: one dominant focal point per view, 2–3 secondary anchors, and muted metadata that passes a blur test.',
      imagePrompt:
        'Build clear visual hierarchy with one unmistakable focal action, crisp bold headline, and quiet secondary metadata.',
      triggerHighlight: 'visual hierarchy',
      pitfall:
        'Fixing hierarchy by adding color is the trap; most bad hierarchy is fixed by removing emphasis, not adding it.',
      relatedIds: [
        'typographic-measure',
        'tonal-layering',
        'apca-perceptual-contrast',
        'fitts-law',
      ],
      specimenId: 'squint-hierarchy',
      tags: ['hierarchy', 'contrast', 'attention'],
    },
    {
      id: 'typographic-measure',
      term: 'Typographic Measure',
      aliases: ['Measure', 'Line Length', 'CPL'],
      domainId: 'design',
      categoryId: 'typography-rhythm',
      level: 'core',
      summary: 'How long a line of text is — around 10–12 words per line reads best.',
      explanation:
        'Reading a newspaper column is easy; reading text that stretches across a wide monitor is exhausting, because your eye loses its place jumping back to the next line. Very short lines feel choppy instead. Measure is line length: 45–75 characters (about 66 is the classic sweet spot). On the web, cap text with max-width: 65ch instead of letting it fill the window.',
      naiveVsCraft: {
        naive: 'Article text spans the full 1440 px viewport — 180 characters per line.',
        craft:
          'Prose capped at 65ch with line-height 1.5–1.6; wide content (tables, images) breaks out of the column.',
      },
      insteadOf: ['wall of text', 'the text is tiring to read', 'I keep losing my line'],
      promptFragment:
        'Set body copy to a typographic measure of 60–75 characters (max-width: 66ch) with 1.5–1.6 line height on a 4 px baseline rhythm, narrowing to ~45ch on mobile instead of edge-to-edge lines.',
      imagePrompt:
        'Set comfortable typographic measure with medium-width editorial text columns that never stretch edge-to-edge across wide screens.',
      triggerHighlight: 'typographic measure',
      pitfall:
        'Measure rules are for continuous reading; applying 65ch to table cells, labels or code blocks wastes space.',
      relatedIds: ['tabular-numerals', 'visual-hierarchy', 'apca-perceptual-contrast'],
      specimenId: 'type-measure-rhythm',
      tags: ['typography', 'reading', 'layout'],
    },
    {
      id: 'apca-perceptual-contrast',
      term: 'APCA Perceptual Contrast',
      aliases: ['APCA', 'Lc Contrast', 'Advanced Perceptual Contrast Algorithm', 'WCAG 3 Contrast'],
      domainId: 'design',
      categoryId: 'hierarchy-contrast',
      level: 'deep',
      summary: 'A way to check text contrast that matches how readable it really looks to people.',
      explanation:
        'Older contrast checks (WCAG 2) can approve gray text on a black background that is genuinely hard to read, and fail white text on orange that reads fine. APCA judges contrast the way the eye does: it treats light-on-dark differently from dark-on-light and accounts for font size and weight. It outputs an Lc score — roughly Lc 90 for long body text, Lc 75 minimum for body, Lc 60 for large UI text, Lc 30 for placeholders.',
      naiveVsCraft: {
        naive:
          'Every pair is checked against “4.5:1”; a thin 13 px grey on dark passes on paper and is unreadable on screen.',
        craft:
          'Each text role has a target Lc tied to its size and weight; dark-theme tokens are tuned separately because polarity changes the score.',
      },
      insteadOf: [
        'passes contrast but still hard to read',
        'dark mode text looks muddy',
        'grey text disappears',
      ],
      promptFragment:
        'Validate text with APCA perceptual contrast (Lc ≥75 body, ≥60 UI labels, ≥45 headlines), scoring light and dark polarity separately.',
      imagePrompt:
        'Ensure effortless legibility with APCA perceptual contrast so body copy, labels, and headlines read crisply in both light and dark modes.',
      triggerHighlight: 'APCA perceptual contrast',
      pitfall:
        'APCA is not yet a legal standard; for compliance work you must still meet WCAG 2.x AA and use APCA as the stricter perceptual check on top.',
      relatedIds: [
        'dark-mode-halation',
        'oklch-color-space',
        'visual-hierarchy',
        'typographic-measure',
      ],
      specimenId: 'apca-contrast',
      tags: ['accessibility', 'contrast', 'color', 'wcag'],
    },
    {
      id: 'oklch-color-space',
      term: 'OKLCH Color Space',
      aliases: ['OKLCH', 'Oklab', 'Perceptually Uniform Color', 'LCh'],
      domainId: 'design',
      categoryId: 'surfaces-color',
      level: 'deep',
      summary:
        'A way of writing colors where the same lightness number actually looks equally bright.',
      explanation:
        'Set yellow and blue to “50% lightness” in HSL and the yellow glows while the blue looks almost dark — so palettes built by turning the hue look uneven. OKLCH fixes that: L is lightness as you perceive it, C is how colorful, H is the hue. You can build even color ramps by stepping L, keep semantic colors equally strong, and get gradients without a muddy gray middle. It also reaches wide-gamut colors that hex cannot.',
      naiveVsCraft: {
        naive:
          'Status colors share hsl(…, 70%, 50%); yellow glares, blue sinks, gradients between them go grey in the middle.',
        craft:
          'Tokens defined as oklch(L C H) with matched L per step; gradients use `in oklch`; chroma is clamped per hue to stay in gamut.',
      },
      insteadOf: [
        'palette looks uneven',
        'gradient goes muddy in the middle',
        'yellow is too loud',
      ],
      promptFragment:
        'Author ramps in OKLCH color space: step lightness L evenly, match L across semantic hues at equal steps, and interpolate gradients in oklch.',
      imagePrompt:
        'Harmonize palettes in perceptual OKLCH color space so equal-importance badges and accents share uniform visual brightness across hues.',
      triggerHighlight: 'OKLCH color space',
      pitfall:
        'High-chroma OKLCH values silently clip outside sRGB on older displays; always check gamut and supply a fallback.',
      relatedIds: ['apca-perceptual-contrast', 'tonal-layering', 'dark-mode-halation'],
      specimenId: 'oklch-color',
      tags: ['color', 'tokens', 'css'],
    },
    {
      id: 'mece',
      term: 'MECE',
      aliases: ['Mutually Exclusive, Collectively Exhaustive', 'No Gaps, No Overlaps'],
      domainId: 'design',
      categoryId: 'structure-findability',
      level: 'core',
      summary:
        'Split a whole so that every item lands in exactly one group: nothing counted twice, nothing left out.',
      explanation:
        'MECE is short for mutually exclusive, collectively exhaustive, and people say it “meece”. Think of ticket prices by age. If “Child” ends at 17 and “Adult” starts at 11, some visitors have two prices; if “Senior” starts at 67 and “Adult” stops at 59, some have none. To get there, list every real item, pick one question to split by, and give each item its single home. Mixing questions is what usually breaks it: “Students, Parents, Retired” asks three things at once, so a retired parent sits in two groups and a childless worker in none, and no amount of moving the edges helps. The check is a table of items against groups with exactly one tick in every row.',
      naiveVsCraft: {
        naive:
          'Settings split into Account, Privacy, Mobile and Advanced: notifications fit three of them, and whatever fits none ends up in “Other”.',
        craft:
          'One question per level, such as “what are you trying to change?”, with a list showing each setting in exactly one place.',
      },
      insteadOf: [
        'I never know which menu it is under',
        'the categories feel random',
        'half of it ended up in Other',
        'the same setting could be in three places',
      ],
      promptFragment:
        'Make the grouping MECE: use one splitting question per level, list every item with its single home, show me each overlap and gap you found and how you resolved it, and do not hide leftovers in “Other”.',
      triggerHighlight: 'MECE',
      pitfall:
        'One home per item does not mean one way to reach it: a cross-link from a second place is fine. And tags, search filters and moods are allowed to overlap, so do not force them into boxes.',
      relatedIds: ['information-scent', 'make-illegal-states-unrepresentable', 'small-multiples'],
      specimenId: 'mece-floor',
      tags: ['structure', 'navigation', 'grouping', 'information-architecture'],
    },
    {
      id: 'information-scent',
      term: 'Information Scent',
      aliases: ['Scent of Information', 'Link Scent'],
      domainId: 'design',
      categoryId: 'structure-findability',
      level: 'intermediate',
      summary:
        'The clues in a link that let someone judge, before clicking, whether what they want is behind it.',
      explanation:
        'People hunt for information the way animals hunt for food: they follow the strongest smell and leave when it fades. A link called “Solutions” smells of nothing, so visitors guess, come back and guess again. “Refunds and returns” gives itself away. To strengthen the scent, write down the main things people come for in their own words, read only the visible labels, and rewrite every label that does not point at its page. Then make the page repeat the promise at the top. The check is a first-click test: someone who has the goal and sees nothing but the labels picks the right one.',
      naiveVsCraft: {
        naive:
          'A tidy menu of Discover, Solutions, Resources and About that says nothing about refunds.',
        craft:
          'Labels made of the words on the page behind them: “Refunds and returns”, “Size and care guides”.',
      },
      insteadOf: [
        'I had to click everything to find it',
        'the menu looks clean but nobody finds anything',
        'people bounce straight back',
      ],
      promptFragment:
        'Strengthen the information scent: for each top user goal make the right link recognisable from its label alone, replace generic labels such as “Solutions” or “Resources” with words from the page behind them, and give me a table of goal to first click.',
      triggerHighlight: 'information scent',
      pitfall:
        'Scent is a promise. A label that smells right and opens the wrong page costs more trust than a vague one, and stuffing every keyword into a label makes all of them smell the same.',
      relatedIds: ['mece', 'visual-hierarchy', 'natural-mapping'],
      specimenId: 'information-scent',
      tags: ['navigation', 'labels', 'copy', 'usability'],
    },
    {
      id: 'small-multiples',
      term: 'Small Multiples',
      aliases: ['Trellis Chart', 'Panel Chart', 'Faceted Chart'],
      domainId: 'design',
      categoryId: 'structure-findability',
      level: 'intermediate',
      summary:
        'The same small chart repeated once per group on the same scales, so the eye compares shapes instead of untangling lines.',
      explanation:
        'Past five or six lines, one chart turns into spaghetti: the colours run out and the reader keeps going back to the legend. Small multiples give each line its own little chart, all drawn the same way and on the same scale, laid out in a grid. Now a collapse or a spike is a shape you spot at a glance. Four things make it work: lock the axes, order the panels by something that matters, write the name on the panel instead of in a legend, and keep the other lines faint behind as a reference. The check is that the same value sits at the same height in every panel.',
      naiveVsCraft: {
        naive: 'Sixteen coloured lines in one chart and a sixteen-row legend beside it.',
        craft:
          'Sixteen small charts on one shared scale, sorted from the biggest gain to the biggest loss, each with its name on it.',
      },
      insteadOf: [
        'it is a spaghetti chart',
        'I keep going back to the legend',
        'I cannot follow my own line',
        'too many colours in the chart',
      ],
      promptFragment:
        'Redraw this as small multiples: one panel per series with identical shared axes, ordered by change instead of alphabetically, labelled directly with no legend, and all other series faint in the background of each panel.',
      imagePrompt:
        'An editorial data page of small multiples: a calm grid of identical little line charts on the same scale, one bold line in each, with the other lines faint behind it.',
      triggerHighlight: 'small multiples',
      pitfall:
        'If each panel gets its own scale, a flat line and a crash look alike, which is worse than the tangle. For reading exact differences between two lines, put just those two in one chart.',
      relatedIds: ['mece', 'visual-hierarchy', 'tabular-numerals'],
      specimenId: 'small-multiples',
      tags: ['charts', 'data', 'comparison'],
    },
    {
      id: 'poka-yoke',
      term: 'Poka-Yoke',
      aliases: ['Mistake-Proofing', 'Error-Proofing', 'Baka-Yoke'],
      domainId: 'design',
      categoryId: 'mistake-proofing',
      level: 'core',
      summary:
        'Shape the thing so the mistake cannot be made, instead of asking people to be careful.',
      explanation:
        'Poka-yoke is Japanese for “avoiding slips” and comes from Toyota’s factories. The cut corner of a SIM card is one: without it the card would slide in four ways and three would be wrong, and you would learn that only when the phone finds no network. With it, the wrong way round simply does not go in. In an interface it means walking through the flow, listing every slip, and removing each one through the control itself: a date range whose end cannot come before its start, a quantity that stops at what is in stock. Catch what is left the moment it happens. The check is to try to commit every mistake on the list.',
      naiveVsCraft: {
        naive:
          'Two free date fields, a red warning after Submit, and a note asking people to check their dates.',
        craft:
          'One range picker where the end date cannot land before the start, so there is no error left to explain.',
      },
      insteadOf: [
        'users keep entering it wrong',
        'we added a warning and they still do it',
        'people pick an end date before the start date',
        'it is too easy to break',
      ],
      promptFragment:
        'Poka-yoke this flow: list every likely mistake, make each one impossible through the control itself, and keep error messages only for what cannot be prevented.',
      triggerHighlight: 'Poka-yoke',
      pitfall:
        'A constraint that is slightly wrong locks out real people: names with one letter, addresses without a street. Block only what can never be valid, and leave an undo for the rest.',
      relatedIds: ['make-illegal-states-unrepresentable', 'natural-mapping', 'fitts-law'],
      specimenId: 'poka-yoke-sim',
      tags: ['forms', 'errors', 'constraints'],
    },
    {
      id: 'natural-mapping',
      term: 'Natural Mapping',
      aliases: ['Spatial Mapping', 'Control Mapping'],
      domainId: 'design',
      categoryId: 'mistake-proofing',
      level: 'intermediate',
      summary:
        'Lay controls out like the things they control, so nobody needs a label to know which does what.',
      explanation:
        'Everyone has turned on the wrong stove burner. The burners sit in a square and the knobs in a row, so you have to read or remember. Put four dimmers in the same places as the four lamps and the question disappears. The same goes for direction: up should mean more, and the panel on the left should be driven by the control on the left. Compare the arrangement of the controls with the arrangement of what they change, then move the controls to match, or put them right on the thing. The check is harsh and quick: hide the labels and see whether a newcomer gets it right the first time.',
      naiveVsCraft: {
        naive:
          'Four identical switches in a neat row, each needing a label to say which lamp it is.',
        craft:
          'Four switches placed like the lamps in the room; cover the labels and people still hit the right one.',
      },
      insteadOf: [
        'I always turn on the wrong one',
        'I have to read the labels every time',
        'which button belongs to which panel',
        'the slider goes the wrong way',
      ],
      promptFragment:
        'Use natural mapping: arrange the controls in the same layout and direction as the things they affect, or place them on those things, so the panel still works with its labels hidden.',
      imagePrompt:
        'A control panel with natural mapping: the knobs sit in the same arrangement as the lamps they control, so it is clear without any labels which knob belongs to which lamp.',
      triggerHighlight: 'natural mapping',
      pitfall:
        'Many settings have no place or direction to copy; forcing a spatial layout on “Language” or “Currency” only confuses. And left to right is not universal, so mirror the layout for right-to-left readers.',
      relatedIds: ['poka-yoke', 'fitts-law', 'information-scent'],
      specimenId: 'natural-mapping',
      tags: ['controls', 'layout', 'usability'],
    },
    {
      id: 'dark-cockpit',
      term: 'Dark Cockpit',
      aliases: ['Quiet Dark Cockpit', 'Lights-Out Panel', 'Management by Exception'],
      domainId: 'design',
      categoryId: 'mistake-proofing',
      level: 'intermediate',
      summary:
        'When everything is normal the panel stays unlit, so any light at all means something needs you.',
      explanation:
        'The panel above an airliner’s pilots has dozens of buttons, and in normal flight nearly all of them are dark. Nothing says “OK”, so the one light that comes on cannot be missed. Most dashboards do the opposite: forty green ticks and one amber one. Decide what normal means for every reading, remove colour, badges and ticks from anything inside it, light only what is outside it, graded by urgency, and give each light an action. One thing has to be added on a screen: a dead monitor is dark too, so show quietly when the last check ran. The check is to feed in all-normal data and count the coloured elements. The answer should be zero.',
      naiveVsCraft: {
        naive: 'Every service shows a green tick, so one amber warning hides among forty of them.',
        craft:
          'Services in range are plain grey text; the one out of range is the only colour on the page, with a button to fix it.',
      },
      insteadOf: [
        'the dashboard is a Christmas tree',
        'everything is green but I still have to check it all',
        'I missed the one red thing',
        'too many badges',
      ],
      promptFragment:
        'Design this dashboard as a dark cockpit: readings in range stay neutral and silent, only deviations light up, graded by urgency and each with an action, and a quiet last-checked time proves the monitoring is alive. This is about alerts, not dark mode.',
      imagePrompt:
        'A control panel designed as a dark cockpit: rows of identical unlit keys, and a single amber light on the one that needs attention.',
      triggerHighlight: 'dark cockpit',
      pitfall:
        'Silence only works if people trust it. Without a last-checked time nobody can tell “all fine” from “the monitor died”, and a limit set too tight brings the Christmas tree back.',
      relatedIds: ['visual-hierarchy', 'natural-mapping', 'hysteresis', 'state-architecture'],
      specimenId: 'dark-cockpit',
      tags: ['dashboards', 'alerts', 'status', 'attention'],
    },
    {
      id: 'make-illegal-states-unrepresentable',
      term: 'Make Illegal States Unrepresentable',
      aliases: ['Discriminated Union', 'Impossible States', 'One State, Not Four Flags'],
      domainId: 'design',
      categoryId: 'mistake-proofing',
      level: 'deep',
      summary:
        'Describe the possible situations so precisely that a contradictory one cannot even be written down.',
      explanation:
        'A screen that shows a spinner on top of an error is not one bug, it is a design that allows it. It keeps four separate yes-or-no switches: loading, error, empty, loaded. Four switches make sixteen combinations and only four of them mean anything, so sooner or later the screen lands on one of the other twelve. Replace the switches with one dial that can point at one named state at a time, each carrying only its own data, and draw one view per state. There is nothing left to fix, because the broken screen can no longer be described. The check is that the number of possible states equals the number of designed views.',
      naiveVsCraft: {
        naive:
          'isLoading, hasError, isEmpty and data are set one by one, and one forgotten reset leaves a spinner over the error.',
        craft:
          'One status that is “loading”, “failed”, “empty” or “ready”; the message exists only in “failed”, the list only in “ready”.',
      },
      insteadOf: [
        'it shows a spinner and an error at once',
        'it says no results while it is still loading',
        'the screen gets into weird states',
        'we keep fixing the same glitch',
      ],
      promptFragment:
        'Make illegal states unrepresentable: replace the separate loading, error, empty and data flags with one discriminated union, let each state carry only its own data, and render exactly one designed view per state.',
      triggerHighlight: 'Make illegal states unrepresentable',
      pitfall:
        'Do not prune real situations by mistake. “Showing old data while refreshing” is a true state, so give it a name instead of bringing the flag back. Data from outside still has to be checked on the way in.',
      relatedIds: ['poka-yoke', 'mece', 'interruptible-transitions', 'state-architecture'],
      specimenId: 'illegal-states',
      tags: ['states', 'loading', 'errors', 'types'],
    },
    {
      id: 'state-architecture',
      term: 'State Architecture',
      aliases: ['State-First Design', 'One Screen per Moment', 'Modes of Attention'],
      domainId: 'design',
      categoryId: 'mistake-proofing',
      level: 'intermediate',
      summary:
        'Decide which moments a product has before you draw it, and give each one a screen of its own.',
      explanation:
        'A robot mows a football pitch at night. For hours it needs nobody, then a hedgehog sits in its way and it needs an answer. Most apps show both moments on the same dashboard and change one small word, so the mower stands there until morning. Before any layout, list the moments: calm when nothing needs you, working, a decision needed, and a closer look at what happened. For each one write down what matters most and how much else may be on the screen. Calm can be almost empty. A decision is one picture, one question and the answers. The closer look is the only one that may be dense. The check is to blur the four screens and put them side by side: you should still know which is which.',
      naiveVsCraft: {
        naive:
          'One dashboard for every moment. When the mower stops for a hedgehog, the word “Working” changes to “Waiting” in a corner.',
        craft:
          'When the mower stops, the whole screen becomes the hedgehog, one question and two answers. When all is well, it is a quiet picture of the pitch.',
      },
      insteadOf: [
        "it stopped and I didn't notice",
        'it looks the same whether it works or waits for me',
        'I open it and have to work out what is going on',
        'everything is on one screen all the time',
      ],
      promptFragment:
        'Design the state architecture before the layout: calm when nothing needs me, working, a decision needed, and a closer look are four different screens in density and emphasis, and each has one thing that matters most.',
      imagePrompt:
        'Four screens of one app side by side, showing its state architecture: a nearly empty calm screen, a screen with work in progress, a full-screen question with two large answers, and a dense history.',
      triggerHighlight: 'state architecture',
      pitfall:
        'Four screens must still feel like one product. Keep the name, the type and the place of the main action, and change what fills the screen. Do not give every small status its own screen: a new one is worth it only when the person has something different to do.',
      relatedIds: ['visual-hierarchy', 'dark-cockpit', 'make-illegal-states-unrepresentable'],
      specimenId: 'state-architecture',
      tags: ['states', 'dashboards', 'agents', 'attention'],
    },
  ],
};
