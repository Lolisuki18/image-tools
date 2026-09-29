import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = join(__dirname, "..");
const ortDistDir = join(projectRoot, "node_modules", "onnxruntime-web", "dist");
const destDir = join(projectRoot, "public", "onnx");

try {
  if (!existsSync(ortDistDir)) {
    console.warn(
      "[copy-onnxruntime-assets] onnxruntime-web not found (has `npm install` run yet?) — skipping."
    );
    process.exit(0);
  }
  if (!existsSync(destDir)) {
    mkdirSync(destDir, { recursive: true });
  }

  copyFileSync(
    join(ortDistDir, "ort-wasm-simd-threaded.wasm"),
    join(destDir, "ort-wasm-simd-threaded.wasm")
  );

  copyFileSync(
    join(ortDistDir, "ort-wasm-simd-threaded.mjs"),
    join(destDir, "ort-wasm-simd-threaded.mjs")
  );

  console.log(
    "[copy-onnxruntime-assets] copied onnxruntime-web wasm runtime files to public/onnx/"
  );
} catch (error) {
  console.warn(
    "[copy-onnxruntime-assets] failed to copy onnxruntime-web assets:",
    error.message
  );
}
