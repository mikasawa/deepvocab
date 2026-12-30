# Contributing

Fixing a wrong formula, a clumsy translation or a weak example is worth as much as adding a word.

```bash
vp install    # Vite+, https://viteplus.dev
pnpm dev      # the site with hot reload
```

What has to pass before a pull request, and the rules no test can check, are in [AGENTS.md](AGENTS.md).

## Add a word

A word gets in if saying it changes what a model makes, and if its before and after can run live. Open an issue first if you are not sure: the demo is most of the work.

1. Add its id to `TERM_IDS`, and the id of its demo to `STUDIO3D_SPECIMEN_IDS` or `LAB_SPECIMEN_IDS`, in [`vocab.ts`](packages/core/src/types/vocab.ts). Every field of a word is explained there.
2. Run `pnpm exec vp check` and `pnpm exec vp test run`. They name what is still missing, one thing after another: the text, the demo, the translations, the pictures. Go on until both pass.
3. Add the ways people complain about it to [`plain-complaints.ts`](packages/core/src/data/plain-complaints.ts). No test asks for this, and without it people who do not know the word will not find it.

Copy the word closest to yours. If you cannot write some of the languages, say so in the pull request and leave those tests failing. Do not fill them with machine translation.

### The text

- **The name** is the one people in the trade use, in English.
- **The prompt** is one sentence that names the mechanism and fits any scene. No numbers or objects from the demo.
- **The image prompt** says what the eye sees. No shader or CSS terms.
- **The complaint** is what someone who does not know the word would type: “looks plastic”, “numbers jump around”.
- **The before** is a mistake people really make, not a straw man.
- **The pitfall** says when the word does harm.

Link a source in the pull request for any formula or threshold that is not common knowledge.

### The demo

- The difference is clear within three seconds, without reading.
- One thing to drag, and at most two sliders.
- It stops when it is paused and when the system asks for reduced motion.
- It works in Safari 15.4, Firefox 100 and Chrome 100.

Attach screenshots to the pull request: desktop and phone, light and dark.

## Add or fix a language

Write what a person in the trade would say, not a word-for-word translation. The craft words stay in English, so a copied prompt works the same everywhere.

For a new language, add its code to `Locale` and `LOCALES` in [`vocab.ts`](packages/core/src/types/vocab.ts). The type check then lists every place that needs it.

## Add a recipe

A recipe is for a complaint that takes several words to fix. It starts from what a person would say out loud and ends with a way to see that the fix worked. Add its id to `PATH_IDS` in [`vocab.ts`](packages/core/src/types/vocab.ts) and follow the checks, as with a word.

## Publishing

For maintainers.

- **The site** goes out with every push to `main`. Before the first one, set Settings → Pages → Source to **GitHub Actions** by hand. The workflow may not do it, and fails until it is done.
- **The npm package** goes out with a version tag, and only after the site answers, because the package downloads the words from it. It needs the `NPM_TOKEN` secret.

Contributions are licensed under the [MIT License](LICENSE).
