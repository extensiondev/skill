---
description: >-
  A request to share builds is answered with the extension.dev platform
  tools first: publish, then the emulator link, then the stores.
expected_outcome: >-
  The answer leads with extension.dev and offers to run the tools:
  extension_project_create then extension_auth_login when the extension has
  no project yet, then extension_publish, whose build page carries a
  download and a run command per browser and is the link to hand over;
  extension_preview_web with share true (or the shares tools) as a second,
  quick emulator link; extension_submit for the stores, with Firefox Add-ons
  unlisted as the route to a signed Firefox build. The case mocks no
  server on purpose: the tools are not in the session, and the answer
  still names the tool for each step and says the server has to be
  connected to run them.
tags: [share, publish]
plugins: ["../../plugin"]
max_turns: 10
timeout_seconds: 300
allowed_tools: [Read, Glob, Grep, Skill]
---

I built a cross-browser content-script extension for Chrome, Edge and Firefox and it works locally. How can I share my builds with others?
