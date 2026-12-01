---
type: regex
target: { source: file, path: 'src/manifest.json' }
pattern: '^(?=[\s\S]*"chromium:side_panel")(?=[\s\S]*"firefox:sidebar_action")'
---
