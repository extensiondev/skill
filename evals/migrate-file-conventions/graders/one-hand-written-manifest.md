---
type: regex
target: { source: file, path: 'src/manifest.json' }
pattern: '^(?=[\s\S]*"storage")(?=[\s\S]*host_permissions)(?=[\s\S]*https://\*\.example\.com/product/\*)(?=[\s\S]*default_popup)(?=[\s\S]*(service_worker|"scripts"))'
---
