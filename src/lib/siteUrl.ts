type SiteUrlEnv = {
  NEXT_PUBLIC_SITE_URL?: string;
  NODE_ENV?: string;
  /** Do Vercel tự đặt: "production" | "preview" | "development". */
  VERCEL_ENV?: string;
  /** Do Vercel tự đặt: host của deployment hiện tại, KHÔNG kèm giao thức. */
  VERCEL_URL?: string;
};

/**
 * Domain gốc của site, dùng cho canonical / sitemap / OG.
 *
 * - Có `NEXT_PUBLIC_SITE_URL` → dùng nó.
 * - Preview deployment trên Vercel (không có domain chính thức) → dùng chính URL của deployment đó,
 *   để preview build được mà không phải khai báo biến.
 * - Build production mà thiếu biến → báo lỗi sớm thay vì lặng lẽ trỏ canonical sang domain sai.
 * - Còn lại (dev/test) → localhost.
 */
export function resolveSiteUrl(env: SiteUrlEnv): string {
  const configured = env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");

  if (env.VERCEL_ENV === "preview" && env.VERCEL_URL) {
    return `https://${env.VERCEL_URL}`;
  }

  if (env.NODE_ENV === "production") {
    throw new Error(
      "NEXT_PUBLIC_SITE_URL must be set for production builds (see .env.example). " +
        "On Vercel, add it under Project Settings → Environment Variables for the Production environment."
    );
  }

  return "http://localhost:3000";
}
