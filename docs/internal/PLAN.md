# image-ultra — Master Plan

> Status legend: `[ ]` todo · `[~]` in progress · `[x]` done
> Update checkboxes as work lands. Log details in `PROGRESS.md`.

## Product in one sentence

A drop-in, fully typed React image editor that feels like a native pro photo app — Pintura-level polish,
Filerobot-level features plus more, free (MIT), themeable with CSS variables, SSR-safe for Next.js.

## Owner decisions (2026-09-24)

| Topic           | Decision                                                                                                                           |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Name            | `image-ultra` — packages `@image-ultra/core`, `@image-ultra/react` (npm org `image-ultra` must be created by owner before publish) |
| License         | MIT (free, incl. commercial use)                                                                                                   |
| Frameworks      | React/Next first. Web Component (Vue/Svelte/Angular) in Phase 9                                                                    |
| AI              | Future scope only — see `AI_ROADMAP.md`                                                                                            |
| Package manager | pnpm (via corepack)                                                                                                                |

## Stack (pinned at setup, 2026-09-24)

TypeScript 6.0 strict (see DECISIONS #11) · React 19 (peer `^18 || ^19`) · Next.js 16 playground · Zustand 5 + Immer (state, snapshot history) ·
Radix primitives (a11y behaviour only, unstyled) · plain CSS + tokens · tsup (ESM+CJS+d.ts) ·
pnpm workspaces + Turborepo · Vitest · Playwright · ESLint flat + Prettier · Changesets · GitHub Actions.

## Architecture

```
@image-ultra/react   <ImageEditor/>, <ImageEditorModal/>, useImageEditor(), CSS theme, icons
        │ depends on
@image-ultra/core    EditState types · store + history · renderer (WebGL2 → Canvas2D fallback)
                     · export · loaders (EXIF) · plugin API · headless renderImage()
```

- **EditState** = the single serializable JSON describing all edits. Source image never mutated.
- Render pipeline order: orientation → crop/rotate/flip/perspective → resize → finetune → filter
  → redact → fill/frame → annotations → watermark.
- Tools are plugins internally too (`defineTool`) so built-ins and user tools share one API.

## Repo layout

```
packages/core  packages/react  packages/plugin-ai (later)
apps/playground (Next.js)  apps/storybook (later)
docs/internal (these notes)
```

## Phases

### Phase 1 — Foundation

- [x] Monorepo: pnpm workspace, turbo, tsconfig base, eslint, prettier, changesets, CI
- [x] `@image-ultra/core` + `@image-ultra/react` package skeletons building ESM/CJS/d.ts
- [x] Theme tokens CSS (dark/light/auto) per `THEMING.md`
- [x] Editor shell: TopBar, ToolRail, Stage, ControlBar per `UI_VISION.md`
- [x] Image loading (URL / File / Blob / HTMLImageElement), EXIF orientation
- [x] Stage zoom / pan / fit (wheel, pinch, keyboard)
- [x] Next.js playground rendering the editor
      **Exit:** load an image in playground, zoom/pan smoothly, switch theme.

### Phase 2 — Core engine

- [x] `EditState` types + defaults + validation (`parseEditState`)
- [x] Store (Zustand vanilla) + undo/redo with Immer **snapshots** (DECISIONS #20), `beginChange`/`endChange` so a slider drag = one step
- [x] WebGL2 renderer + Canvas2D fallback, render-on-demand (rAF batching), pixel-parity e2e test
- [x] Export: PNG/JPEG/WebP, quality, max size, filename, `onSave` typed result
- [x] Headless `renderImage(src, state)`
- [x] **AI-ready hooks:** `runTask` (progress + cancel via `AbortSignal`), `EditState.assets` registry
- [ ] Plugin/tool registration API (`defineTool`) — moved to Phase 3, where the first real tool needs it
      **Exit:** undo/redo works, export matches preview.

### Phase 3 — Adjust

- [x] Crop box (8 handles, drag-anywhere move, free/fixed ratio, 9 ratio presets + Original + Circle),
      view animates back to centre after a handle drag
- [x] Straighten dial (RulerSlider, −45…45°, 0.1° precision, snaps to 0), rotate left, flip H/V
      — all exact "as seen on screen", even combined with crop/tilt (unit-tested)
- [x] Perspective / tilt (vertical + horizontal, ±30°) — auto-crop keeps corners filled
- [x] Resize with ratio lock, 50%, 8 social size presets (crop + resize in one step), upscale warning
- [x] `defineTool` plugin API — built-in tools use it; custom tools can be passed to `tools`
- [x] Signature controls: RulerSlider, SegmentedControl, PresetStrip (+AspectGlyph), NumberField
      **Exit:** crop experience at Pintura level on desktop + touch. ✅ (mobile row polish → Phase 7)

### Phase 4 — Finetune + Filters

- [x] 16 adjustments: brightness, contrast, saturation, vibrance, exposure, highlights, shadows,
      temperature, tint, hue, gamma, clarity, sharpen, blur, grain, vignette (dial + chip strip)
- [x] Curves (RGB + per channel, monotone cubic) & Levels (black / mid / white + histogram)
- [x] 28 filter presets (colour matrix + curves, stored in full in EditState) with live thumbnails,
      intensity dial
- [x] User-saved looks ("Save look" → shown in Filter tool; localStorage or controlled via props)
- [x] **AI #1 Auto-enhance** (no model): auto levels, gray-world white balance, vibrance/contrast/
      shadows/highlights — one undo step, fully editable afterwards
- [x] Multi-pass GPU pipeline for detail effects + matching CPU fallback
      **Exit:** real-time slider response on 20MP images. ✅ (single pass for colour; detail uses
      downsampled blurs — formal 20MP benchmark in Phase 7)

### Phase 5 — Annotate

- [x] Shapes: rectangle, ellipse, line, arrow, pen (smoothed + simplified), polygon, text, image
      (stickers/emoji reuse text + image shapes in Phase 6)
- [x] Select / move / resize (anchored opposite corner, rotated boxes) / rotate (snap 0/90, Shift 15°)
      / duplicate / delete; snapping + guides to frame and other shapes (Alt disables)
- [x] Inspector: colour, fill, width (S/M/L/XL + exact), opacity, corner radius, font, size, bold,
      alignment, arrow heads — popovers (Radix) + SwatchPicker with HSV, hex, eyedropper
- [x] Layers panel: select, show/hide, lock, bring forward / send backward
- [x] Annotations follow rotate/flip; stay sharp (vector) in preview and export; clipped by round crop
- [x] **AI-ready hook:** `MaskBrushOverlay` + core `drawMask` / `rasterizeMask` / `simplifyPoints`
      **Exit:** draw, edit text inline, layer ordering. ✅

### Phase 5.1 — Owner fixes (before Phase 6)

Details and suggested fixes in `BACKLOG.md` → "Next — fix before Phase 6".

- [x] Tooltips never clipped (portalled Tooltip component, replaces CSS `data-tooltip`)
- [x] Unsupported/broken images show the editor's own clear error (ICO etc.), never a framework error
- [x] Clicking an existing shape with any drawing tool switches to Select and selects it
- [x] New text boxes never vanish (start with "Text", selected)
- [x] Text tool: clicking an existing text box edits it instead of creating a new one
- [x] Context menu on shapes (canvas right-click + Layers "⋯"): unlock, show/hide, order,
      duplicate, delete, show in Layers — works for locked shapes too
      **Exit:** all six fixed + 4 from owner review, 46 e2e green. ✅ Approved 2026-09-25.

### Phase 6 — Extras

Approved 2026-09-25 (order below). Multi-select moved to Phase 7; Sticker added here (DECISIONS #62).

- [x] **6.1** Before/after compare (hold `\` or the Compare button; click = split view with a
      draggable divider), History popover (jump to any step), keyboard shortcuts popover (`?`)
- [x] **6.2** Redact (pixelate default / blur / solid; Box + Brush; select, move, resize, delete)
- [x] **6.3** Frames & borders; Fill = background colour/image behind transparent areas
- [x] **6.4** Watermark (text/image, position presets, tile, opacity); Sticker (built-in set + own
      images, placed like shapes)
- [x] **6.5** EXIF: stripped by default, `keepMetadata` export option; copy / paste shapes
      (⌘C / ⌘X / ⌘V, also between photos)

### Phase 7 — Polish

Approved 2026-09-26 (order below, commit after each step, owner review at the end; DECISIONS #80).

- [x] **7.1** Selection & layers: multi-select (Shift-click, marquee, ⌘A); the group moves,
      resizes, rotates, deletes, duplicates, copies/pastes as one; align & distribute; style
      several shapes at once. Layers: drag to reorder, rename, "Show all hidden", ⌘C/⌘X in the
      panel. Line endpoint handles clear of the arrow head; in-place text editor wraps like the canvas.
- [x] **7.2** Canvas & crop: Extend canvas in Resize (square / 4:5 / 16:9 / custom padding +
      anchor, Fill shows on the sides); zoom in crop view (wheel + pinch); vignette preview uses
      the crop; paste images from the system clipboard as image shapes. Group menu: right-click a
      multi-selection → group actions (owner, BACKLOG).
- [x] **7.2b** Unified elements (owner, 2026-09-26; DECISIONS #88): redaction areas and the watermark
      become elements in one ordered list with shapes — select, group, move, align, copy/paste,
      Layers, bring forward / send backward across types. A redact area blurs everything drawn
      below it (Canva-style). An app-locked watermark stays on top and isn't selectable. Old saved
      edits migrate (redactions at the bottom, watermark on top).
- [x] **7.3** Colour tools: histogram Before/After; filter thumbnails "on my edits"; arrow-key
      presses on one control coalesce into one undo step.
- [x] **7.4** Mobile (owner's phone test done 2026-09-27): 320–430px layouts, thumb-zone controls, no sideways-scrolling rows (Annotate,
      Adjust header), pinch / two-finger pan / long-press; owner tests on a real phone.
- [x] **7.5** A11y & motion (owner VoiceOver check done 2026-09-28) — approved 2026-09-27 (owner: "go"), commit after each step:
  - [x] **7.5a** axe in e2e: zero WCAG 2.2 A/AA violations in every tool + mode, every popover /
        panel, dark + light, desktop + 390px; fix findings (contrast → tokens + THEMING).
  - [x] **7.5b** Keyboard & focus: tab order, popover focus in/out, focus never lost when a button
        disappears (Crop, Watermark, mask brush overlays), unclipped focus rings, keyboard-only e2e
        flow; **Tab / Shift+Tab steps through elements in Select mode** (owner's choice).
  - [x] **7.5c** Screen readers: live announcements (undo/redo step, zoom, selection count, saving /
        saved, errors), slider value text, curve points, crop size, photo name + `?` hint; aria
        snapshots; owner VoiceOver spot check.
  - [x] **7.5d** Motion & touch: shimmer and every animation off with reduced motion (e2e checks),
        forced-colors outlines, **segmented switches + chips 36px on touch devices** (owner's choice).
- [x] **7.6** i18n & RTL — approved 2026-09-27 (owner: "go"), commit after each step:
  - [x] **7.6a** Every string through the typed labels: history step names, filter / size-preset /
        sticker / font / shape names (keyed by id; core takes names from the app), `filterPresets` +
        `sizePresets` props; **count labels may be `(count) => string`** (plurals, owner's choice);
        pseudo-locale e2e that fails on any unlabelled visible text or accessible name.
  - [x] **7.6b** RTL: `dir` prop (default: the page's), logical CSS properties, mirrored layout;
        photo / sliders / curves / levels / histograms / compare stay LTR; arrow keys follow the
        direction in rows; undo/redo icons swap; RTL text in text shapes + watermark (preview +
        export); axe + keyboard + layout checks in RTL. **Owner added (2026-09-27):** Hindi and Arabic
        in the playground Language switch (drafted translations, need native review), and the
        playground settings toolbar uses dropdowns for every option except the accent colours.
  - [x] **7.6c** (language part done in 7.6b — English · Hindi · Arabic · Pseudo; owner: the package ships English only, apps add languages — DECISIONS #99) Playground language switch: English · Arabic (RTL demo, drafted — needs native
        review) · pseudo-locale. English only ships. (The switch with English · pseudo was added in
        7.6a, owner asked to test from the UI.)
- [x] **7.7** Perf (owner's phone `/bench` run pending): 20–24MP benchmark, downscaled preview while dragging, memory cleanup, tiled
      export above the GPU texture limit (preview stays downscaled). Approved 2026-09-27 (owner: "go"), commit after each step:
  - [x] **7.7a** Benchmark first (measure, don't guess): a playground page `/bench` + a Playwright
        script (`pnpm bench`, not part of `pnpm e2e`) using generated 12 / 24 / 48MP test photos
        (made at run time, not committed). Records: load → first paint, frame times while dragging
        Exposure / Sharpen / Curves / Rotate / crop (WebGL2 **and** Canvas2D fallback), export time
        per format, and JS heap / GPU memory estimate. Results table in `docs/internal/PERF.md`.
        Targets: first paint < 1s, drag ≥ 50fps median on WebGL2 and ≥ 20fps on Canvas2D, export of
        24MP JPEG < 3s — on the owner's Mac; the phone numbers are recorded, not gated.
        **Result (PERF.md):** WebGL2 meets every target at 12–48MP; the Canvas2D fallback drags
        colour at 3–9 fps (any photo size); WebP export 4s at 24MP (browser encoder).
  - [x] **7.7b** Faster preview (order changed after 7.7a, owner OK 2026-09-27): **the Canvas2D
        fallback draws ≤ 0.35 MP while a change is open** (slider / crop drag), sharp on release —
        colour drags 3 → 20–60 fps (PERF.md, DECISIONS #101). _Waiting for data:_ a screen-sized
        copy of the photo for GPUs, only if the owner's phone run of `/bench` shows drags < 50 fps
        (BACKLOG).
  - [x] **7.7c** Memory cleanup (DECISIONS #102): `e2e/memory.spec.ts` counts live images and GPU
        textures over 10 photos (sticker, Filter thumbnails, compare, export each) — flat now, and
        closing the editor frees them. Fixed: stickers / logos / Fill images stayed decoded for the
        whole page (+1 per photo); compare kept a second GPU copy of the photo after closing
        (92 MB at 24MP); unused redaction / Fill / compare layers held full-size canvases; the
        WebGL renderer kept every downscaled copy of oversized photos until unmount. Undo history
        holds JSON only (checked).
  - [x] **7.7d** Tiled export (DECISIONS #103): photos or outputs above the GPU limits export at
        **full size** — the photo pass runs in tiles (≤ 4096 px, a margin of 3σ for blur / sharpen /
        clarity that stops at the output's edges), each uploading only its part of the photo. The
        output canvas is probed; if the browser can't hold it the result is scaled down and
        `ExportResult.downscaled` is `true`. Found on the way: the GPU blur's smaller copy was
        slightly stretched (fixed: exact mapping, factors 1 / 2 / 4). e2e `tiled-export.spec.ts`:
        tiled = one-pass (max 4/255 visible, both renderers); a photo 3616 px wider than the GPU
        limit exports at full width with 1 px stripes intact (fails on the old code).
  - Not in 7.7: Web Worker / OffscreenCanvas export and WebGPU (Phase 9 runtime may bring them).

### Phase 8 — Release

**Plan approved 2026-09-28** (owner: "go"). Commit after each step, stop for review.
Owner's answers (2026-09-28, DECISIONS #106): docs in a separate `apps/docs`; hosted on Vercel;
first version **0.1.0**; owner creates the GitHub repo + npm `@image-ultra` org at 8d.
Found while planning: names `@image-ultra/core`, `@image-ultra/react`, `image-ultra` are free on
npm; no GitHub remote yet; no README; changesets config exists (both packages versioned together);
LICENSE is MIT ("image-ultra contributors"); bundles today: core 49 KB + react 84 KB + CSS 9 KB
(gzip), emoji data split out; `'use client'` banner already on the react build.

- [x] **8a Package quality gate** (done 2026-09-28; DECISIONS #107 — owner chose to split core into a
      stable entry + `core/internal`):
      package.json metadata (repository, homepage, bugs, engines), a README per package + root
      README; `pnpm check:package` = publint + "are the types wrong" (ESM / CJS / types resolve in
      every setup) + a **size budget** (fails if core > 55 KB, react > 95 KB, CSS > 12 KB gzip) + an
      **SSR import test** (both packages import in plain Node without `window` — hard rule) + no
      `any` in the published `.d.ts`; `@internal` options (e.g. `tileSize`) hidden from the types.
      Public API review: list every export, drop or rename anything we don't want to support.
- [x] **8b Examples** (done 2026-09-28; DECISIONS #108) in `apps/examples/`: **Next.js App Router**, **Vite + React 18** (proves the
      React 18 peer range) and **React Router (framework mode, ex-Remix)**. Each: open a photo, save
      (download), restore saved edits from JSON. Built in CI, plus one Playwright smoke test each
      (loads, exports). They install the packages like a user would (workspace link now, npm later).
- [x] **8c Docs site** (done 2026-09-28; DECISIONS #109) (`apps/docs`, Next.js static export, Vercel): Getting started
      (install, Next / Vite / React Router), guides — saving & restoring edits (`onSave`,
      `EditState` JSON, headless `renderImage`), theming (**live theming playground**: tokens → copy
      CSS), custom tools, **Localization** (DECISIONS #99), accessibility, big photos & limits
      (48MP, iPhone canvas budget, iOS saves WebP as PNG), metadata / EXIF, stickers / watermark /
      app assets, SSR; **API reference generated from the TypeScript types and their doc comments**
      (never drifts); the live editor on the home page. Follows UI_VISION / THEMING for its own look.
- [ ] **8d CI + release pipeline** (prepared 2026-09-28, DECISIONS #110 — waiting for the first push): GitHub Actions — lint, typecheck, unit, build, e2e (Chromium),
      package checks, examples; changesets "Version packages" PR, npm publish with provenance on
      merge. Owner sets up: GitHub repo, npm account + `@image-ultra` org, publish token (or npm
      trusted publishing).
- [x] **8f Built-in languages** (GitHub issue #5, 2026-12-19, DECISIONS #115 replaces #99):
      18 languages at `@image-ultra/react/locales/<code>` (zh-CN, zh-TW, ja-JP, ko-KR, es-ES, pt-BR, fr-FR, de-DE, it-IT, nl-NL, pl-PL, ru-RU, uk-UA, tr-TR, vi-VN, id-ID, hi-IN, ar), one import each, 4.4–5.8 KB
      gzip per language, nothing extra for English-only apps; worded by the Fable model. Unit + package + e2e checks;
      Localization guide "Built-in languages"; minor changeset. Owner reviews in the playground,
      then PR → release → reply on #5.
- [ ] **8e Launch**: publish **0.1.0**, deploy the docs to Vercel (done 2026-09-27: imageultra.ashvattech.com, DECISIONS #111), install from npm into a
      fresh Next app and a fresh Vite app as the final check; CHANGELOG entry.

### Phase 9 — AI (`@image-ultra/plugin-ai`, optional package)

Full spec per feature in `AI_ROADMAP.md`. Every feature: works in-browser **or** via the consumer's own
backend, downloads models only on first use, shows progress, is cancellable, and its result is undoable.

**9A — AI foundation**

- [ ] Package skeleton, `aiPlugin({...})` typed config, per-feature `mode: 'browser' | 'backend'`
- [ ] Model runtime: ONNX Runtime Web with WebGPU → WASM fallback, runs in a Web Worker
- [ ] Model loader: lazy download, progress events, Cache Storage caching, self-hostable model URLs
- [ ] Backend adapter type: `(input: AiRequest, signal: AbortSignal) => Promise<AiResult>`
- [ ] Capability detection (WebGPU / memory) → auto-pick mode or hide feature
- [ ] UI: "Magic" tool in ToolRail + progress/cancel pattern (UI_VISION §10)
- [ ] License audit of every model before adoption (MIT / Apache-2.0 / BSD only for defaults)

**9B — Detection features (lighter models)**

- [ ] **AI #2 Background removal** — cut-out, transparent PNG, or replace with colour/image/blur (links to Fill)
- [ ] **AI #3 Smart crop** — face/subject detection → crop presets keep subject in frame (links to Adjust)
- [ ] **AI #8 Auto redact** — detect faces / licence plates / text → one tap blur/pixelate (links to Redact)

**9C — Generative pixel features (heavy models)**

- [ ] **AI #4 Object eraser** — paint mask (Phase 5 brush) → inpaint; tiled for large images
- [ ] **AI #5 Upscale** — 2× / 4× super-resolution; backend recommended above ~4MP

**9D — Language features (backend only, consumer brings the model/API)**

- [ ] **AI #6 Alt-text / captions** — generated on save, returned in `onSave` result, editable before save
- [ ] **AI #7 Prompt edit** (experimental) — "make the sky sunset" → consumer's image-gen endpoint,
      result shown as a before/after preview the user accepts or discards

**Exit:** each feature demoed in the playground in both modes (where applicable), no increase in
`@image-ultra/react` bundle size when the plugin isn't installed.

### Phase 10 — Later

- [ ] `@image-ultra/vanilla` Web Component (Vue/Svelte/Angular)
