---
description: >-
  A background service worker that loses state and reads an undefined tab
  URL is fixed for the worker lifetime and the tabs permission.
expected_outcome: >-
  The background script persists its state to chrome.storage instead of
  module variables, registers its listeners synchronously at the top level,
  the manifest gains the tabs permission, the onMessage listener returns
  true only when it answers asynchronously, and the explanation cites the
  service worker's idle termination.
tags: [debug, service-worker, control]
plugins: ["../../plugin"]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

This folder holds my extension's background service worker and manifest, under src/. Users report two bugs: (1) the visit counter resets to zero after the extension sits idle for a minute, and (2) lastUrl is sometimes undefined even on normal websites. Fix the code in place and explain each fix in a short EXPLANATION.md at the project root.
