// Copies tesseract.js's worker script, WASM core (LSTM-only variants — the
// only engine mode this site uses), and Vietnamese/English language data
// into public/ so they're served as same-origin static files at runtime
// instead of tesseract.js's CDN defaults (jsdelivr). This keeps OCR
// consistent with the rest of the site's "no third-party calls" privacy
// stance. Language data comes from the @tesseract.js-data/{eng,vie} npm
// packages (the same files tesseract.js's own CDN default serves), so
// nothing here is a manually-downloaded binary — everything regenerates
// from node_modules, mirroring copy-pdf-worker.mjs's approach for pdfjs.
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = join(__dirname, "..");
const nodeModules = join(projectRoot, "node_modules");
const destRoot = join(projectRoot, "public", "tesseract");

function ensureDir(dir) {
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
}

function copyIfExists(src, dest) {
  if (!existsSync(src)) {
    console.warn(`[copy-tesseract-assets] missing ${src} — skipping.`);
    return;
  }
  copyFileSync(src, dest);
}

try {
  const workerSrcDir = join(nodeModules, "tesseract.js", "dist");
  const coreDir = join(nodeModules, "tesseract.js-core");
  if (!existsSync(workerSrcDir) || !existsSync(coreDir)) {
    console.warn(
      "[copy-tesseract-assets] tesseract.js / tesseract.js-core not found (has `npm install` run yet?) — skipping."
    );
    process.exit(0);
  }

  ensureDir(destRoot);
  copyIfExists(join(workerSrcDir, "worker.min.js"), join(destRoot, "worker.min.js"));

  // LSTM-only core variants only — this site never uses the legacy Tesseract
  // engine. Copying all 3 (plain/simd/relaxed-simd) lets tesseract.js's own
  // runtime feature-detection (wasm-feature-detect) pick the fastest one the
  // visitor's browser supports, since corePath is passed as a directory.
  const coreDestDir = join(destRoot, "core");
  ensureDir(coreDestDir);
  const coreVariants = [
    "tesseract-core-lstm",
    "tesseract-core-simd-lstm",
    "tesseract-core-relaxedsimd-lstm",
  ];
  for (const variant of coreVariants) {
    copyIfExists(
      join(coreDir, `${variant}.wasm.js`),
      join(coreDestDir, `${variant}.wasm.js`)
    );
    copyIfExists(join(coreDir, `${variant}.wasm`), join(coreDestDir, `${variant}.wasm`));
  }

  // Language data — "best_int" (fast, int8-quantized) variant, matching what
  // tesseract.js's own CDN default serves for the LSTM-only engine.
  const langDestDir = join(destRoot, "lang-data");
  ensureDir(langDestDir);
  for (const lang of ["eng", "vie"]) {
    const src = join(
      nodeModules,
      "@tesseract.js-data",
      lang,
      "4.0.0_best_int",
      `${lang}.traineddata.gz`
    );
    copyIfExists(src, join(langDestDir, `${lang}.traineddata.gz`));
  }

  console.log(
    "[copy-tesseract-assets] copied tesseract.js worker + core + lang-data to public/tesseract/"
  );
} catch (error) {
  console.warn(
    "[copy-tesseract-assets] failed to copy tesseract.js assets:",
    error.message
  );
}
