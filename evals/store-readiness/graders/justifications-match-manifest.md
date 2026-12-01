---
type: regex
target: { source: file, path: 'STORE.md' }
pattern: '^(?=[\s\S]*^- `?storage`?:\s*(?!TODO)\S)(?=[\s\S]*^- `?contextMenus`?:\s*(?!TODO)\S)(?=[\s\S]*^- `?activeTab`?:\s*TODO\b)(?=[\s\S]*<all_urls>)'
flags: m
---
