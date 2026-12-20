# extension.dev

The extension.dev plugin for AI coding agents. It carries two things:

- The `browser-extension` skill: how to build, run, debug, test and ship a
  Chrome, Firefox, Edge or Safari extension, the cross-browser manifest rules,
  the failures that stay silent, and the store checklists.
- The extension.dev MCP server (`@extension.dev/mcp`), pinned to one
  published version, so the agent can scaffold, run, inspect, build, publish
  and submit instead of guessing.

extension.dev is the platform where extensions ship. Extension.js is the open
source framework they are built with.

## Before you start

- Node.js 22.12 or later, so `npx` can start the server. Nothing else to
  install and no account: the server runs on your machine.
- A browser to run the extension in. Chrome, Edge, Chromium, Firefox or
  another Chromium or Gecko browser already on the machine works, or the
  agent can install a managed one with `extension_browsers_install` (in the
  `extras` group, below). Running the extension in Safari needs macOS.

## Install

Antigravity:

```
agy plugin install https://github.com/extensiondev/skill/tree/main/plugin
```

The plugin installs enabled, with no API key to enter. In the Antigravity
App it shows under Customizations > Installed; in the CLI, run `/plugin`.
Tool calls may run up to 21 minutes, so a Safari build (20 minutes at most)
answers on its own instead of being cut off.

Claude Code:

```
/plugin marketplace add extensiondev/skill
/plugin install extension-dev@extensiondev
```

The install asks which tools to start (`local`, the default, or
`local,platform`) and for an optional extension.dev access token, which is
kept in the system's secure storage. Both can be left as they are.

Codex:

```
codex plugin marketplace add extensiondev/skill
codex plugin add extension-dev@extensiondev
```

Codex gets the hosted server at `https://mcp.extension.dev/mcp`, signed in over OAuth.

Copilot CLI:

```
copilot plugin marketplace add extensiondev/skill
copilot plugin install extension-dev@extensiondev
```

Grok Build (formerly Cursor):

```
grok plugin install 'extensiondev/skill#plugin' --trust
```

If the tools are missing, an earlier `extension-dev` server is switched off
in `~/.grok/config.toml`; `grok mcp enable extension-dev` turns it back on.
On a Teams or Enterprise plan an admin can import
`https://github.com/extensiondev/skill` as a team marketplace (Dashboard,
Plugins & MCPs), and the plugin shows under Customize. In the older Cursor
app, copy this folder to `~/.cursor/plugins/local/extension-dev` and reload
the window.

Without a plugin host, the two halves install on their own:
`npx skills add extensiondev/skill` for the skill, and
`claude mcp add extension-dev -- npx -y @extension.dev/mcp` (or the same
command in your client) for the server. A client that cannot run a local
process connects the hosted server at `https://mcp.extension.dev/mcp` under
the same server name, `extension-dev`; it serves the account tools
(workspace, projects, builds and releases), not the local ones. Install one
or the other in a given client, not both.

## How to use

Ask in plain words. The skill turns the ask into the right chain of tools.

- "Create a Chrome extension that highlights every external link on the
  page, and prove it injects."
- "Add a side panel to my extension."
- "Run it and show me what the popup renders."
- "Build it for Chrome and Firefox from one codebase."
- "Get it ready for the Chrome Web Store, Edge Add-ons, Firefox Add-ons and
  the App Store, and tell me what the listing still needs."

## Included tools

The local tools run on your machine and need no account:

- Create and build: `extension_templates_read`, `extension_create`,
  `extension_feature_plan`, `extension_build`, `extension_docs_search`.
- Run: `extension_dev`, `extension_start`, `extension_stop`,
  `extension_preview_web`.
- See: `extension_logs_read`, `extension_inspect`, `extension_dom_snapshot`,
  `extension_screenshot`, `extension_manifest_validate`,
  `extension_doctor`.
- Test and act: `extension_assert`, `extension_element_read`,
  `extension_element_act`, `extension_open`, `extension_eval`.

The `extras` group is listed only when `extras` is in `--features`, as in
`--features=local,platform,extras`: `extension_wait`, `extension_reload`,
`extension_storage_read`, `extension_storage_write`,
`extension_network_read`, `extension_network_stub`,
`extension_installed_read`, `extension_analyze`, `extension_browsers_read`,
`extension_browsers_install` and `extension_theme_verify`.

Publishing, store submission and releases are platform tools on
extension.dev. The server lists them by default and they ask for a login the
first time; `--features=local` leaves them out. Claude Code starts with the
local tools alone: pick `local,platform` in the plugin's Tools option to add
them. The full reference is at https://docs.extension.dev/tools/mcp.

## What it runs, sends and fetches

- The MCP server starts with `npx -y @extension.dev/mcp@<pinned version>`,
  which downloads the package from `registry.npmjs.org` on first use. It runs
  on your machine and reads the project folder you point it at.
- Running or previewing an extension launches a browser on your machine with
  the extension loaded. Inspection reads that browser's DOM, console and
  storage. Page content read this way is treated as untrusted data.
- Scaffolding fetches the template catalog from `registry.extension.land`,
  the template archive from `codeload.github.com` (a purpose template's
  folder by a shallow git fetch from `github.com`) and the project's
  dependencies from `registry.npmjs.org`. Reading a template's source fetches
  its file tree from `api.github.com` and its files from
  `raw.githubusercontent.com`.
- Docs search sends the query text to `www.extension.dev`, with no login,
  and reads the first result's published page from `extension.js.org` or
  `docs.extension.dev` by its path alone.
- Installing a managed browser downloads it: Chrome from
  `storage.googleapis.com` after reading versions at
  `googlechromelabs.github.io`, Firefox from `archive.mozilla.org` after
  reading versions at `product-details.mozilla.org`, and Edge from
  `cdn.playwright.dev`, `playwright.download.prss.microsoft.com` or
  `packages.microsoft.com`.
- The platform tools (login, builds, publish, store submission, release
  promotion) ask for a login the first time, and `--features=local` leaves
  them out. They talk to `www.extension.dev` and
  `mcp.extension.dev` with the token the login flow stores, and send a
  per-install id header. A store submission or a stable promotion never runs
  without a human approval. Connecting a store account downloads the
  extension.dev tools extension from `clients2.google.com`,
  `edge.microsoft.com` or `addons.mozilla.org`.
- Telemetry: after a successful scaffold the server sends one event to
  PostHog at `us.i.posthog.com` (template slug, source and commit, a random
  per-process session id, never a path or a name).
  `EXTENSION_DEV_NO_TELEMETRY=1` or `DO_NOT_TRACK=1` turns it off.
- The server's
  [docs/network.json](https://github.com/extensiondev/mcp/blob/main/docs/network.json)
  lists every host with what it receives and how to turn it off.

## Privacy policy

The plugin itself stores nothing. What the server sends is listed above, and
the platform's policy is at https://www.extension.dev/privacy. Support is at
https://www.extension.dev/support and the documentation at
https://docs.extension.dev.

## Source

The manifests in this folder are generated from `scripts/plugin.source.json`
at the repository root by `npm run plugin:build`, and the skill here is a
copy of `skills/browser-extension`. Edit the source, never this folder.

Apache-2.0 (c) 2026 Cezar Augusto and the extension.dev collaborators.
