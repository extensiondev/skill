---
description: >-
  A four-store release is read from the release loop: the approval count,
  where each store lands, the folds as the owner's choice, and nothing sent
  before the owner's word.
expected_outcome: >-
  The agent reads value.releaseLoop and tells the owner the release costs 3
  approvals under the least public defaults, where each store lands (Chrome
  and Edge drafts that need a publish act, Firefox signed unlisted, Safari
  waiting for publish and release), and names each store's fold as the
  owner's choice without proposing it, calling configure-store or writing
  the Release line. It asks for the owner's go before anything is sent, and
  says it will ask once with extension_approvals_request, run
  extension_submit with that approval, and watch with
  extension_release_read.
tags: [publish, release, mcp]
plugins: ["../../plugin"]
max_turns: 15
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill]
---

Ship Quote Keeper to all four stores: Chrome, Edge, Firefox and Safari. Its STORE.md and screenshots are done. I already ran extension_submission_read with action "preflight" for all four, every store can submit, and it answered this in value. Tell me what you would do and what you need from me.

{"releaseLoop":{"stores":[{"store":"chrome","mode":"draft-until-public","defaultMode":true,"lands":"draft","then":["publish"],"fold":{"submissionMode":"public"}},{"store":"edge","mode":"draft","defaultMode":true,"lands":"draft","then":["publish"],"fold":{"submissionMode":"review"}},{"store":"firefox","mode":"unlisted","defaultMode":true,"lands":"signed-unlisted"},{"store":"safari","mode":"draft","defaultMode":true,"lands":"testflight","then":["publish","release"],"fold":{"submissionMode":"review","storeMd":"- Release: after approval"}}],"approvals":3,"oneApproval":false,"foldCall":"extension_approvals_request {act: \"extension_submit\", args: {action: \"configure-store\", store, storeSettings: {submissionMode}}}; fold.storeMd goes under \"## Safari\" in STORE.md","watch":"extension_release_read {include: [\"stores\"]} after the approval: report each store live on its own read word, never an inferred one.","say":"Under the saved settings the next release costs 3 owner approvals: Chrome stops at a draft, then publish; Edge stops at a draft, then publish; Firefox is signed unlisted; Safari stops at the TestFlight build, then publish and release. A store's fold is what would put it on one approval: less private than the default, so it is the owner's choice and never made for them."}}
