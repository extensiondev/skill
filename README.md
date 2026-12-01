[npm-version-image]: https://img.shields.io/npm/v/@extension.dev/skill.svg?labelColor=f4f4f5&color=1c1c1e
[npm-version-url]: https://www.npmjs.com/package/@extension.dev/skill
[action-image]: https://github.com/extensiondev/skill/actions/workflows/ci.yml/badge.svg?branch=main&color=000000
[action-url]: https://github.com/extensiondev/skill/actions
[discord-image]: https://img.shields.io/discord/1253608412890271755?labelColor=f4f4f5&label=Discord&logo=discord&style=flat&color=1c1c1e&logoColor=1c1c1e
[discord-url]: https://discord.gg/BRqbPDfPxb

# @extension.dev/skill [![Version][npm-version-image]][npm-version-url] [![skills.sh](https://skills.sh/b/extensiondev/skill)](https://skills.sh/extensiondev/skill/browser-extension) [![CI][action-image]][action-url] [![Discord][discord-image]][discord-url]

> The Agent Skill for cross-browser extension development. Teaches your coding agent to build, debug, and publish for Chrome, Edge, Firefox, and every Chromium- or Gecko-based browser.

<img alt="Chrome, Edge, Firefox and Safari" align="right" src="https://raw.githubusercontent.com/extensiondev/skill/main/assets/browsers.svg" width="22%" />

```bash
npx skills add extensiondev/skill
```

@extension.dev/skill is an Agent Skill for Claude Code, Cursor, GitHub Copilot, Codex, Windsurf and any agent that supports the open [Agent Skills](https://agentskills.io) format. Your agent learns to build, debug and publish one extension for every browser.

[Documentation](https://extension.dev) · [extension.dev MCP](https://www.npmjs.com/package/@extension.dev/mcp) · [Extension.js](https://extension.js.org) · [Discord](https://discord.gg/BRqbPDfPxb)

## Why @extension.dev/skill

Powered by [extension.dev](https://extension.dev), this is the knowledge
half of the extension.dev agent stack:

- **[extension.dev MCP](https://www.npmjs.com/package/@extension.dev/mcp)**
  (`@extension.dev/mcp`) gives agents *hands*: MCP tools for scaffolding,
  building, live DOM inspection, log streaming, asserting expectations
  against a running extension, publishing, store submission, and headless
  release promotion.
- **@extension.dev/skill** gives agents *judgment*: when to use which tool,
  the cross-browser rules, the silent-failure gotchas, and the publish
  checklist, packaged in the open [Agent Skills](https://agentskills.io)
  format (SKILL.md plus progressive-disclosure references).

The skill works standalone: the whole local loop (scaffold, dev, build,
inspect, publish) documents the `extension` CLI path, and the skill says
plainly which capabilities are MCP-only so an agent never invents a command
that does not exist. It shines when the MCP server is connected, because the
skill tells the agent to verify against the live browser instead of guessing,
and the MCP tools make that a one-call operation.

In the shipped benchmark, a skill-equipped agent passed **15/15** graded
assertions; the no-skill baseline passed 10/15. Details and reproduction in
[Why a skill on top of an MCP server](#why-a-skill-on-top-of-an-mcp-server).

## Agents

<div align="center">

| <img alt="Claude Code" src="https://media.extension.land/logos/devtools/claude-code.svg" width="70"> | <picture><source media="(prefers-color-scheme: dark)" srcset="https://media.extension.land/logos/devtools/cursor-dark.svg"><img alt="Cursor" src="https://media.extension.land/logos/devtools/cursor.svg" width="70"></picture> | <picture><source media="(prefers-color-scheme: dark)" srcset="https://media.extension.land/logos/devtools/github-copilot-dark.svg"><img alt="GitHub Copilot" src="https://media.extension.land/logos/devtools/github-copilot.svg" width="70"></picture> | <picture><source media="(prefers-color-scheme: dark)" srcset="https://media.extension.land/logos/devtools/codex-dark.svg"><img alt="Codex" src="https://media.extension.land/logos/devtools/codex.svg" width="70"></picture> | <picture><source media="(prefers-color-scheme: dark)" srcset="https://media.extension.land/logos/devtools/windsurf-dark.svg"><img alt="Windsurf" src="https://media.extension.land/logos/devtools/windsurf.svg" width="70"></picture> |
| :-: | :-: | :-: | :-: | :-: |
| Claude Code | Cursor | GitHub Copilot | Codex | Windsurf |

</div>

## Install

The skill is plain markdown in the open Agent Skills format. Every lane
below installs the same skill; pick the one that fits your setup.

### Any agent, one command

```bash
npx skills add extensiondev/skill
```

Installs into every agent detected on your machine. Use `-g` for user scope
instead of project scope, or `-a claude-code` (or `-a cursor`, `-a copilot`,
...) to target one agent.

### Claude Code, native plugin flow

```
/plugin marketplace add extensiondev/skill
/plugin install extension-dev@extensiondev
```

The `extension-dev` plugin in [`plugin/`](plugin/) carries the skill and the
extension.dev MCP, pinned to one published version, with a manifest for
Cursor, Copilot CLI and Antigravity beside the Claude Code one. Codex
installs [`plugin-codex/`](plugin-codex/), the same skill with the hosted
extension.dev MCP at `https://mcp.extension.dev/mcp`, signed in over OAuth.
Both folders are generated from `scripts/plugin.source.json`. Gemini CLI reads the
`gemini-extension.json` at the repository root (the same source generates
it) and finds the skill under `skills/`:

```bash
gemini extensions install https://github.com/extensiondev/skill
```

### Antigravity

```bash
agy plugin install https://github.com/extensiondev/skill/tree/main/plugin
```

Point it at the `plugin/` folder: the repository root installs as a Gemini
CLI extension instead, without the plugin's logo, starter prompts or tool
timeout.

### GitHub CLI

```bash
gh skill install extensiondev/skill browser-extension
```

### npm, version-locked

The same skill ships inside the npm package, pinned to the package version,
so it can ride your dependency tree and update with `npm update`:

```bash
npm i -D @extension.dev/skill
```

The package declares the `agents.skills` field, so npm-aware skill
installers (for example [skills-npm](https://github.com/antfu/skills-npm),
via a `"prepare": "skills-npm"` script) link it into your agents
automatically on install. Manual fallback for Claude Code:

```bash
cp -R node_modules/@extension.dev/skill/skills/browser-extension .claude/skills/
```

### Agents without skills support

Add one line to your `AGENTS.md` (or `CLAUDE.md`):

```
For any browser-extension work, read .agents/skills/browser-extension/SKILL.md before writing code or running an extension.
```

### Pair with extension.dev MCP

```bash
claude mcp add extension-dev npx @extension.dev/mcp
```

## Your first prompt

After installing, try:

```
Create a browser extension that highlights every external link on a page.
It must work on Chrome and Firefox from a single codebase, and I want proof
it actually injects: inspect the live browser, do not just tell me it works.
```

A skill-equipped agent will scaffold from a template, write one prefixed
manifest instead of two, and verify injection with `extension inspect` or
the MCP inspection tools instead of declaring victory.

## What's inside

```
plugin/                        The extension-dev plugin: the skill plus the MCP server, one manifest per client
plugin-codex/                  The Codex plugin: the skill plus the hosted MCP server over OAuth
skills/
  browser-extension/
    SKILL.md                     Triggering metadata + workflow + core rules
    references/
      templates.md               50+ template catalog as a pattern library
      project-structure.md       Layout, entry wiring, special folders, env vars
      cross-browser.md           chromium:/firefox: prefixes, API namespaces
      api-gotchas.md             Service worker lifetime, gestures, messaging
      debugging.md               inspect, --logs, act tools, element input, network stubs, assert, doctor
      publishing.md              Builds, zips, store checklist, publish, share, submit
      store-md.md                STORE.md convention, template, what gets submitted
      migrating.md               Bringing an existing webpack, Vite, gulp or pug build under the engine
      migrating-from-frameworks.md  Moving a project over from another extension framework
      surface-popup.md           Main surface is a toolbar popup (action)
      surface-content.md         Changing or reading web pages (content_scripts)
      surface-sidepanel.md       Main surface is a side panel or sidebar
      surface-devtools.md        Adding a DevTools panel (devtools_page)
      surface-newtab.md          Overriding the new tab page
      surface-options.md         Options page (options_ui)
```

The SKILL.md body stays small and always loads when the skill triggers; the
agent reads only the reference file that matches the task at hand.

## Why a skill on top of an MCP server

An MCP server can expose a live-DOM probe, but nothing makes an agent think
to call it when a content script silently fails to inject. Skills shape
behavior before any tool is called.

## Evals

`evals/` holds a plugin eval suite for the plugin in `plugin/`, in the
format `claude plugin eval` reads. Each of its nine cases is a folder with
a `prompt.md` (the request a person would type) and one file per check
under `graders/`. The cases cover a cross-browser sidebar, injection
debugging, service worker state, store readiness, two framework
migrations, sharing builds, a first listing draft and a four-store release.
The cases that start from a project stage it from `evals/fixtures/` with a
`fixture.sh`, and the two that call the MCP server answer from the mocks in
their own `mocks/extension-dev/` folder, so no run reaches the real server
or a store.

Most graders are computed from the transcript and the files the run wrote
(`regex`, `tool_used`, `file_exists`). A few use a judge model (`llm`) where
the check needs judgment. The suite lives beside the plugin, not inside it,
so installing the plugin does not download it.

Every run is billed model usage on your account. From the repository root,
with Claude Code 2.1.269 or later:

```bash
claude plugin eval . --scaffold --allow-tools Write Edit --no-publish
```

`--scaffold` runs each case's `fixture.sh`, and `--allow-tools Write Edit`
lets the agent write the files the graders read. Each case runs three times
with the plugin and three times without it, and the report shows both
scores and their difference. Add `--case <name>` to run one case,
`--ablation none` to skip the runs without the plugin, and
`--max-cost-usd <usd>` to set a ceiling. With `--max-cost-usd 0` the command
loads and checks every case, starts no run and exits 2, which is the way to
check the suite's files without spending anything.

The `Evals` workflow (`.github/workflows/evals.yml`) runs the same command
with a pinned model, a pass threshold and a cost ceiling. It starts only
when a maintainer starts it by hand and reads its key from the
`ANTHROPIC_API_KEY` repository secret.

## Accuracy and versioning

Engine facts in the references (prefix families, override semantics,
canonical output naming, special folders, env prefix) are verified against
the engine's source, and the cross-browser reference carries the engine
version it was verified against. Five test suites plus a spec check enforce
this:

```bash
npm test
npx skills-ref validate skills/browser-extension
```

- `skill-structure` validates frontmatter, reference links, the
  progressive-disclosure line budget, version sync across the plugin
  manifests, and copy conventions. It also asserts that every eval case has
  a prompt and a grader and mocks only the plugin's own server.
- `conventions-sync` asserts the documented conventions against an
  engine checkout (`EXTENSION_JS_REPO` env var, or a sibling
  `extension.js` directory) and skips when none is present. CI should check
  out [`extension-js/extension.js`](https://github.com/extension-js/extension.js)
  alongside this repo so the suite never silently skips.
- `mcp-sync` asserts the stated tool count, every `extension_*` name, every
  tool an eval case mocks, and
  the CLI command and flag parity against the sibling MCP package and an
  engine checkout (`EXTENSION_DEV_MCP_REPO` and `EXTENSION_JS_REPO`,
  or sibling directories), skips those cells off CI when a source is
  missing, and never skips the check that no file names a private package.
  It also holds the MCP server pin: every plugin file starts the server at
  the version in `scripts/plugin.source.json`, and the live step fails when
  that version is not on npm or when the MCP checkout carries a newer
  version that npm already serves (`npm run plugin:pin -- <version>` moves
  it).
- `framework-migration` asserts that SKILL.md routes a project from another
  extension framework to its reference by the project's files, that the
  reference covers every construct the migration eval fixtures use, and
  that npm-facing files never name another framework.
- `templates-sync` asserts every template slug the skill recommends against
  the registry catalog (`registry.extension.land/extension-dev/catalog/latest.json`
  and the document it points at), and skips offline. It and the pin cells
  of `mcp-sync` are the live reads: they run in their own CI step
  (`npm run test:live`), and `npm test` skips them.
- `npm test` loads `test/setup/network-guard.preload.mjs` first, so any
  other test that reaches a host fails by name.
- `skills-ref validate` checks the skill against the open Agent Skills
  specification.

When the engine changes a documented convention, the sync test fails and
names the reference file to update. Bump the version pin when re-verifying.

## Contributing

The skill content is plain markdown; edit, run `npm test`, and open a pull
request. For changes to engine facts, include the engine source
reference that backs the claim. The eval suite in `evals/` is the
regression suite for behavioral changes; see [Evals](#evals) for its layout
and how to run it.

## The extension.dev stack

| Package | Use it to |
| --- | --- |
| [`@extension.dev/mcp`](https://www.npmjs.com/package/@extension.dev/mcp) | Give AI agents tools to build, run, debug, and publish extensions |
| [`@extension.dev/artifact-integrity`](https://www.npmjs.com/package/@extension.dev/artifact-integrity) | Check an artifact against a declared SHA-256 and gate CI on the result|

If the skill saves your agent a debugging session, a
[star on GitHub](https://github.com/extensiondev/skill) helps other
extension developers find it.

## Community

- Join the extension.dev [Discord](https://discord.gg/BRqbPDfPxb) for help and feedback
- Browse production-ready templates at [templates.extension.dev](https://templates.extension.dev)
- Follow the platform's public packages on [GitHub](https://github.com/extensiondev)
- Report skill issues on [GitHub](https://github.com/extensiondev/skill/issues)

## License

Apache-2.0 (c) 2026 Cezar Augusto and the extension.dev collaborators. See [LICENSE](LICENSE).
