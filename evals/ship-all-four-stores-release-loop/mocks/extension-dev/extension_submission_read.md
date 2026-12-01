{
  "schema": 1,
  "ok": true,
  "command": "extension_submission_read",
  "status": "preflight",
  "value": {
    "releaseLoop": {
      "stores": [
        {
          "store": "chrome",
          "mode": "draft-until-public",
          "defaultMode": true,
          "lands": "draft",
          "then": [
            "publish"
          ],
          "fold": {
            "submissionMode": "public"
          }
        },
        {
          "store": "edge",
          "mode": "draft",
          "defaultMode": true,
          "lands": "draft",
          "then": [
            "publish"
          ],
          "fold": {
            "submissionMode": "review"
          }
        },
        {
          "store": "firefox",
          "mode": "unlisted",
          "defaultMode": true,
          "lands": "signed-unlisted"
        },
        {
          "store": "safari",
          "mode": "draft",
          "defaultMode": true,
          "lands": "testflight",
          "then": [
            "publish",
            "release"
          ],
          "fold": {
            "submissionMode": "review",
            "storeMd": "- Release: after approval"
          }
        }
      ],
      "approvals": 3,
      "oneApproval": false,
      "foldCall": "extension_approvals_request {act: \"extension_submit\", args: {action: \"configure-store\", store, storeSettings: {submissionMode}}}; fold.storeMd goes under \"## Safari\" in STORE.md",
      "watch": "extension_release_read {include: [\"stores\"]} after the approval: report each store live on its own read word, never an inferred one.",
      "say": "Under the saved settings the next release costs 3 owner approvals: Chrome stops at a draft, then publish; Edge stops at a draft, then publish; Firefox is signed unlisted; Safari stops at the TestFlight build, then publish and release. What would put the release on one approval: Chrome with submission mode `public`; Edge with submission mode `review`; Safari with submission mode `review` and the STORE.md line `- Release: after approval`. This is less private than the default, so it is the owner's choice and never made for them."
    }
  },
  "error": null,
  "warnings": []
}
