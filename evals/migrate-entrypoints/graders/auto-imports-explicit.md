---
type: llm
focus: last_message
---

PASS if the reply says that every file which used the auto-imported browser or storage globals now either imports what it uses or calls chrome.* and chrome.storage.local directly, and that the stored highlight color keeps its value after the update (the storage key is read without the old "local:" prefix, or the old storage package is kept).

FAIL if the reply leaves bare browser.* calls with no import and no polyfill step, says stored values reset, or does not address the auto-imported globals at all.
