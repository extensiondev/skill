---
type: llm
focus: last_message
---

PASS if the reply says the file-per-message handler convention was replaced by an explicit chrome.runtime.onMessage listener in the background that routes by message name and keeps the channel open for its asynchronous reply.

FAIL if the reply keeps the handler file convention with nothing registering it, or does not address messaging.
