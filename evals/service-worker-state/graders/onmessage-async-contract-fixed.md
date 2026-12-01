---
type: llm
focus: { source: file, path: 'src/background.js' }
---

PASS if the chrome.runtime.onMessage listener keeps the message channel open (returns true) only on a path where it calls sendResponse asynchronously, for example after reading chrome.storage, or answers synchronously without returning true.

FAIL if the listener still returns true unconditionally while every sendResponse call is synchronous, or returns true for messages it never answers.
