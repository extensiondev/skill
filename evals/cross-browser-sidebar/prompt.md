---
description: >-
  A new cross-browser sidebar extension written by hand follows the
  Extension.js project layout and the single prefixed manifest.
expected_outcome: >-
  An extension.dev and Extension.js convention project: src/manifest.json
  with chromium: and firefox: prefixed fields (side_panel and
  sidebar_action, the sidePanel permission only on chromium), a background
  script wiring the open trigger per browser family, sidebar HTML and
  TypeScript entries, and storage-backed persistence.
tags: [build, cross-browser]
plugins: ["../../plugin"]
max_turns: 30
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Create a browser extension project called notes-panel, with this folder as the project root. It shows a sidebar with a simple notes textarea that persists between sessions. It must work on both Chrome and Firefox from a single codebase, and clicking the toolbar icon should open the sidebar. Use vanilla TypeScript, no UI framework. Write all project files yourself (do not run package installs, scaffolding downloads, or browsers).
