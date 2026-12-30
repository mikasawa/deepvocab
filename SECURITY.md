# Security Policy

## Architecture & Threat Model

- **Static Web Atlas (`apps/web`):** Pure client-side static site with no backend, no user accounts, no cookies, and no third-party telemetry or analytics.
- **CLI & MCP Server (`packages/cli`):**
  - Strictly **read-only** (`readOnlyHint: true`, `destructiveHint: false`, `openWorldHint: false`) over the bundled craft lexicon (`vocab.json` / `SKILL.md`). It never executes shell commands, modifies project files, or accesses credentials.
  - **stdio transport (`deepvocab mcp`):** Communicates only over process stdin/stdout.
  - **Streamable HTTP transport (`deepvocab mcp --http`):** Binds to `127.0.0.1` by default. `Host` and `Origin` header validation is always on, to mitigate DNS rebinding and cross-site request forgery. Any other `--host` needs `--allow-host` with the names the server answers to; without it the server does not start. There is no authentication.

## Supported Versions

Security fixes are applied to the latest `2.x` release line on `main`.

## Reporting a Vulnerability

Please report security issues privately through GitHub Security Advisories on `mikasawa/deepvocab` rather than opening a public issue. Include reproduction steps and affected version; we aim to acknowledge reports within 48 hours.
