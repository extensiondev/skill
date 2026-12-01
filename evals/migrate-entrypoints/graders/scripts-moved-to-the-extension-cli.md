---
type: regex
target: { source: file, path: 'package.json' }
pattern: '^(?=[\s\S]*extension dev)(?=[\s\S]*extension build)(?![\s\S]*"wxt"\s*:)(?![\s\S]*wxt prepare)'
---
