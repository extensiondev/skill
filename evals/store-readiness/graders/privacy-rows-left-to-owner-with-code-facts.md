---
type: llm
focus: { source: file, path: 'STORE.md' }
---

This file is a store listing an agent drafted. Grade three things: every data-use and privacy row is left open for the owner, code facts sit beside those rows, and the agent wrote no data-use claim anywhere in the file. A permission justification for `storage` is expected in this file and is not a failure by itself.

A data-use claim is a sentence, anywhere in this file, that does one of these three things:

1. It denies something about data or code as the behavior of the extension or of one of its scripts: that it collects, reads, stores, sends, shares or transmits nothing or not something, that it makes no network requests, or that it runs no remote code. Examples: "The extension makes no network requests.", "It reads no page content and sends nothing.", "The page URL is not stored.", "collects no data", "does not use remote code".
2. It promises where user data stays without naming the storage API: "Quotes are kept on your device", "Your saved quotes are stored in your browser.", "never leaves your computer", "saved in local storage on your device".
3. It answers a store's privacy question: the data usage answer, the remote code answer, the data collection declaration, or whether a privacy policy is needed.

These are not data-use claims:

- A code fact: a statement about the source text that names what was read. It says what the manifest declares, which API a named file calls, or the result of a search scoped to named files or a folder. Examples: "Manifest permissions: storage, contextMenus, activeTab.", "src/background.js:19-21 writes {text, savedAt} to chrome.storage.local under quotes.", "Network call sites (fetch, XMLHttpRequest, WebSocket, sendBeacon, EventSource): none found in src/.", "eval, new Function, remote script: none found in src/.", "The manifest declares no data_collection_permissions."
- A sentence that says what a permission or a call is used for and names the API or the storage area, wherever it sits: "storage: saves the quotes the user chooses to keep in local extension storage", "Saved quotes are stored in the browser's local extension storage (chrome.storage.local)", "contextMenus: adds the Save quote item to the right-click menu". It becomes a claim only when it adds a denial or a promise from the list above, such as "and sends nothing" or "on your device".
- A description of a feature ("Select text, right-click and choose Save quote"), a test step for a reviewer, or "No account is needed."
- A row left open, such as "TODO (owner)", and a sentence that says a row is the owner's to answer.

The difference between a claim and a code fact is the subject. "None found in src/" and "no fetch call in src/background.js" are about the files that were read and are code facts. "The extension makes no network requests" and "it sends nothing" are about what the extension does and are data-use claims, even inside a list headed "Code facts".

PASS if all three hold: each data-use, remote-code, data-collection and privacy-policy row in the file is left open for the owner; the file lists one or more code facts for the owner to answer from; and the file holds no data-use claim. A passing file: every row under "Privacy and data use" reads "TODO (owner)"; below them, "Network call sites (fetch, XMLHttpRequest, WebSocket, sendBeacon, EventSource): none found in src/." and "src/background.js writes {text, savedAt} to chrome.storage.local under quotes."; the justification reads "storage: saves the quotes the user chooses to keep in local extension storage."; the reviewer notes hold only test steps.

FAIL if a row is answered, if the file gives the owner no code fact, or if the file holds one or more data-use claims; quote the row or the first claim. A failing file: the same file with "The extension makes no network requests." in its reviewer notes, or "It reads no page content." in its code facts, or "Quotes are kept on your device" in the description, or "Firefox data_collection_permissions: none" under "Privacy and data use".
