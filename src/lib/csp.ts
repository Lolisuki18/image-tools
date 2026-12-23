// Content-Security-Policy cho Picsmith. Trang được prerender tĩnh nên không dùng nonce
// (nonce buộc phải render động) → script-src cần 'unsafe-inline' cho script hydrate của Next.
// Dù vậy chính sách vẫn chặn nhúng/tải script từ origin lạ, <object>, form gửi ra ngoài,
// bị nhúng vào site khác... Production chặn thật; đặt CSP_ENFORCE=0 khi build để chỉ báo vi phạm (Report-Only).

// @imgly/background-removal tải model xoá nền từ CDN của họ khi chạy lần đầu.
const IMGLY_DATA = "https://staticimgly.com";

export function buildCsp({ isDev }: { isDev: boolean }): string {
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": [
      "'self'",
      "'unsafe-inline'",
      "'wasm-unsafe-eval'", // onnxruntime-web, libheif, pdf.js, tesseract (WASM)
      "blob:",
      // @imgly/background-removal → ndarray sinh code bằng new Function(): thiếu dòng này thì
      // xoá nền báo lỗi. Áp cho cả site vì chuyển trang phía client giữ CSP của trang mở đầu.
      "'unsafe-eval'",
    ],
    "style-src": ["'self'", "'unsafe-inline'"],
    // Ảnh người dùng (blob:/data:) và QR VietQR (img.vietqr.io).
    "img-src": ["'self'", "blob:", "data:", "https://img.vietqr.io"],
    "font-src": ["'self'", "data:"],
    "connect-src": [
      "'self'",
      "blob:",
      "data:",
      IMGLY_DATA,
      ...(isDev ? ["ws:", "wss:"] : []),
    ],
    "worker-src": ["'self'", "blob:"],
    "media-src": ["'self'", "blob:", "data:"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'self'"],
  };

  return Object.entries(directives)
    .map(([name, sources]) => `${name} ${sources.join(" ")}`)
    .join("; ");
}

export function cspHeader({ isDev, enforce }: { isDev: boolean; enforce: boolean }) {
  return {
    key: enforce ? "Content-Security-Policy" : "Content-Security-Policy-Report-Only",
    value: buildCsp({ isDev }),
  };
}
