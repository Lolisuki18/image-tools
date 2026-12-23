# Launch check - Picsmith - 2026-12-23

> Not legal advice. Checks follow: Luật 91/2025/QH15 + Nghị định 356/2025, Luật Quảng cáo sửa đổi 75/2025 + Nghị định 342/2025, GDPR/ePrivacy (see references/legal-basis.md, last verified 2026-12-20).

Commit: a67453c · Branch: Update/V1 · Uncommitted changes: yes (15 file, sửa lỗi quét giấy tờ và che PDF)
Site type: app · Personal data: no (không đăng ký, không form gửi đi) · Visitors: Việt Nam, và khách bản tiếng Anh (vùng chưa xác nhận) · Runtime: bản build production tại localhost, Playwright + Chrome

> **Cập nhật cùng ngày:** báo cáo dưới đây ghi tình trạng trước khi sửa. Đã sửa: #12, #15, các mục "Phải quyết hoặc sửa" và "Nên sửa". Còn lại: các mục Needs human và việc công khai mã nguồn.

## Summary

Pass 5 · Fail 2 (Blockers 1, Advisories 1) · Needs human 4 · N-A 9

Ngoài 20 mục còn 1 việc phải quyết trước khi ra mắt (giấy phép AGPL) và các điểm ở phần "Kiểm tra thêm".

## Items

| #   | Item                    | Status      | Evidence                                                                                                                                                                                  | Fix                                                             |
| --- | ----------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| 1   | Privacy policy          | Pass        | `/privacy-policy` và `/en/privacy-policy` trả 200, có link ở `Footer.tsx`. Chỉ xác nhận có trang; nội dung còn thiếu, xem "Kiểm tra thêm"                                                 | Bổ sung máy chủ tải AI                                          |
| 2   | Terms of use            | Pass        | `/terms-of-use` trả 200, có link ở `Footer.tsx`                                                                                                                                           | -                                                               |
| 3   | Cookie policy           | N-A         | `document.cookie` rỗng trên 7 trang; đã nói ở mục 3 của chính sách bảo mật                                                                                                                | -                                                               |
| 4   | Refund / return policy  | N-A         | Không bán hàng                                                                                                                                                                            | -                                                               |
| 5   | Only necessary data     | N-A         | Không thu thập: không có `<form` gửi đi                                                                                                                                                   | -                                                               |
| 6   | Consent checkbox        | N-A         | Như mục 5                                                                                                                                                                                 | -                                                               |
| 7   | Purpose stated          | N-A         | Như mục 5                                                                                                                                                                                 | -                                                               |
| 8   | Deletion request        | N-A         | Dữ liệu chỉ nằm trên máy người dùng, có nút "Xóa bản nháp"                                                                                                                                | -                                                               |
| 9   | Third-party tracking    | N-A         | grep `gtag/analytics/pixel/sentry/hotjar` không có kết quả; 0 yêu cầu ra ngoài khi mở 7 trang                                                                                             | -                                                               |
| 10  | Image licences          | Needs human | `public/logo.jpg` là ảnh duy nhất của trang                                                                                                                                               | Xác nhận nguồn logo                                             |
| 11  | Fake reviews            | N-A         | Không có mục đánh giá hay nhận xét khách hàng                                                                                                                                             | -                                                               |
| 12  | Unproven superlatives   | Fail        | `src/app/page.tsx:93` "Bảo mật tuyệt đối"; `:169` "Công nghệ độc quyền"; ngay sau đó "không nơi nào miễn phí làm được"; "100% Bảo mật" ở `AboutContent.tsx:78` và khoảng 30 trang công cụ | Đổi thành câu mô tả đúng sự thật, vd "Xử lý trên máy bạn"       |
| 13  | Real business info      | Needs human | Chỉ có một tài khoản Telegram (`TelegramLink.tsx`)                                                                                                                                        | [Cần bổ sung: tên người vận hành, email liên hệ]                |
| 14  | Alt text                | Pass        | axe không báo lỗi ảnh thiếu alt trên các trang đã quét                                                                                                                                    | -                                                               |
| 15  | Contrast                | Fail        | Link "bấm để chọn ảnh/file" ở giao diện tối: 3.45:1; "100% Free Support" ở `/en/contact`: 3.65:1 (cần 4.5:1)                                                                              | Dùng màu sáng hơn ở giao diện tối, xanh đậm hơn ở trang liên hệ |
| 16  | Keyboard                | Pass        | Kiểm tra nhẹ ở `/compress-image`: 14 lần Tab, thứ tự hợp lý, luôn thấy viền focus                                                                                                         | -                                                               |
| 17  | Buttons name the action | Pass        | axe không báo nút thiếu tên                                                                                                                                                               | -                                                               |
| 18  | Banner blocks tracking  | N-A         | Không có mã theo dõi (mục 9)                                                                                                                                                              | -                                                               |
| 19  | Law of visitors' region | Needs human | Không thấy thu thập dữ liệu, nhưng nhật ký hosting có IP; chính sách ghi "IP ẩn danh" chưa có bằng chứng                                                                                  | Hỏi nhà cung cấp hosting, sửa câu cho đúng                      |
| 20  | Re-check after updates  | Needs human | Báo cáo đầu tiên                                                                                                                                                                          | Chạy lại sau mỗi lần cập nhật lớn                               |

## BLOCKERS (fix before public)

1. #12 Unproven superlatives - quảng cáo tuyệt đối không có bằng chứng, và "độc quyền" là sai vì AI dùng thư viện mã nguồn mở - fix: viết lại các câu nêu trên.

## ADVISORIES

1. #15 Contrast - hai chỗ dưới 4.5:1.

## Kiểm tra thêm (ngoài 20 mục)

### Phải quyết hoặc sửa trước khi ra mắt

- **Giấy phép AGPL-3.0:** `@imgly/background-removal` (xóa nền, làm mờ nền, ảnh thẻ) theo AGPL-3.0, trừ khi mua giấy phép thương mại (`node_modules/@imgly/background-removal/LICENSE.md`, `README.md:180`). Giấy phép này thường đòi công bố mã nguồn của phần mềm dùng nó, trong khi điều khoản của trang ghi mã nguồn thuộc sở hữu dự án. Repo cũng không có file LICENSE.
- **Lời hứa sai:** `AboutContent.tsx:80` ghi CCCD, hợp đồng "biến mất ngay khi bạn đóng tab"; `page.tsx:143` ghi dữ liệu "chỉ nằm trong RAM". Thực tế bản nháp được lưu trên máy tới 24 giờ (`src/lib/draft.ts`).
- **Chưa công bố máy chủ bên ngoài:** xóa nền tải model từ `staticimgly.com` (`src/lib/csp.ts:7`), máy chủ đó thấy IP người dùng. Ảnh không bị gửi đi. Chính sách chưa nhắc; chân trang lại ghi "Xử lý hoàn toàn ngoại tuyến" (`Footer.tsx:19`).

### Nên sửa

- **SEO:** 52 trang tiếng Anh gửi HTML `lang="vi"` (`src/app/layout.tsx`), chỉ được sửa bằng JavaScript sau khi tải.
- **Tốc độ trang chủ trên điện thoại (giả lập 4G chậm, máy chậm 4 lần):** nội dung chính hiện sau 3,2 giây (nên dưới 2,5), trình duyệt bận 1,0 giây. Các trang công cụ: 2,4-2,6 giây.
- **Icon tab:** `/icon` nặng 66 KB, tải ở mọi trang.
- **Tiêu đề dài trên 70 ký tự:** `/favicon-generator` 80, `/scan-document` 79, `/remove-blank-pdf-pages` 76, `/extract-pdf-images` 75, `/redact-pdf` 73.
- **Thông báo giấy phép:** chưa có trang ghi công thư viện (heic-to LGPL-3.0, pdf.js và Tesseract Apache-2.0) và nguồn của `migan.onnx`, `upscale.onnx`.
- **Header:** còn lộ `X-Powered-By`.

### Đạt

- 104 trang trong sitemap trả 200; 0 link hỏng; không trùng tiêu đề hay mô tả; canonical, hreflang và ảnh chia sẻ đủ; trang lạ trả 404 ở cả hai ngôn ngữ.
- CSP chặn thật, `nosniff`, chống nhúng khung; `npm audit` 0 lỗ hổng; `.env.local` không nằm trong git.
- Bố cục không nhảy (CLS tối đa 0,005) và không tràn ngang trên màn hình điện thoại.

## Needs human

- #10: nguồn và quyền sử dụng của logo.
- #13: tên người vận hành và email liên hệ muốn công bố.
- #19: khách ngoài Việt Nam ở đâu; hosting có lưu IP đầy đủ không, trong bao lâu.
- #1, #2: chủ trang hoặc luật sư đọc lại chính sách và điều khoản.
- Giấy phép AGPL: chọn công bố mã nguồn, mua giấy phép, hoặc thay thư viện.
- Nguồn và giấy phép của `migan.onnx`, `upscale.onnx`.

## Not checked

Trang đang chạy thật trên domain, HTTPS/HSTS và cấu hình hosting; điện thoại thật và Safari; Google Search Console; nút ủng hộ (đang tắt vì chưa có cấu hình); WCAG đầy đủ với trình đọc màn hình.

## Re-run (item 20)

Previous report: none

- Commits between the reports: n/a
