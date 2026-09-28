// Copies onnxruntime-web's WASM binary into public/onnx/ so it can be served
// as a static file at runtime (ort.env.wasm.wasmPaths points at it) — same
// pattern/reason as copy-pdf-worker.mjs (sidesteps bundler issues resolving
// binary assets, serves them as plain static files instead). Only the
// non-JSEP (CPU-only, no WebGPU) SIMD-threaded binary is copied — the JSEP
// variant is ~2x larger and only needed for WebGPU acceleration, which this
// site's inpainting tool (Remove Logo) doesn't use.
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
  // Proxy worker script the wasm runtime dynamically imports at startup
  // (`new Worker(...)`/`import()`) — without it at a reachable URL,
  // InferenceSession.create() fails with "no available backend found".
  copyFileSync(
    join(ortDistDir, "ort-wasm-simd-threaded.mjs"),
    join(destDir, "ort-wasm-simd-threaded.mjs")
  );

  console.log("[copy-onnxruntime-assets] copied onnxruntime-web wasm runtime files to public/onnx/");
} catch (error) {
  console.warn("[copy-onnxruntime-assets] failed to copy onnxruntime-web assets:", error.message);
}
