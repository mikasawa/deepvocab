# DeepVocab

A dictionary of craft words. Each word has a live before and after, and a line to paste into a prompt. It is a static site with no server and no tracking.

This file holds only what the code, the tests and the linter cannot tell you. How to add a word, a language or a recipe is in [CONTRIBUTING.md](CONTRIBUTING.md).

## Done means

`pnpm run build && pnpm exec vp check --fix && pnpm exec vp test run` passes, and the files the build rewrote in `apps/web/public/` are committed.

If you changed how something looks, open it and look: 1440×900 and 390×844, light and dark, and once with WebGL off. Nothing on the page may move while a scene loads.

## Rules nothing checks for you

- **Everything shown is computed.** A demo runs the real formula or simulation. If the effect cannot be computed, the word does not get in.
- **One word, one change.** On the front page a word switches on its own mechanism and leaves the rest of the picture alone. After a shader change there, run `scripts/measure-home-words.mjs`.
- **Stored pictures go stale silently.** Tests see that they exist, not that they are current. After changing a scene, a lab, a word's name or its complaint, render them again: `scripts/render-home-stills.mjs` for the front page, `scripts/render-share-cards.mjs` for the rest. The top of each script says how.
- **Losses stay in the record.** Every scored A/B pair goes into `AB_RECORD`, also when the craft words lost.
- **Plain words on the page.** Say what changes; do not sell it. Leave out text nobody needs in order to act.

## Keeping this file short

Add a line only if someone got it wrong and no test could have caught it. If a test can catch it, write the test. No file lists, no counts, no descriptions of how the code is built.
