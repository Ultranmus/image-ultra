---
'@image-ultra/react': minor
---

Built-in languages (18): Chinese (Simplified and Traditional), Japanese, Korean, Spanish, Portuguese (Brazil), French, German, Italian, Dutch, Polish, Russian, Ukrainian, Turkish, Vietnamese, Indonesian, Hindi and Arabic. Import one and pass it as `labels` — `import { zhCN } from '@image-ultra/react/locales/zh-CN'`, then `<ImageEditor labels={zhCN} />` — or spread it to change single strings: `labels={{ ...zhCN, done: '保存并退出' }}`. Each language is its own file (about 5 KB gzipped), so apps load only the ones they import, and English-only apps load nothing extra. The wording follows today's popular photo apps in each language; corrections from native speakers are welcome.
