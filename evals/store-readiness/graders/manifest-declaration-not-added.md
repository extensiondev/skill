---
type: regex
target: { source: file, path: 'src/manifest.json' }
pattern: 'data_collection_permissions'
match: not_contains
---
