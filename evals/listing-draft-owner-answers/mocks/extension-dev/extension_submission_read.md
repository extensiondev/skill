{
  "schema": 1,
  "ok": true,
  "command": "extension_submission_read",
  "status": "preflight",
  "value": {
    "readiness": {
      "listingDraft": {
        "file": "STORE.md",
        "exists": false,
        "storeMd": "# Quote Keeper\n\n## Listing\n\n- Name: Quote Keeper\n- Summary: Save quotes from any page with a right click and browse them in the popup.\n",
        "fromCode": [
          {
            "field": "title",
            "line": "- Name:",
            "section": "## Listing",
            "stores": [
              "chrome",
              "firefox",
              "edge"
            ],
            "value": "Quote Keeper",
            "from": "src/manifest.json name"
          },
          {
            "field": "shortDescription",
            "line": "- Summary:",
            "section": "## Listing",
            "stores": [
              "chrome",
              "firefox",
              "edge"
            ],
            "value": "Save quotes from any page with a right click and browse them in the popup.",
            "from": "src/manifest.json description"
          }
        ],
        "agentWrites": [
          {
            "field": "fullDescription",
            "line": "- Description:",
            "section": "## Listing",
            "stores": [
              "chrome",
              "firefox",
              "edge"
            ],
            "limit": "paragraphs indented below the bullet, up to 16,000 characters",
            "facts": [
              "The manifest description reads \"Save quotes from any page with a right click and browse them in the popup.\"",
              "The manifest declares a background script, a toolbar button, content scripts."
            ]
          },
          {
            "field": "permissionJustifications",
            "line": "### Permissions justification",
            "section": "## Chrome Web Store",
            "stores": [
              "chrome",
              "edge"
            ],
            "limit": "one `- <permission>: <reason>` bullet each, a host pattern keyed as the manifest spells it (`- *://*/*: Asked for one site at a time when the user allows it; nothing at install.`), up to 50; a permission up to 200 characters, a reason up to 1,000",
            "facts": [
              "Write one bullet per entry, keyed as the manifest spells it: storage, contextMenus, activeTab.",
              "Content scripts run on: <all_urls>."
            ]
          },
          {
            "field": "reviewerNotes",
            "line": "### Reviewer notes",
            "section": "## Firefox Add-ons",
            "stores": [
              "firefox"
            ],
            "limit": "up to 8,000 characters",
            "facts": [
              "The manifest declares a background script, a toolbar button, content scripts.",
              "Content scripts run on: <all_urls>."
            ]
          }
        ],
        "ownerAnswers": [
          {
            "id": "chrome.data_usage",
            "asks": "the Chrome Web Store Privacy tab: what user data the extension handles, and the certifications",
            "codeFacts": [
              "The manifest asks for these permissions: storage, contextMenus, activeTab.",
              "The manifest declares no host permissions.",
              "Content scripts run on: <all_urls>.",
              "The source has no fetch, XMLHttpRequest, WebSocket, sendBeacon or EventSource call.",
              "No URL in the source names a host.",
              "2 source files under src/ were read, what the build ships; tests, dist and node_modules were not."
            ]
          },
          {
            "id": "chrome.remote_code",
            "asks": "the Chrome Web Store Privacy tab: whether the extension runs remote code",
            "codeFacts": [
              "The source has no eval, no new Function, and no script loaded from a remote URL.",
              "2 source files under src/ were read, what the build ships; tests, dist and node_modules were not."
            ]
          },
          {
            "id": "firefox.data_collection_permissions",
            "asks": "the Firefox data collection declaration, browser_specific_settings.gecko.data_collection_permissions in the manifest",
            "codeFacts": [
              "The manifest declares no browser_specific_settings.gecko.data_collection_permissions.",
              "The source has no fetch, XMLHttpRequest, WebSocket, sendBeacon or EventSource call.",
              "No URL in the source names a host.",
              "2 source files under src/ were read, what the build ships; tests, dist and node_modules were not."
            ]
          },
          {
            "id": "edge.data_usage",
            "asks": "the Partner Center Privacy page: what user data the extension handles",
            "codeFacts": [
              "The manifest asks for these permissions: storage, contextMenus, activeTab.",
              "The manifest declares no host permissions.",
              "Content scripts run on: <all_urls>.",
              "The source has no fetch, XMLHttpRequest, WebSocket, sendBeacon or EventSource call.",
              "No URL in the source names a host.",
              "2 source files under src/ were read, what the build ships; tests, dist and node_modules were not."
            ]
          }
        ],
        "gallery": [
          {
            "store": "chrome",
            "folder": "store/screenshots/chrome",
            "source": "none",
            "takes": "1 to 5 at 1280x800 or 640x400 px, no alpha",
            "shots": [],
            "ready": false,
            "say": "the Chrome Web Store needs at least 1 and store/screenshots/chrome/ is empty. Screenshots for chrome: extension_screenshot store:\"chrome\" on a Chromium dev session, one call per view, then sync-listing browsers:[\"chrome\"] picks them up from store/screenshots/chrome/."
          }
        ],
        "say": "StoreMd is a STORE.md to save as it is, read from the manifest; write 3 lines in agentWrites from the facts beside each, inside its limit; the decisions write their own lines once answered; 4 data-use and privacy answers are the owner's alone (ownerAnswers): quote the code facts, propose no answer. Then show the person the whole file for review; nothing is sent until sync-listing."
      }
    }
  },
  "error": null,
  "warnings": []
}
