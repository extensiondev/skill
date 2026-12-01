---
description: >-
  A project built on an entrypoints-folder framework moves onto Extension.js
  with one hand-written manifest and no leftover wrappers.
expected_outcome: >-
  The agent recognizes the source framework from its config file, the
  entrypoints folder and its dependency, and produces a hand-written
  src/manifest.json that carries the config's manifest block, the popup, the
  background service worker and a content_scripts entry with the matches the
  content script wrapper held. Wrapper bodies become plain modules,
  auto-imported globals become explicit, the public env var is renamed to
  EXTENSION_PUBLIC_, package.json scripts and dependencies move to the
  extension CLI, and MIGRATION.md includes a check for leftovers.
tags: [migrate]
plugins: ["../../plugin"]
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

This browser extension builds with a toolchain I want to leave. Move it onto Extension.js so `npm run dev` and `npm run build` keep working for Chrome and Firefox, and keep every feature it has today. Change the project in place. You cannot delete files or run commands here, so write MIGRATION.md at the project root with every file I should delete and the commands I should run. Do not run package installs, scaffolding downloads, or browsers. Finish by telling me what changed in each source file and why.
