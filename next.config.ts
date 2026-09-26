import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // tesseract.js resolves a Node-only conditional export
  // (./src/worker/node/index.js, remapped to the browser build only via its
  // package.json "browser" field) during server-side build tracing, even
  // though it's only ever dynamically imported from a client-only hook
  // (see src/components/ocr/useOcr.ts). This opts it out of that tracing —
  // see https://github.com/naptha/tesseract.js/issues/868.
  serverExternalPackages: ["tesseract.js"],
};

export default nextConfig;
