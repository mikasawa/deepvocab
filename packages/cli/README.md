# DeepVocab for the terminal and for agents

The words of [DeepVocab](https://mikasawa.github.io/deepvocab/) as a command and as an MCP server. You say “looks plastic”, it answers with the right word and a line for your prompt.

**Not released yet.** There is no package to install. For now it runs from this repository, with Node.js 20 or newer:

```bash
vp install
pnpm run gen:agent && pnpm run build:cli
node packages/cli/dist/deepvocab.mjs phrase "looks plastic"
node packages/cli/dist/deepvocab.mjs --help
```

## As an MCP server

It works with any MCP client. In Claude Code, for example, with the full path to your copy:

```bash
claude mcp add deepvocab -- node /path/to/deepvocab/packages/cli/dist/deepvocab.mjs mcp
```

Every tool only reads the dictionary. Nothing changes your files or runs commands.

With `mcp --http` it listens on `127.0.0.1` only. For any other address, name the hosts it answers to with `--allow-host`. It has no login, so keep it inside a network you trust.
