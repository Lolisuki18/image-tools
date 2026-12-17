// Content-Security-Policy cho Picsmith. Trang được prerender tĩnh nên không dùng nonce
// (nonce buộc phải render động) → script-src cần 'unsafe-inline' cho script hydrate của Next.
// Dù vậy chính sách vẫn chặn nhúng/tải script từ origin lạ, <object>, form gửi ra ngoài,
// bị nhúng vào site khác... Mặc định chạy ở chế độ Report-Only; đặt CSP_ENFORCE=1 để chặn thật.

// Các origin AdSense cần (script, iframe quảng cáo, đo lường). Trình duyệt chỉ tải khi có client id.
const GOOGLE_ADS = [
  "https://pagead2.googlesyndication.com",
  "https://googleads.g.doubleclick.net",
  "https://tpc.googlesyndication.com",
  "https://partner.googleadservices.com",
  "https://www.googletagservices.com",
  "https://www.google.com",
  "https://*.adtrafficquality.google",
  "https://*.safeframe.googlesyndication.com",
];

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
      ...GOOGLE_ADS,
      ...(isDev ? ["'unsafe-eval'"] : []),
    ],
    "style-src": ["'self'", "'unsafe-inline'"],
    // Ảnh người dùng (blob:/data:), ảnh quảng cáo (nhiều CDN) và QR VietQR (img.vietqr.io).
    "img-src": ["'self'", "blob:", "data:", "https:"],
    "font-src": ["'self'", "data:"],
    "connect-src": [
      "'self'",
      "blob:",
      "data:",
      IMGLY_DATA,
      ...GOOGLE_ADS,
      ...(isDev ? ["ws:", "wss:"] : []),
    ],
    "worker-src": ["'self'", "blob:"],
    "frame-src": [...GOOGLE_ADS],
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
