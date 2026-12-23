# Picsmith

Bộ công cụ xử lý ảnh và PDF miễn phí chạy **hoàn toàn trên trình duyệt** — file của người dùng không được upload lên máy chủ. Xây dựng bằng Next.js (App Router), React 19 và Tailwind CSS 4.

Công cụ hiện có: nén / đổi định dạng / crop / watermark / làm mờ ảnh, xóa nền AI, xóa logo, upscale AI, OCR (ảnh và PDF), ghép / tách / xoay / cắt / ký / đóng dấu / nén / điền / đặt mật khẩu / che thông tin PDF, quét giấy tờ bằng camera, PDF ⇄ ảnh, PDF → Markdown, tạo QR (kèm VietQR), trích bảng màu, xóa metadata, ảnh thẻ, pipeline builder… Danh sách đầy đủ nằm ở [`src/lib/tools.ts`](src/lib/tools.ts).

## Bắt đầu

```bash
npm install
cp .env.example .env.local   # rồi điền giá trị (xem bên dưới)
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000).

> Next.js trong repo này là phiên bản mới có thay đổi so với kiến thức cũ — xem [AGENTS.md](AGENTS.md) và docs trong `node_modules/next/dist/docs/` trước khi sửa code liên quan tới framework.

### Biến môi trường

Tất cả đều là `NEXT_PUBLIC_*` (đọc ở client) — **không đặt secret** vào đây. Chi tiết trong [`.env.example`](.env.example).

| Biến                                                                            | Ghi chú                                                                                                                                                                                                                                                            |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL`                                                          | Domain chính thức, dùng cho canonical / sitemap / OG. **Bắt buộc khi build production** (trên Vercel: đặt trong Project Settings → Environment Variables cho môi trường Production). Preview deployment của Vercel tự dùng URL của chính deployment nên không cần. |
| `NEXT_PUBLIC_DONATE_BANK_ID`, `NEXT_PUBLIC_DONATE_ACCOUNT_NO`, `…_ACCOUNT_NAME` | Để trống cả ba để ẩn nút donate.                                                                                                                                                                                                                                   |

## Giấy phép

Picsmith dùng giấy phép [AGPL-3.0](LICENSE) (bắt buộc, vì `@imgly/background-removal` theo AGPL-3.0). Giấy phép của model và phông nằm trong [`THIRD_PARTY_NOTICES.txt`](THIRD_PARTY_NOTICES.txt); `scripts/build-licenses.mjs` gom thêm giấy phép của mọi thư viện vào `/third-party-licenses.txt`. Khi repo đã công khai, đặt `NEXT_PUBLIC_SOURCE_URL` để hiện link mã nguồn ở chân trang. Tên và logo Picsmith không nằm trong giấy phép này.

## Scripts

| Lệnh                | Việc làm                                                                                 |
| ------------------- | ---------------------------------------------------------------------------------------- |
| `npm run dev`       | Chạy dev server (tự chạy `predev` copy asset).                                           |
| `npm run build`     | Build production (tự chạy `prebuild` copy asset).                                        |
| `npm run start`     | Chạy bản build.                                                                          |
| `npm run lint`      | ESLint (bỏ qua asset sinh ra trong `public/`).                                           |
| `npm run typecheck` | `tsc --noEmit`.                                                                          |
| `npm test`          | Vitest (unit test cho hàm thuần trong `src/lib`). `npm run test:watch` để chạy liên tục. |
| `npm run format`    | Prettier ghi đè; `format:check` chỉ kiểm tra.                                            |

`predev` / `prebuild` chạy các script trong [`scripts/`](scripts) để copy asset từ `node_modules` vào `public/` (đã được gitignore):

- `public/pdfjs` — worker, wasm và font của `pdfjs-dist`
- `public/tesseract` — worker, core và dữ liệu ngôn ngữ (en, vi) của tesseract.js
- `public/onnx` — runtime wasm của `onnxruntime-web`
- `public/vendor` — `browser-image-compression` cho Web Worker (mặc định thư viện tải từ CDN) và `face/` — model tìm khuôn mặt cho ảnh thẻ, copy từ `@vladmandic/face-api`

## Cấu trúc

```
src/app/            Route (mỗi tool một thư mục), sitemap, robots, manifest, icon, OG image
src/components/     UI theo từng tool: XxxPageContent → XxxTool (→ XxxToolClient) + hook useXxx
src/lib/            Logic xử lý thuần (ảnh, pdf/, qr/, ai/), SEO, danh sách tool
src/hooks/          Hook dùng chung (locale, phím tắt, zoom/pan, …)
public/models/      Model ONNX (migan, upscale) — commit trong git
public/sw.js        Service worker: Web Share Target + cache offline
e2e/                Test Playwright (smoke, luồng tool, trợ năng, offline) chạy trên bản build
```

Ghi chú:

- **Đa ngôn ngữ:** URL quyết định ngôn ngữ: `/merge-pdf` là tiếng Việt, `/en/merge-pdf` là tiếng Anh ([`localePath.ts`](src/lib/localePath.ts)). Chuỗi vi/en nằm cục bộ trong từng component; link nội bộ dùng [`LocaleLink`](src/components/ui/LocaleLink.tsx) hoặc `localizedPath()`. **Thêm tool mới thì thêm cả `src/app/en/<slug>/page.tsx`** (metadata tiếng Anh lấy từ `tools.ts`). `localStorage` chỉ nhớ lựa chọn để lần sau mở thẳng `/en`.
- **`serverExternalPackages: ["tesseract.js"]`** trong `next.config.ts` để tránh việc build trace nhầm export dành cho Node của tesseract.js.
- **Cache:** `next.config.ts` đặt `Cache-Control` 7 ngày cho `/models`, `/onnx`, `/tesseract`, `/pdfjs`, `/fonts`, `/vendor`. Nếu thay file model, hãy đổi tên file.
- **Bản nháp:** tool gọi `useUnsavedWarning(active)` thì trong lúc làm dở, file và trạng thái (`useCarry`) được lưu vào IndexedDB ([`draft.ts`](src/lib/draft.ts)), hết hạn sau 24 giờ, xóa khi tải kết quả về.
- **Bài hướng dẫn:** thêm một mục vào [`guides.ts`](src/lib/guides.ts) là có trang vi/en, sitemap và link từ tool liên quan.
- **Offline (service worker):** [`public/sw.js`](public/sw.js) cache-first cho tài nguyên nặng (`/models`, `/onnx`, `/tesseract`, `/pdfjs`, `/fonts`, `/vendor`) và `/_next/static`, network-first (rơi về bản cache) cho trang HTML; không bao giờ cache `/api/*`. Tên file model/WASM không có hash nên **khi thay file phải tăng `HEAVY_CACHE` (v1 → v2)** trong `sw.js`. SW chỉ đăng ký ở production (dev tự gỡ SW và cache cũ). Riêng xóa nền (`@imgly/background-removal`) vẫn tải model từ CDN của thư viện lần đầu nên chưa chạy offline hoàn toàn.
- **CSP:** [`src/lib/csp.ts`](src/lib/csp.ts) sinh `Content-Security-Policy`, chặn thật ở production. Đặt `CSP_ENFORCE=0` **trước khi build** để tạm quay về Report-Only (chỉ báo vi phạm ở console). Trang tĩnh nên dùng `unsafe-inline` cho script hydrate (không dùng được nonce); `unsafe-eval` cần cho thư viện xóa nền. E2E tự bắt mọi sự kiện `securitypolicyviolation` nên nếu thêm dịch vụ bên ngoài mà quên khai báo, test sẽ lỗi.
- **Web Share Target:** service worker chặn `POST /api/share-target`, lưu file vào IndexedDB rồi chuyển về `/?shared=1`. Schema IndexedDB trong `sw.js` phải khớp `src/lib/idb.ts`. Route `src/app/api/share-target` chỉ là dự phòng khi service worker chưa active.
- **CI:** [`.github/workflows/ci.yml`](.github/workflows/ci.yml) chạy prettier, lint, typecheck, unit test, build và E2E (Chromium, cộng `safari.spec.ts` trên WebKit) khi push lên `main` và trên mỗi PR. Build production cần `NEXT_PUBLIC_SITE_URL` (workflow đặt giá trị giả).
- **Suy luận ONNX (upscale, xóa logo)** chạy trong Web Worker ([`src/lib/ai/onnx.worker.ts`](src/lib/ai/onnx.worker.ts)) để không đơ giao diện; nếu không tạo được worker thì tự rơi về main thread ([`onnxClient.ts`](src/lib/ai/onnxClient.ts)). Nén ảnh, OCR và pdf.js vốn đã chạy trong worker của thư viện tương ứng.
- **HEIC/HEIF (ảnh iPhone):** giải mã sang PNG bằng `heic-to` (libheif WASM, nạp lười khi chọn file HEIC) trong [`src/lib/heic.ts`](src/lib/heic.ts); hiện được nhận ở tool _Đổi định dạng ảnh_. Chưa xuất được AVIF vì trình duyệt không mã hóa AVIF qua canvas.
- **Nén PDF** có hai chế độ. _Giữ chữ_ (mặc định, [`src/lib/pdf/compressKeepText.ts`](src/lib/pdf/compressKeepText.ts)) chỉ nén lại ảnh JPEG nhúng nên chữ/liên kết còn nguyên, và trả về bản gốc nếu không nhỏ hơn. _Chuyển thành ảnh_ ([`src/lib/pdf/compress.ts`](src/lib/pdf/compress.ts)) vẽ từng trang thành JPEG rồi dựng lại PDF — chữ trở thành ảnh, và với PDF chủ yếu là chữ kết quả có thể lớn hơn (UI có cảnh báo).
- **Upscale AI chia ô:** [`src/lib/upscaleTiles.ts`](src/lib/upscaleTiles.ts) chia ảnh (cạnh dài tối đa 1024px) thành ô 256px có viền chồng lấn 16px, chạy model từng ô rồi ghép vào canvas đầu ra — giảm đỉnh bộ nhớ và có thanh tiến độ.
- **Trang tool mới** dùng khung [`ToolPageShell`](src/components/tools/ToolPageShell.tsx): chỉ cần khai báo nội dung song song vi/en và truyền component tool vào.
- **Mật khẩu PDF** ([`src/lib/pdf/password.ts`](src/lib/pdf/password.ts)) dùng `@cantoo/pdf-lib` vì `pdf-lib` gốc không mã hóa được; thư viện này chỉ nạp ở công cụ đó.
- **`onnxruntime-web` ghim ở 1.21.x** vì `@imgly/background-removal` khai báo peer dependency đúng phiên bản này; chỉ nâng khi thư viện đó nâng theo.
