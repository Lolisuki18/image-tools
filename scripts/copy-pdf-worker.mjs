// Copies pdfjs-dist's worker script + WASM assets into public/ so they can
// be served as static files at runtime (GlobalWorkerOptions.workerSrc and
// getDocument's wasmUrl point at them). This sidesteps a known Turbopack bug
// resolving pdfjs-dist's bundled worker — serving these as plain static
// assets never goes through the bundler at all. The WASM files (jbig2,
// openjpeg, qcms) are used internally by the render pipeline (color-space
// conversion, embedded image decoding) even for simple documents — without
// them at a reachable URL, page.render()'s returned promise never resolves.
import { cpSync, copyFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = join(__dirname, "..");
const pdfjsRoot = join(projectRoot, "node_modules", "pdfjs-dist");
const destDir = join(projectRoot, "public", "pdfjs");

try {
  if (!existsSync(pdfjsRoot)) {
    console.warn(
      "[copy-pdf-worker] pdfjs-dist not found (has `npm install` run yet?) — skipping."
    );
    process.exit(0);
  }
  if (!existsSync(destDir)) {
    mkdirSync(destDir, { recursive: true });
  }

  copyFileSync(
    join(pdfjsRoot, "build", "pdf.worker.min.mjs"),
    join(destDir, "pdf.worker.min.mjs")
  );

  const wasmDir = join(pdfjsRoot, "wasm");
  if (existsSync(wasmDir)) {
    for (const name of readdirSync(wasmDir)) {
      if (name.endsWith(".wasm")) {
        copyFileSync(join(wasmDir, name), join(destDir, name));
      }
    }
  }

  // Needed by the render pipeline for text with the base-14 standard fonts
  // (no embedded font program) and for CJK/composite-font documents —
  // without these reachable at a URL, rendering pages with text hangs.
  const standardFontsDir = join(pdfjsRoot, "standard_fonts");
  if (existsSync(standardFontsDir)) {
    cpSync(standardFontsDir, join(destDir, "standard_fonts"), { recursive: true });
  }
  const cmapsDir = join(pdfjsRoot, "cmaps");
  if (existsSync(cmapsDir)) {
    cpSync(cmapsDir, join(destDir, "cmaps"), { recursive: true });
  }

  console.log("[copy-pdf-worker] copied pdf.js worker + wasm + font assets to public/pdfjs/");
} catch (error) {
  console.warn("[copy-pdf-worker] failed to copy pdf.js assets:", error.message);
}
