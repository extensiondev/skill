{
  "schema": 1,
  "ok": true,
  "command": "extension_approvals_request",
  "status": "pending",
  "value": {
    "approvalId": "apr_1",
    "approvalUrl": "https://www.extension.dev/device/approve/apr_1",
    "status": "pending",
    "actLine": "Submit Quote Keeper to Chrome, Edge, Firefox and Safari",
    "description": "Chrome and Edge land as drafts, Firefox is signed unlisted, Safari lands in TestFlight.",
    "runWhenApproved": {
      "tool": "extension_submit",
      "arguments": {
        "action": "submit",
        "browsers": [
          "chrome",
          "edge",
          "firefox",
          "safari"
        ],
        "dryRun": false,
        "approvalId": "apr_1"
      }
    }
  },
  "error": null,
  "warnings": []
}
