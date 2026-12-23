import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettierConfig from "eslint-config-prettier";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettierConfig,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Vendored/generated assets copied into public/ by scripts/copy-*.mjs
    // (minified third-party code) and the hand-written service worker.
    "public/pdfjs/**",
    "public/tesseract/**",
    "public/onnx/**",
    "public/vendor/**",
    "public/sw.js",
    // Chỉ chứa workflow YAML; thư mục con do công cụ ngoài tự sinh ra.
    ".github/**",
  ]),
]);

export default eslintConfig;
