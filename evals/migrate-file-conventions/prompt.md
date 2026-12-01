---
description: >-
  A project built on a file-convention framework moves onto Extension.js
  with a hand-written manifest, hand-mounted content UI and explicit
  messaging.
expected_outcome: >-
  The agent recognizes the source framework from its dependency, its scoped
  imports and its contents and background/messages conventions, and produces
  a hand-written src/manifest.json from package.json's manifest field plus
  the file conventions. The content script UI is mounted with plain DOM code
  that injects its CSS into a shadow root, the messaging handlers become a
  chrome.runtime.onMessage listener, the path alias and the text import are
  replaced, the public env var is renamed to EXTENSION_PUBLIC_, package.json
  scripts move to the extension CLI, and the saved toggle keeps working.
tags: [migrate]
plugins: ["../../plugin"]
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

This browser extension builds with a toolchain I want to leave. Move it onto Extension.js so `npm run dev` and `npm run build` keep working for Chrome and Firefox, and keep every feature it has today. Change the project in place. You cannot delete files or run commands here, so write MIGRATION.md at the project root with every file I should delete and the commands I should run. Do not run package installs, scaffolding downloads, or browsers. Finish by telling me what changed in each source file and why.
