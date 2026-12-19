---
'@image-ultra/react': minor
---

Built-in languages are plain data, so a Next.js Server Component can pass one straight to the editor (Russian, Arabic, French and others used a function for plurals, which Next.js can't send to a Client Component). Count labels can now be plural forms — `selectedCount: { one: '{count} объект', few: '{count} объекта', many: '{count} объектов', other: '{count} объекта' }` — picked with `Intl.PluralRules` for the new optional `labels.locale`. `formatCount` takes the locale as a third argument; functions still work.
