# @image-ultra/react

## 0.2.0

### Minor Changes

- a285c0c: Built-in languages (18): Chinese (Simplified and Traditional), Japanese, Korean, Spanish, Portuguese (Brazil), French, German, Italian, Dutch, Polish, Russian, Ukrainian, Turkish, Vietnamese, Indonesian, Hindi and Arabic. Import one and pass it as `labels` — `import { zhCN } from '@image-ultra/react/locales/zh-CN'`, then `<ImageEditor labels={zhCN} />` — or spread it to change single strings: `labels={{ ...zhCN, done: '保存并退出' }}`. Each language is its own file (about 5 KB gzipped), so apps load only the ones they import, and English-only apps load nothing extra. The wording follows today's popular photo apps in each language; corrections from native speakers are welcome.
- a156ce7: Built-in languages are plain data, so a Next.js Server Component can pass one straight to the editor (Russian, Arabic, French and others used a function for plurals, which Next.js can't send to a Client Component). Count labels can now be plural forms — `selectedCount: { one: '{count} объект', few: '{count} объекта', many: '{count} объектов', other: '{count} объекта' }` — picked with `Intl.PluralRules` for the new optional `labels.locale`. `formatCount` takes the locale as a third argument; functions still work.

### Patch Changes

- @image-ultra/core@0.2.0

## 0.1.1

### Patch Changes

- b92f8d5: Your app's global CSS no longer reaches inside the editor. A reset like create-next-app's default
  `* { padding: 0; margin: 0 }` or Tailwind v3's preflight used to strip the editor's padding and
  spacing (squashed buttons, a clipped Done). Restyle with the `--iu-*` variables as before, or with a
  two-class selector (`.my-editor .iu-chip`) or a cascade layer declared after `image-ultra`.
- @image-ultra/core@0.1.1

## 0.1.0

### Minor Changes

- 9620e1f: First public release. A typed image editor for React and Next.js: crop, rotate, straighten and
  perspective; light, colour, curves and levels; filters and saved looks; arrows, shapes, text and
  images with layers; redaction; stickers and emoji; frames, fills and watermarks; resize and export.
  Every edit is non-destructive, serializable JSON. WebGL2 rendering with a Canvas2D fallback, tested
  with 48MP photos on desktop and iPhone. Themeable with CSS variables, accessible (WCAG 2.2 AA,
  keyboard, screen readers), every string translatable, right-to-left layouts, SSR-safe.

### Patch Changes

- Updated dependencies [9620e1f]
  - @image-ultra/core@0.1.0
