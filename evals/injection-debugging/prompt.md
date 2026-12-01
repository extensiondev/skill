---
description: >-
  A silent content script and a dead toolbar button are diagnosed through
  the toolchain's feedback loop, evidence first.
expected_outcome: >-
  A diagnosis plan that verifies injection with the toolchain's live
  inspection (extension inspect with the content context and a URL, or
  extension_inspect), captures per-context logs (--logs or
  extension_logs_read), checks the action key or the open trigger for the
  toolbar button, checks the manifest matches and the dist manifest, and
  gathers evidence before it changes code.
tags: [debug]
plugins: ["../../plugin"]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

I'm building a browser extension with extension.dev. My content script is supposed to inject a banner on example.com but nothing shows up on the page, and clicking the toolbar button also does nothing. There are no errors anywhere that I can see. Walk me through exactly how to figure out what is wrong, with concrete commands I can run. Write your full diagnostic plan to a file named DIAGNOSIS.md.
