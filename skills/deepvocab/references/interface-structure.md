# Interface: structure, mistakes and states

## MECE

Split a whole so that every item lands in exactly one group: nothing counted twice, nothing left out.

- **Code:** Make the grouping MECE: use one splitting question per level, list every item with its single home, show me each overlap and gap you found and how you resolved it, and do not hide leftovers in “Other”.
- **Right:** One question per level, such as “what are you trying to change?”, with a list showing each setting in exactly one place.
- **Avoid:** One home per item does not mean one way to reach it: a cross-link from a second place is fine. And tags, search filters and moods are allowed to overlap, so do not force them into boxes.
- **Page:** https://mikasawa.github.io/deepvocab/t/mece/

## Information Scent

The clues in a link that let someone judge, before clicking, whether what they want is behind it.

- **Code:** Strengthen the information scent: for each top user goal make the right link recognisable from its label alone, replace generic labels such as “Solutions” or “Resources” with words from the page behind them, and give me a table of goal to first click.
- **Right:** Labels made of the words on the page behind them: “Refunds and returns”, “Size and care guides”.
- **Avoid:** Scent is a promise. A label that smells right and opens the wrong page costs more trust than a vague one, and stuffing every keyword into a label makes all of them smell the same.
- **Page:** https://mikasawa.github.io/deepvocab/t/information-scent/

## Small Multiples

The same small chart repeated once per group on the same scales, so the eye compares shapes instead of untangling lines.

- **Code:** Redraw this as small multiples: one panel per series with identical shared axes, ordered by change instead of alphabetically, labelled directly with no legend, and all other series faint in the background of each panel.
- **Prompt:** An editorial data page of small multiples: a calm grid of identical little line charts on the same scale, one bold line in each, with the other lines faint behind it.
- **Right:** Sixteen small charts on one shared scale, sorted from the biggest gain to the biggest loss, each with its name on it.
- **Avoid:** If each panel gets its own scale, a flat line and a crash look alike, which is worse than the tangle. For reading exact differences between two lines, put just those two in one chart.
- **Page:** https://mikasawa.github.io/deepvocab/t/small-multiples/

## Poka-Yoke

Shape the thing so the mistake cannot be made, instead of asking people to be careful.

- **Code:** Poka-yoke this flow: list every likely mistake, make each one impossible through the control itself, and keep error messages only for what cannot be prevented.
- **Right:** One range picker where the end date cannot land before the start, so there is no error left to explain.
- **Avoid:** A constraint that is slightly wrong locks out real people: names with one letter, addresses without a street. Block only what can never be valid, and leave an undo for the rest.
- **Page:** https://mikasawa.github.io/deepvocab/t/poka-yoke/

## Natural Mapping

Lay controls out like the things they control, so nobody needs a label to know which does what.

- **Code:** Use natural mapping: arrange the controls in the same layout and direction as the things they affect, or place them on those things, so the panel still works with its labels hidden.
- **Prompt:** A control panel with natural mapping: the knobs sit in the same arrangement as the lamps they control, so it is clear without any labels which knob belongs to which lamp.
- **Right:** Four switches placed like the lamps in the room; cover the labels and people still hit the right one.
- **Avoid:** Many settings have no place or direction to copy; forcing a spatial layout on “Language” or “Currency” only confuses. And left to right is not universal, so mirror the layout for right-to-left readers.
- **Page:** https://mikasawa.github.io/deepvocab/t/natural-mapping/

## Dark Cockpit

When everything is normal the panel stays unlit, so any light at all means something needs you.

- **Code:** Design this dashboard as a dark cockpit: readings in range stay neutral and silent, only deviations light up, graded by urgency and each with an action, and a quiet last-checked time proves the monitoring is alive. This is about alerts, not dark mode.
- **Prompt:** A control panel designed as a dark cockpit: rows of identical unlit keys, and a single amber light on the one that needs attention.
- **Right:** Services in range are plain grey text; the one out of range is the only colour on the page, with a button to fix it.
- **Avoid:** Silence only works if people trust it. Without a last-checked time nobody can tell “all fine” from “the monitor died”, and a limit set too tight brings the Christmas tree back.
- **Page:** https://mikasawa.github.io/deepvocab/t/dark-cockpit/

## Make Illegal States Unrepresentable

Describe the possible situations so precisely that a contradictory one cannot even be written down.

- **Code:** Make illegal states unrepresentable: replace the separate loading, error, empty and data flags with one discriminated union, let each state carry only its own data, and render exactly one designed view per state.
- **Right:** One status that is “loading”, “failed”, “empty” or “ready”; the message exists only in “failed”, the list only in “ready”.
- **Avoid:** Do not prune real situations by mistake. “Showing old data while refreshing” is a true state, so give it a name instead of bringing the flag back. Data from outside still has to be checked on the way in.
- **Page:** https://mikasawa.github.io/deepvocab/t/make-illegal-states-unrepresentable/

## State Architecture

Decide which moments a product has before you draw it, and give each one a screen of its own.

- **Code:** Design the state architecture before the layout: calm when nothing needs me, working, a decision needed, and a closer look are four different screens in density and emphasis, and each has one thing that matters most.
- **Prompt:** Four screens of one app side by side, showing its state architecture: a nearly empty calm screen, a screen with work in progress, a full-screen question with two large answers, and a dense history.
- **Right:** When the mower stops, the whole screen becomes the hedgehog, one question and two answers. When all is well, it is a quiet picture of the pitch.
- **Avoid:** Four screens must still feel like one product. Keep the name, the type and the place of the main action, and change what fills the screen. Do not give every small status its own screen: a new one is worth it only when the person has something different to do.
- **Page:** https://mikasawa.github.io/deepvocab/t/state-architecture/
