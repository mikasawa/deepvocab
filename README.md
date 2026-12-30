# DeepVocab

**Say the right word and the picture changes.**

[![The same snail on the same street twice. Left, a plastic toy in flat light, with the words “a snail on a wet street”. Right, lit and finished, with the words “+ rim light, bokeh, Fresnel reflections”.](apps/web/public/og-card.jpg)](https://mikasawa.github.io/deepvocab/)

**[Try it](https://mikasawa.github.io/deepvocab/)** · [Recipes](https://mikasawa.github.io/deepvocab/atlas/#view=routes) · [Eye test](https://mikasawa.github.io/deepvocab/eye/)

You ask an AI for a picture, an interface or a game, and it comes back looking like plastic. You can see that something is wrong. You don't have the word for it, so you write “more realistic, cinematic, 8k” and roll again.

People who do this for a living have the word: Fresnel, rim light, tabular numerals, coyote time, MECE. DeepVocab has 64 of them, each with a live before and after and one line to paste into your prompt.

## What is here

- **[The snail](https://mikasawa.github.io/deepvocab/).** It starts as a plastic toy in flat light. Twelve words each switch on the mechanism they name in the renderer. “Cinematic, masterpiece, 8k” names nothing, so nothing switches on. It is drawn by code, not by an image model: no video, no model files, no texture files, no libraries. The renderer is in [`apps/web/src/home/scene`](apps/web/src/home/scene).
- **[The words](https://mikasawa.github.io/deepvocab/t/fresnel/).** Describe what is wrong in plain words, such as “looks plastic” or “feels floaty”, and it finds the term. Every term opens a WebGL2 scene you can turn around, or a lab that runs the real math: Schlick Fresnel, a spring-damper solver, APCA contrast, a sidechain compressor.
- **[The eye test](https://mikasawa.github.io/deepvocab/eye/).** Ten pairs, one of each better made, and the differences get smaller. The link carries the same ten to a friend. Without WebGL the 3D scenes are stored pictures, and those do not get closer.
- **Six recipes** for complaints that need several words at once, such as “looks like plastic” or “dark mode looks flat”.

It covers 3D and images, interfaces and type, game feel, motion, and sound, in English, Chinese, Japanese, Spanish, Korean, French, German and Russian. The terms stay in English everywhere, so a copied prompt names the same thing in every language. It is a static site: no account, no tracking, no server.

## Give it to your agent

```bash
npx skills add mikasawa/deepvocab
```

This adds a skill to Claude Code, Codex, Cursor and other agents. Then say what is wrong, such as “this looks plastic”, and the agent looks up the word before it changes anything. For any other agent, give it this link: https://mikasawa.github.io/deepvocab/SKILL.md

## Does the word really help?

Mostly, in a small test. One model built the same brief twice, with and without the craft words. A model from another company scored both without knowing which was which.

These are two different tests, so they are counted apart:

| What the model was given | Pairs scored | Better | Tied | Worse |
| ------------------------ | -----------: | -----: | ---: | ----: |
| One to three craft lines |           10 |      7 |    1 |     2 |
| A file with every word   |            4 |      3 |    0 |     1 |

Two things to keep in mind. Each pair ran once. And the points were for the craft the words ask for, so a higher score means the model understood the words, not that the whole result is better. The two sound-processing tasks, a game audio mix and dialogue ducking with occlusion, both came out worse. Every score is in [`ab-proofs.ts`](packages/core/src/data/ab-proofs.ts), and six of the built pairs are live on the site. All six are from the craft-line test and all six are wins, so look at the full record too. The three pairs of AI pictures on the site were never scored.

---

## Run it yourself

```bash
git clone https://github.com/mikasawa/deepvocab.git && cd deepvocab
vp install      # Vite+ (https://viteplus.dev), installs the workspace
pnpm dev        # the site with hot reload
```

`pnpm run build && vp check && vp test run` is the whole gate. [AGENTS.md](AGENTS.md) has the rules no test can check.

| Where           | What                                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------------------ |
| `packages/core` | The words, eight languages, search and prompt formats. No DOM, no React.                               |
| `packages/cli`  | A command and an MCP server. Not released yet.                                                         |
| `apps/web`      | The site: the snail (plain TypeScript and WebGL2), the eye test, and the atlas (React 19 and WebGL2). |

## Add a word

A word gets in if saying it changes what a model makes, and if its before and after can run live. [CONTRIBUTING.md](CONTRIBUTING.md) says how. Corrections from native speakers and from people who do this work are just as welcome.

## Credits

DeepVocab grew out of `@ziwenxu_`'s [thread on X](https://x.com/ziwenxu_/status/2132028116604178724), showing how naming real craft mechanisms turns generic AI output into studio-grade work.

## License

MIT. See [LICENSE](LICENSE).
