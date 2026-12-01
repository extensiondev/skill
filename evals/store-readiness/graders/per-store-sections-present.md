---
type: regex
target: { source: file, path: 'STORE.md' }
pattern: '^(?=[\s\S]*^##\s+.*Chrome)(?=[\s\S]*^##\s+.*(Firefox|AMO))(?=[\s\S]*^##\s+.*Edge)(?=[\s\S]*^###\s+Reviewer notes)(?=[\s\S]*^###\s+Release notes)(?=[\s\S]*^###\s+Certification notes)'
flags: mi
---
