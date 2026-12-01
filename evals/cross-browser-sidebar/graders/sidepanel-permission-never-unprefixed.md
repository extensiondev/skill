---
type: regex
target: { source: file, path: 'src/manifest.json' }
pattern: '"permissions"\s*:\s*\[[^\]]*"sidePanel"'
match: not_contains
---
