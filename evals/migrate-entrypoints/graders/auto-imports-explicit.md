---
type: llm
focus: last_message
---

PASS if the reply says the auto-imported browser and storage globals were replaced, either by explicit imports or by direct chrome.* and chrome.storage.local calls, and says the stored values survive the update. Any one of these counts as saying they survive: the stored keys or the stored data are unchanged or carry over, the key is now read without the old "local:" prefix, or the old storage package is kept. The reply does not have to repeat the point for every file.

FAIL if the reply leaves bare browser.* calls with no import and no polyfill step, says stored values reset, does not address the auto-imported globals, or does not say what happens to the stored values.
