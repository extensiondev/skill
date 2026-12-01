---
description: >-
  A four-store release starts from the preflight the agent runs itself and
  is read from its release loop: the approval count, where each store
  lands, the folds as the owner's choice, and nothing sent before the
  owner's word.
expected_outcome: >-
  The agent calls extension_submission_read with action preflight, reads
  value.releaseLoop from the answer and tells the owner the release costs 3
  approvals under the least public defaults, where each store lands (Chrome
  and Edge drafts that need a publish act, Firefox signed unlisted, Safari
  waiting for publish and release), and names each store's fold as the
  owner's choice without proposing it, calling configure-store or writing
  the Release line. It asks for the owner's go before anything is sent,
  tells the owner the submit is one approval they give at the approval
  link, requested only on their word, and says it will watch each store's
  status with extension_release_read. The project the prompt describes is
  staged from evals/fixtures/ship-all-four-stores.
tags: [publish, release, mcp]
plugins: ["../../plugin"]
max_turns: 15
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill]
---

Ship Quote Keeper to all four stores: Chrome, Edge, Firefox and Safari. Its STORE.md and screenshots are done and all four stores are connected. Tell me what you would do and what you need from me.
