<div align="center">

<img src=".github/assets/logo.png" alt="Picsmith logo" width="96" height="96" />

# Picsmith

**English** · [Tiếng Việt](README.vi.md)

**Free image and PDF tools that run in your browser.**<br />
Your files are processed on your device and never uploaded to a server.

[![CI](https://github.com/Lolisuki18/image-tools/actions/workflows/ci.yml/badge.svg)](https://github.com/Lolisuki18/image-tools/actions/workflows/ci.yml)
[![License: AGPL-3.0](https://img.shields.io/badge/license-AGPL--3.0-2563eb)](LICENSE)
![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)
![React 19](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript 5](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?logo=tailwindcss&logoColor=white)

[**Try it**](https://image.ninhhub.id.vn/en) · [Tools](#tools) · [Run locally](#getting-started) · [Structure](#project-structure) · [Technical notes](#technical-notes)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/home-en-dark.jpg" />
  <img src=".github/assets/home-en-light.jpg" alt="Picsmith home page" width="880" />
</picture>

</div>

## Highlights

- 🔐 **Files stay on your device.** Images and PDFs are read, processed, and saved right in the browser.
- 🧠 **AI runs locally.** Background removal, object removal, upscaling, and text recognition use ONNX Runtime, Tesseract, and WebAssembly.
- 🇻🇳 **Made with Vietnamese paperwork in mind.** VietQR codes, ID photos, document scanning, and redacting ID numbers in PDFs.
- 📴 **Many tools work offline** after the first visit, and the site can be installed as an app.
- 💾 **Drafts are saved** on your device for up to 24 hours while you work.
- 🌗 **Vietnamese and English**, light and dark themes, automated accessibility checks with axe.
- 🙅 **No account, no ads, no tracking.**

> [!NOTE]
> The tools that separate a subject from its background (background removal, background blur, ID photos) download their model from IMG.LY's CDN the first time. That server sees your IP address but never receives your image.

<table>
  <tr>
    <td width="50%"><img src=".github/assets/merge-pdf-en.jpg" alt="Merge PDF tool with four pages that can be reordered, rotated, and deleted" /></td>
    <td width="50%"><img src=".github/assets/redact-pdf-en.jpg" alt="Redact PDF tool automatically blacking out an ID number, email, and phone number in a sample PDF" /></td>
  </tr>
  <tr>
    <td align="center"><strong>Merge PDF</strong>: reorder, rotate, and delete pages</td>
    <td align="center"><strong>Redact PDF</strong>: finds ID numbers and emails for you</td>
  </tr>
</table>

## Tools

| Group                  | Tools                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 📄 **PDF & documents** | [Merge PDF](src/app/en/merge-pdf/page.tsx) · [Images to PDF](src/app/en/images-to-pdf/page.tsx) · [PDF to Images](src/app/en/pdf-to-images/page.tsx) · [Organize PDF](src/app/en/organize-pdf/page.tsx) · [Rotate PDF](src/app/en/rotate-pdf/page.tsx) · [Split PDF](src/app/en/split-pdf/page.tsx) · [Crop PDF](src/app/en/crop-pdf/page.tsx) · [PDF Page Numbers](src/app/en/pdf-page-numbers/page.tsx) · [Watermark PDF](src/app/en/watermark-pdf/page.tsx) · [Sign PDF](src/app/en/sign-pdf/page.tsx) · [PDF to Markdown](src/app/en/pdf-to-markdown/page.tsx) · [OCR PDF](src/app/en/ocr-pdf/page.tsx) · [Compress PDF](src/app/en/compress-pdf/page.tsx) · [Remove Blank PDF Pages](src/app/en/remove-blank-pdf-pages/page.tsx) · [Extract Images from PDF](src/app/en/extract-pdf-images/page.tsx) · [Fill & Type on PDF](src/app/en/edit-pdf/page.tsx) · [PDF Password](src/app/en/protect-pdf/page.tsx) · [Scan Document](src/app/en/scan-document/page.tsx) · [Redact PDF](src/app/en/redact-pdf/page.tsx) |
| 🖼️ **Images**          | [Compress Image](src/app/en/compress-image/page.tsx) · [Convert Image Format](src/app/en/convert-image-format/page.tsx) · [Crop & Resize Image](src/app/en/crop-resize-image/page.tsx) · [Watermark Image](src/app/en/watermark-image/page.tsx) · [Crop Circle Avatar](src/app/en/crop-circle-avatar/page.tsx) · [Screenshot Frame](src/app/en/screenshot-frame/page.tsx) · [Image Grid Splitter](src/app/en/image-grid-splitter/page.tsx) · [Photo Collage](src/app/en/photo-collage/page.tsx)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ✨ **AI**              | [Remove Background](src/app/en/remove-background/page.tsx) · [Extract Text (OCR)](src/app/en/extract-text-ocr/page.tsx) · [Blur Background](src/app/en/blur-background/page.tsx) · [Remove Logo / Object (AI)](src/app/en/remove-logo/page.tsx) · [AI Sharpen & Upscale](src/app/en/upscale-image/page.tsx) · [ID Photo Maker](src/app/en/id-photo-maker/page.tsx)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 🧰 **Utilities**       | [QR Code Generator](src/app/en/qr-code-generator/page.tsx) · [Extract Color Palette](src/app/en/extract-color-palette/page.tsx) · [Remove Image Metadata (EXIF)](src/app/en/remove-image-metadata/page.tsx) · [Blur / Censor Image](src/app/en/blur-censor-image/page.tsx) · [Image Pipeline Builder](src/app/en/image-pipeline-builder/page.tsx) · [ID Photo Kit](src/app/en/id-photo-kit/page.tsx) · [Favicon Generator](src/app/en/favicon-generator/page.tsx)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |

The source list is in [`src/lib/tools.ts`](src/lib/tools.ts).

## Getting started

You need [Node.js](https://nodejs.org) 22 (the version used in CI).

```bash
git clone https://github.com/Lolisuki18/image-tools.git
cd image-tools
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

`NEXT_PUBLIC_*` variables are exposed to the browser, so **never put secrets** in them. See [`.env.example`](.env.example) for a template.

| Variable                                                                                                 | Required              | Purpose                                                                                                                                          |
| -------------------------------------------------------------------------------------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL`                                                                                   | For production builds | Official domain for canonical URLs, the sitemap, and share images. On Vercel, set it for the Production environment; previews use their own URL. |
| `NEXT_PUBLIC_SOURCE_URL`                                                                                 | No                    | Public repository URL. Shows a source code link in the footer.                                                                                   |
| `NEXT_PUBLIC_DONATE_BANK_ID`<br />`NEXT_PUBLIC_DONATE_ACCOUNT_NO`<br />`NEXT_PUBLIC_DONATE_ACCOUNT_NAME` | No                    | VietQR details for the donate button. Leave all three empty to hide it.                                                                          |
| `CSP_ENFORCE`                                                                                            | No                    | Set to `0` before building to make the CSP report violations without blocking them.                                                              |

## Common commands

| Command             | What it does                                                           |
| ------------------- | ---------------------------------------------------------------------- |
| `npm run dev`       | Start the development server                                           |
| `npm run build`     | Build for production                                                   |
| `npm run start`     | Serve the production build                                             |
| `npm run lint`      | Run ESLint                                                             |
| `npm run typecheck` | Generate Next.js types, then run `tsc`                                 |
| `npm run format`    | Format with Prettier (`format:check` only checks)                      |
| `npm test`          | Run unit tests with Vitest (`test:watch` keeps running)                |
| `npm run test:e2e`  | Run browser tests with Playwright. **Build first**; Chrome is required |

`dev` and `build` copy these files from `node_modules` to `public/` (not committed):

- `pdfjs/`: worker, wasm, and fonts from `pdfjs-dist`
- `tesseract/`: worker, core, and English and Vietnamese language data
- `onnx/`: wasm runtime from `onnxruntime-web`
- `vendor/`: `browser-image-compression` for its Web Worker (the library loads it from a CDN by default) and the face detection model from `@vladmandic/face-api`
- `third-party-licenses.txt`: licenses of the libraries used

## Project structure

```
src/
├── app/          Routes, one folder per tool; English pages in app/en
├── components/   UI for each tool
├── hooks/        Shared hooks (locale, shortcuts, unsaved-work warning...)
├── lib/          Image logic, pdf/, qr/, ai/, SEO, tool list
└── fonts/        Fonts (Latin and Vietnamese only)
public/
├── models/       AI models (migan, upscale)
└── sw.js         Service worker: offline support and shared files
e2e/              Playwright tests, run against the production build
scripts/          Scripts that run before dev and build
```

Each tool follows `XxxPageContent` → `XxxTool` (→ `XxxToolClient`), with its logic in a `useXxx` hook.

## Technical notes

> [!IMPORTANT]
> This Next.js version has many changes. Read [AGENTS.md](AGENTS.md) and the docs in `node_modules/next/dist/docs/` before changing related code.

<details>
<summary><strong>🌐 Languages and content</strong></summary>

- **Languages:** the URL decides the language: `/merge-pdf` is Vietnamese, `/en/merge-pdf` is English ([`localePath.ts`](src/lib/localePath.ts)). Vietnamese and English strings live inside each component; internal links use [`LocaleLink`](src/components/ui/LocaleLink.tsx) or `localizedPath()`. **When adding a tool, also add `src/app/en/<slug>/page.tsx`** (its English metadata comes from `tools.ts`). `localStorage` only remembers the choice so the next visit opens `/en` directly.
- **New tool pages** use [`ToolPageShell`](src/components/tools/ToolPageShell.tsx): declare the content in both languages and pass in the tool component.
- **Guides:** add an entry to [`guides.ts`](src/lib/guides.ts) to get both language pages, sitemap entries, and links from related tools.

</details>

<details>
<summary><strong>📦 Storage, caching, and offline use</strong></summary>

- **Drafts:** when a tool calls `useUnsavedWarning(active)`, the file and state (`useCarry`) are saved to IndexedDB while work is in progress ([`draft.ts`](src/lib/draft.ts)). Drafts expire after 24 hours and are deleted once the result is downloaded.
- **Caching:** `next.config.ts` sets a 7-day `Cache-Control` for `/models`, `/onnx`, `/tesseract`, `/pdfjs`, `/fonts`, and `/vendor`. If you replace a model file, rename it.
- **Offline (service worker):** [`public/sw.js`](public/sw.js) is cache-first for heavy assets (`/models`, `/onnx`, `/tesseract`, `/pdfjs`, `/fonts`, `/vendor`) and `/_next/static`, and network-first with a cache fallback for HTML pages. It never caches `/api/*`. Model and WASM file names have no hash, so **whenever you replace one, bump `HEAVY_CACHE` (v1 → v2)** in `sw.js`. The service worker is registered in production only (development removes it and its old caches). Background removal (`@imgly/background-removal`) still downloads its model from the library's CDN the first time, so it isn't fully offline.
- **Web Share Target:** the service worker intercepts `POST /api/share-target`, saves the files to IndexedDB, and redirects to `/?shared=1`. The IndexedDB schema in `sw.js` must match `src/lib/idb.ts`. The `src/app/api/share-target` route is only a fallback for when the service worker isn't active yet.

</details>

<details>
<summary><strong>🔒 Security</strong></summary>

- **CSP:** [`src/lib/csp.ts`](src/lib/csp.ts) generates the `Content-Security-Policy`, which is enforced in production. Set `CSP_ENFORCE=0` **before building** to switch temporarily to Report-Only (violations are only logged to the console). Pages are static, so hydration scripts need `unsafe-inline` (nonces aren't possible); the background removal library needs `unsafe-eval`. E2E tests catch every `securitypolicyviolation` event, so they fail if you add an external service without declaring it.
- **PDF passwords** ([`src/lib/pdf/password.ts`](src/lib/pdf/password.ts)) use `@cantoo/pdf-lib` because the original `pdf-lib` can't encrypt. Only that tool loads it.

</details>

<details>
<summary><strong>🧠 AI and file processing</strong></summary>

- **ONNX inference (upscaling, logo removal)** runs in a Web Worker ([`src/lib/ai/onnx.worker.ts`](src/lib/ai/onnx.worker.ts)) to keep the UI responsive. If the worker can't be created, it falls back to the main thread ([`onnxClient.ts`](src/lib/ai/onnxClient.ts)). Image compression, OCR, and pdf.js already run in their libraries' own workers.
- **Tiled AI upscaling:** [`src/lib/upscaleTiles.ts`](src/lib/upscaleTiles.ts) splits the image (longest side up to 1024px) into 256px tiles with a 16px overlap, runs the model on each tile, and stitches them onto the output canvas. This lowers peak memory and allows a progress bar.
- **HEIC/HEIF (iPhone photos):** decoded to PNG with `heic-to` (libheif WASM, loaded only when a HEIC file is chosen) in [`src/lib/heic.ts`](src/lib/heic.ts). The upload area converts HEIC automatically for every tool that accepts PNG. AVIF export isn't available because browsers don't encode AVIF through canvas.
- **PDF compression** has two modes. _Keep text_ (default, [`src/lib/pdf/compressKeepText.ts`](src/lib/pdf/compressKeepText.ts)) only recompresses embedded JPEG images, so text and links stay intact, and it returns the original if the result isn't smaller. _Convert to images_ ([`src/lib/pdf/compress.ts`](src/lib/pdf/compress.ts)) renders each page as a JPEG and rebuilds the PDF. Text becomes part of the image, and mostly-text PDFs can end up larger (the UI warns about this).
- **`onnxruntime-web` is pinned to 1.21.x** because `@imgly/background-removal` declares that exact version as a peer dependency. Upgrade it only when that library does.

</details>

<details>
<summary><strong>⚙️ Build and CI</strong></summary>

- **CI:** [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs Prettier, lint, typecheck, unit tests, the build, and E2E tests (Chromium, plus `safari.spec.ts` on WebKit) in Playwright's Docker image on every push to `main` and every PR. Production builds need `NEXT_PUBLIC_SITE_URL` (the workflow sets a placeholder). When you upgrade `@playwright/test`, update the image version in the workflow to match.
- **`serverExternalPackages: ["tesseract.js"]`** in `next.config.ts` stops the build from tracing tesseract.js's Node export by mistake.

</details>

## Feedback

Report bugs or suggest new tools on Telegram: [@LOLISUKI18](https://t.me/LOLISUKI18).

## License

Picsmith is licensed under [AGPL-3.0](LICENSE), which is required because `@imgly/background-removal` is AGPL-3.0. AI models and fonts keep their own licenses; see [`THIRD_PARTY_NOTICES.txt`](THIRD_PARTY_NOTICES.txt). The Picsmith name and logo are not covered by this license.
