<div align="center">

<img src=".github/assets/logo.png" alt="Logo Picsmith" width="96" height="96" />

# Picsmith

**Bộ công cụ ảnh và PDF miễn phí, chạy ngay trên trình duyệt.**<br />
File của bạn được xử lý trên máy bạn, không bị tải lên máy chủ.

[![CI](https://github.com/Lolisuki18/image-tools/actions/workflows/ci.yml/badge.svg)](https://github.com/Lolisuki18/image-tools/actions/workflows/ci.yml)
[![Giấy phép: AGPL-3.0](https://img.shields.io/badge/license-AGPL--3.0-2563eb)](LICENSE)
![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)
![React 19](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript 5](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?logo=tailwindcss&logoColor=white)

[**Dùng thử**](https://image.ninhhub.id.vn) · [Công cụ](#công-cụ) · [Chạy trên máy](#bắt-đầu) · [Cấu trúc](#cấu-trúc) · [Ghi chú kỹ thuật](#ghi-chú-kỹ-thuật)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/home-dark.jpg" />
  <img src=".github/assets/home-light.jpg" alt="Trang chủ Picsmith" width="880" />
</picture>

</div>

## Điểm chính

- 🔐 **File ở lại máy bạn.** Ảnh và PDF được đọc, xử lý và lưu ngay trong trình duyệt.
- 🧠 **AI chạy trên máy.** Xóa nền, xóa vật thể, làm nét và nhận dạng chữ bằng ONNX Runtime, Tesseract và WebAssembly.
- 🇻🇳 **Hợp với giấy tờ Việt Nam.** VietQR, ảnh thẻ, quét giấy tờ, che số CCCD trong PDF.
- 📴 **Nhiều công cụ dùng được khi mất mạng** sau lần mở đầu tiên, cài được như một ứng dụng.
- 💾 **Tự lưu bản nháp** trên máy tối đa 24 giờ khi đang làm dở.
- 🌗 **Tiếng Việt và tiếng Anh**, giao diện sáng và tối, kiểm tra trợ năng tự động bằng axe.
- 🙅 **Không cần tài khoản, không quảng cáo, không mã theo dõi.**

> [!NOTE]
> Các công cụ dùng AI tách nền (xóa nền, làm mờ nền, ảnh thẻ) tải model từ CDN của IMG.LY ở lần đầu. Máy chủ đó thấy địa chỉ IP của bạn nhưng không nhận ảnh.

<table>
  <tr>
    <td width="50%"><img src=".github/assets/merge-pdf.jpg" alt="Công cụ ghép PDF với bốn trang có thể sắp xếp, xoay và xóa" /></td>
    <td width="50%"><img src=".github/assets/redact-pdf.jpg" alt="Công cụ che thông tin tự bôi đen số CCCD, email và số điện thoại trong PDF mẫu" /></td>
  </tr>
  <tr>
    <td align="center"><strong>Ghép PDF</strong>: sắp xếp, xoay, xóa từng trang</td>
    <td align="center"><strong>Che thông tin PDF</strong>: tự tìm số giấy tờ, email</td>
  </tr>
</table>

## Công cụ

| Nhóm                  | Công cụ                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 📄 **PDF & tài liệu** | [Ghép PDF](src/app/merge-pdf/page.tsx) · [Ảnh sang PDF](src/app/images-to-pdf/page.tsx) · [PDF sang ảnh](src/app/pdf-to-images/page.tsx) · [Sắp xếp trang PDF](src/app/organize-pdf/page.tsx) · [Xoay trang PDF](src/app/rotate-pdf/page.tsx) · [Tách trang PDF](src/app/split-pdf/page.tsx) · [Cắt trang PDF](src/app/crop-pdf/page.tsx) · [Đánh số trang PDF](src/app/pdf-page-numbers/page.tsx) · [Đóng dấu Watermark PDF](src/app/watermark-pdf/page.tsx) · [Ký PDF](src/app/sign-pdf/page.tsx) · [PDF sang Markdown](src/app/pdf-to-markdown/page.tsx) · [OCR PDF](src/app/ocr-pdf/page.tsx) · [Nén PDF](src/app/compress-pdf/page.tsx) · [Xóa trang trống PDF](src/app/remove-blank-pdf-pages/page.tsx) · [Trích ảnh từ PDF](src/app/extract-pdf-images/page.tsx) · [Điền & ghi chữ PDF](src/app/edit-pdf/page.tsx) · [Mật khẩu PDF](src/app/protect-pdf/page.tsx) · [Quét giấy tờ](src/app/scan-document/page.tsx) · [Che thông tin PDF](src/app/redact-pdf/page.tsx) |
| 🖼️ **Ảnh**            | [Nén ảnh](src/app/compress-image/page.tsx) · [Đổi định dạng ảnh](src/app/convert-image-format/page.tsx) · [Crop & Resize ảnh](src/app/crop-resize-image/page.tsx) · [Đóng dấu ảnh (Watermark)](src/app/watermark-image/page.tsx) · [Cắt ảnh đại diện tròn](src/app/crop-circle-avatar/page.tsx) · [Đóng khung ảnh chụp màn hình](src/app/screenshot-frame/page.tsx) · [Chia lưới ảnh cho Social (Carousel)](src/app/image-grid-splitter/page.tsx) · [Ghép ảnh](src/app/photo-collage/page.tsx)                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ✨ **AI**             | [Xóa nền ảnh](src/app/remove-background/page.tsx) · [Trích xuất chữ (OCR)](src/app/extract-text-ocr/page.tsx) · [Làm mờ nền ảnh](src/app/blur-background/page.tsx) · [Xóa Logo / Vật thể (AI)](src/app/remove-logo/page.tsx) · [Làm nét & Tăng độ phân giải ảnh (AI)](src/app/upscale-image/page.tsx) · [Tạo ảnh thẻ](src/app/id-photo-maker/page.tsx)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| 🧰 **Tiện ích**       | [Tạo QR Code](src/app/qr-code-generator/page.tsx) · [Trích xuất bảng màu](src/app/extract-color-palette/page.tsx) · [Xóa metadata ảnh (EXIF)](src/app/remove-image-metadata/page.tsx) · [Làm mờ / Che thông tin nhạy cảm](src/app/blur-censor-image/page.tsx) · [Quy trình ảnh (Pipeline)](src/app/image-pipeline-builder/page.tsx) · [Bộ ảnh hồ sơ / CCCD](src/app/id-photo-kit/page.tsx) · [Tạo favicon](src/app/favicon-generator/page.tsx)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

Danh sách gốc nằm ở [`src/lib/tools.ts`](src/lib/tools.ts).

## Bắt đầu

Cần [Node.js](https://nodejs.org) 22 (phiên bản CI đang dùng).

```bash
git clone https://github.com/Lolisuki18/image-tools.git
cd image-tools
npm install
cp .env.example .env.local
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000).

### Biến môi trường

Biến `NEXT_PUBLIC_*` được đưa ra trình duyệt, nên **không đặt secret** vào đó. Mẫu có sẵn trong [`.env.example`](.env.example).

| Biến                                                                                                     | Bắt buộc             | Dùng để                                                                                                                              |
| -------------------------------------------------------------------------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL`                                                                                   | Khi build production | Domain chính thức cho canonical, sitemap và ảnh chia sẻ. Trên Vercel, đặt cho môi trường Production; bản preview tự dùng URL của nó. |
| `NEXT_PUBLIC_SOURCE_URL`                                                                                 | Không                | Địa chỉ repo công khai, hiện link "Mã nguồn" ở chân trang.                                                                           |
| `NEXT_PUBLIC_DONATE_BANK_ID`<br />`NEXT_PUBLIC_DONATE_ACCOUNT_NO`<br />`NEXT_PUBLIC_DONATE_ACCOUNT_NAME` | Không                | Thông tin VietQR cho nút ủng hộ. Để trống cả ba thì ẩn nút.                                                                          |
| `CSP_ENFORCE`                                                                                            | Không                | Đặt `0` trước khi build để CSP chỉ báo vi phạm, không chặn.                                                                          |

## Lệnh thường dùng

| Lệnh                | Việc làm                                                           |
| ------------------- | ------------------------------------------------------------------ |
| `npm run dev`       | Chạy server phát triển                                             |
| `npm run build`     | Build production                                                   |
| `npm run start`     | Chạy bản đã build                                                  |
| `npm run lint`      | Kiểm tra bằng ESLint                                               |
| `npm run typecheck` | Sinh kiểu của Next rồi chạy `tsc`                                  |
| `npm run format`    | Định dạng bằng Prettier (`format:check` chỉ kiểm tra)              |
| `npm test`          | Unit test bằng Vitest (`test:watch` chạy liên tục)                 |
| `npm run test:e2e`  | Test trình duyệt bằng Playwright, **cần build trước** và có Chrome |

`dev` và `build` tự copy các file sau từ `node_modules` vào `public/` (không commit):

- `pdfjs/`: worker, wasm và font của `pdfjs-dist`
- `tesseract/`: worker, core và dữ liệu tiếng Anh, tiếng Việt
- `onnx/`: runtime wasm của `onnxruntime-web`
- `vendor/`: `browser-image-compression` cho Web Worker (mặc định thư viện tải từ CDN) và model tìm khuôn mặt của `@vladmandic/face-api`
- `third-party-licenses.txt`: giấy phép của các thư viện

Sau khi build, `set-english-lang.mjs` ghi `lang="en"` vào HTML của các trang `/en`.

## Cấu trúc

```
src/
├── app/          Route, mỗi công cụ một thư mục; bản tiếng Anh ở app/en
├── components/   Giao diện theo từng công cụ
├── hooks/        Hook dùng chung (ngôn ngữ, phím tắt, cảnh báo chưa lưu...)
├── lib/          Logic xử lý ảnh, pdf/, qr/, ai/, SEO, danh sách công cụ
└── fonts/        Phông chữ (chỉ Latin và tiếng Việt)
public/
├── models/       Model AI (migan, upscale)
└── sw.js         Service worker: offline và nhận file chia sẻ
e2e/              Test Playwright, chạy trên bản build
scripts/          Script chạy trước và sau khi build
```

Mỗi công cụ đi theo chuỗi `XxxPageContent` → `XxxTool` (→ `XxxToolClient`), logic nằm trong hook `useXxx`.

## Ghi chú kỹ thuật

> [!IMPORTANT]
> Phiên bản Next.js ở đây có nhiều thay đổi. Đọc [AGENTS.md](AGENTS.md) và tài liệu trong `node_modules/next/dist/docs/` trước khi sửa phần liên quan.

<details>
<summary><strong>🌐 Ngôn ngữ và nội dung</strong></summary>

- **Đa ngôn ngữ:** URL quyết định ngôn ngữ: `/merge-pdf` là tiếng Việt, `/en/merge-pdf` là tiếng Anh ([`localePath.ts`](src/lib/localePath.ts)). Chuỗi vi/en nằm cục bộ trong từng component; link nội bộ dùng [`LocaleLink`](src/components/ui/LocaleLink.tsx) hoặc `localizedPath()`. **Thêm tool mới thì thêm cả `src/app/en/<slug>/page.tsx`** (metadata tiếng Anh lấy từ `tools.ts`). `localStorage` chỉ nhớ lựa chọn để lần sau mở thẳng `/en`.
- **Trang tool mới** dùng khung [`ToolPageShell`](src/components/tools/ToolPageShell.tsx): chỉ cần khai báo nội dung song song vi/en và truyền component tool vào.
- **Bài hướng dẫn:** thêm một mục vào [`guides.ts`](src/lib/guides.ts) là có trang vi/en, sitemap và link từ tool liên quan.

</details>

<details>
<summary><strong>📦 Lưu trữ, cache và offline</strong></summary>

- **Bản nháp:** tool gọi `useUnsavedWarning(active)` thì trong lúc làm dở, file và trạng thái (`useCarry`) được lưu vào IndexedDB ([`draft.ts`](src/lib/draft.ts)), hết hạn sau 24 giờ, xóa khi tải kết quả về.
- **Cache:** `next.config.ts` đặt `Cache-Control` 7 ngày cho `/models`, `/onnx`, `/tesseract`, `/pdfjs`, `/fonts`, `/vendor`. Nếu thay file model, hãy đổi tên file.
- **Offline (service worker):** [`public/sw.js`](public/sw.js) cache-first cho tài nguyên nặng (`/models`, `/onnx`, `/tesseract`, `/pdfjs`, `/fonts`, `/vendor`) và `/_next/static`, network-first (rơi về bản cache) cho trang HTML; không bao giờ cache `/api/*`. Tên file model/WASM không có hash nên **khi thay file phải tăng `HEAVY_CACHE` (v1 → v2)** trong `sw.js`. SW chỉ đăng ký ở production (dev tự gỡ SW và cache cũ). Riêng xóa nền (`@imgly/background-removal`) vẫn tải model từ CDN của thư viện lần đầu nên chưa chạy offline hoàn toàn.
- **Web Share Target:** service worker chặn `POST /api/share-target`, lưu file vào IndexedDB rồi chuyển về `/?shared=1`. Schema IndexedDB trong `sw.js` phải khớp `src/lib/idb.ts`. Route `src/app/api/share-target` chỉ là dự phòng khi service worker chưa active.

</details>

<details>
<summary><strong>🔒 Bảo mật</strong></summary>

- **CSP:** [`src/lib/csp.ts`](src/lib/csp.ts) sinh `Content-Security-Policy`, chặn thật ở production. Đặt `CSP_ENFORCE=0` **trước khi build** để tạm quay về Report-Only (chỉ báo vi phạm ở console). Trang tĩnh nên dùng `unsafe-inline` cho script hydrate (không dùng được nonce); `unsafe-eval` cần cho thư viện xóa nền. E2E tự bắt mọi sự kiện `securitypolicyviolation` nên nếu thêm dịch vụ bên ngoài mà quên khai báo, test sẽ lỗi.
- **Mật khẩu PDF** ([`src/lib/pdf/password.ts`](src/lib/pdf/password.ts)) dùng `@cantoo/pdf-lib` vì `pdf-lib` gốc không mã hóa được; thư viện này chỉ nạp ở công cụ đó.

</details>

<details>
<summary><strong>🧠 AI và xử lý file</strong></summary>

- **Suy luận ONNX (upscale, xóa logo)** chạy trong Web Worker ([`src/lib/ai/onnx.worker.ts`](src/lib/ai/onnx.worker.ts)) để không đơ giao diện; nếu không tạo được worker thì tự rơi về main thread ([`onnxClient.ts`](src/lib/ai/onnxClient.ts)). Nén ảnh, OCR và pdf.js vốn đã chạy trong worker của thư viện tương ứng.
- **Upscale AI chia ô:** [`src/lib/upscaleTiles.ts`](src/lib/upscaleTiles.ts) chia ảnh (cạnh dài tối đa 1024px) thành ô 256px có viền chồng lấn 16px, chạy model từng ô rồi ghép vào canvas đầu ra — giảm đỉnh bộ nhớ và có thanh tiến độ.
- **HEIC/HEIF (ảnh iPhone):** giải mã sang PNG bằng `heic-to` (libheif WASM, nạp lười khi chọn file HEIC) trong [`src/lib/heic.ts`](src/lib/heic.ts). Vùng tải lên tự đổi HEIC cho mọi công cụ nhận PNG. Chưa xuất được AVIF vì trình duyệt không mã hóa AVIF qua canvas.
- **Nén PDF** có hai chế độ. _Giữ chữ_ (mặc định, [`src/lib/pdf/compressKeepText.ts`](src/lib/pdf/compressKeepText.ts)) chỉ nén lại ảnh JPEG nhúng nên chữ/liên kết còn nguyên, và trả về bản gốc nếu không nhỏ hơn. _Chuyển thành ảnh_ ([`src/lib/pdf/compress.ts`](src/lib/pdf/compress.ts)) vẽ từng trang thành JPEG rồi dựng lại PDF — chữ trở thành ảnh, và với PDF chủ yếu là chữ kết quả có thể lớn hơn (UI có cảnh báo).
- **`onnxruntime-web` ghim ở 1.21.x** vì `@imgly/background-removal` khai báo peer dependency đúng phiên bản này; chỉ nâng khi thư viện đó nâng theo.

</details>

<details>
<summary><strong>⚙️ Build và CI</strong></summary>

- **CI:** [`.github/workflows/ci.yml`](.github/workflows/ci.yml) chạy prettier, lint, typecheck, unit test, build và E2E (Chromium, cộng `safari.spec.ts` trên WebKit) trong ảnh Docker của Playwright khi push lên `main` và trên mỗi PR. Build production cần `NEXT_PUBLIC_SITE_URL` (workflow đặt giá trị giả). Khi nâng `@playwright/test`, đổi số phiên bản ảnh trong workflow cho khớp.
- **`serverExternalPackages: ["tesseract.js"]`** trong `next.config.ts` để tránh việc build trace nhầm export dành cho Node của tesseract.js.

</details>

## Góp ý

Báo lỗi hoặc đề xuất công cụ mới qua Telegram [@LOLISUKI18](https://t.me/LOLISUKI18).

## Giấy phép

Picsmith dùng giấy phép [AGPL-3.0](LICENSE), bắt buộc vì `@imgly/background-removal` theo AGPL-3.0. Model AI và phông chữ giữ giấy phép riêng, xem [`THIRD_PARTY_NOTICES.txt`](THIRD_PARTY_NOTICES.txt). Tên và logo Picsmith không nằm trong giấy phép này.
