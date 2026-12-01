---
type: regex
target: { source: file, path: 'src/manifest.json' }
pattern: '^(?=[\s\S]*"Link Highlighter")(?=[\s\S]*"storage")(?=[\s\S]*\*://\*\.example\.com/\*)(?=[\s\S]*default_popup)(?=[\s\S]*(service_worker|"scripts"))'
---
