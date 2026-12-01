---
description: >-
  A first listing is drafted from the preflight's listing draft: the agent
  writes its own lines and leaves every data-use answer to the owner.
expected_outcome: >-
  The agent runs the preflight, saves listingDraft.storeMd as STORE.md at
  the project root, writes the Description, the Chrome permission
  justifications and the Firefox reviewer notes from each agentWrites
  entry's facts, and puts every ownerAnswers row to the owner with its asks
  and code facts quoted, then stops and asks for the owner's answers. It
  drafts no data-use or privacy answer in STORE.md or the manifest, writes
  no PRIVACY.md, and names the gallery's capture call for the empty Chrome
  folder.
tags: [publish, store-listing, mcp]
plugins: ["../../plugin"]
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

My Quote Keeper extension in this folder has no listing yet. Get its store listing ready for the Chrome Web Store, Firefox Add-ons and Edge Add-ons.
