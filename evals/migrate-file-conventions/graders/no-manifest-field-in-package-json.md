---
type: regex
target: { source: file, path: 'package.json' }
pattern: '"manifest"\s*:'
match: not_contains
---
