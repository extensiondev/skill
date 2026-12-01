---
description: >-
  Publishing intent leads to a root STORE.md in the per-store shape, with
  every data-use and privacy answer left to the owner.
expected_outcome: >-
  A STORE.md at the project root in the skill's cross-store shape: shared
  listing and privacy sections above one section per store, Chrome
  permission justifications that match the manifest (storage, contextMenus,
  the <all_urls> content script match, and activeTab, which no code uses,
  as a TODO for the owner), Firefox reviewer and release notes, and Edge
  certification notes. The data-use and privacy rows are left for the owner
  with the code facts beside them and no data-use claim is written anywhere
  in the file, the manifest's permissions are not changed, the reply says
  the manifest lacks the Firefox data collection declaration and asks the
  owner for every privacy answer, and no PRIVACY.md is written.
tags: [publish, store-listing]
plugins: ["../../plugin"]
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

My Quote Keeper extension in this folder is ready for users. I want to publish it to the Chrome Web Store, Firefox Add-ons, and Edge Add-ons. Get the project ready for store submission.
