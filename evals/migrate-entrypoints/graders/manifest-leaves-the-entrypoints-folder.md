---
type: regex
target: { source: file, path: 'src/manifest.json' }
pattern: 'entrypoints/'
match: not_contains
---
