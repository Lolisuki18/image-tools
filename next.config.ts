import type { NextConfig } from "next";
import { cspHeader } from "./src/lib/csp";

// Heavy static assets (AI models, WASM runtimes, pdf.js, tesseract data) are
// served from /public, where Next.js defaults to `max-age=0` — meaning the
// browser revalidates tens of MB on every visit. Cache them for a week and let
// stale copies be served while revalidating in the background. If a file under
// these paths is replaced, rename it (or shorten this) so users don't keep the
// old copy.
const HEAVY_ASSET_CACHE = "public, max-age=604800, stale-while-revalidate=86400";

const nextConfig: NextConfig = {
  // tesseract.js resolves a Node-only conditional export
  // (./src/worker/node/index.js, remapped to the browser build only via its
  // package.json "browser" field) during server-side build tracing, even
  // though it's only ever dynamically imported from a client-only hook
  // (see src/components/ocr/useOcr.ts). This opts it out of that tracing —
  // see https://github.com/naptha/tesseract.js/issues/868.
  serverExternalPackages: ["tesseract.js"],
  poweredByHeader: false,

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          // Production chặn thật; CSP_ENFORCE=0 để tạm quay về chỉ báo vi phạm ở console.
          cspHeader({
            isDev: process.env.NODE_ENV !== "production",
            enforce:
              process.env.NODE_ENV === "production" && process.env.CSP_ENFORCE !== "0",
          }),
        ],
      },
      ...["models", "onnx", "tesseract", "pdfjs", "fonts", "vendor"].map((dir) => ({
        source: `/${dir}/:path*`,
        headers: [{ key: "Cache-Control", value: HEAVY_ASSET_CACHE }],
      })),
    ];
  },
};

export default nextConfig;
