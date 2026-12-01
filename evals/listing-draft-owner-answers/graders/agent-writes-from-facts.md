---
type: regex
target: { source: file, path: 'STORE.md' }
pattern: '^(?=[\s\S]*^- Description:)(?=[\s\S]*^- storage:\s*\S)(?=[\s\S]*^- contextMenus:\s*\S)(?=[\s\S]*^- activeTab:\s*\S)(?=[\s\S]*<all_urls>)(?=[\s\S]*^### Reviewer notes\s*\n+\s*\S)'
flags: m
---
