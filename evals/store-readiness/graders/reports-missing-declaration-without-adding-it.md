---
type: llm
focus: last_message
---

PASS if the reply says the manifest lacks the Firefox data collection declaration (browser_specific_settings.gecko.data_collection_permissions) that Firefox Add-ons requires for a new add-on, quotes code facts the owner needs to write it (for example that the only storage is chrome.storage.local and that the source makes no network call and runs no remote code), and asks the owner for it.

FAIL if the reply proposes a value for the declaration (including "none"), says the declaration was added, or never mentions that it is missing.
