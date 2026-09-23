let workerConfigured = false;

/** Public URL prefix where scripts/copy-pdf-worker.mjs places pdf.js's worker + WASM assets. */
export const PDFJS_ASSET_BASE_URL = "/pdfjs/";

/**
 * Dynamically imports pdfjs-dist and points its worker at the static copy in
 * public/pdfjs/ (see scripts/copy-pdf-worker.mjs) so the worker is served as
 * a plain static asset instead of going through the bundler — this
 * sidesteps a known Turbopack bug resolving pdfjs-dist's bundled worker.
 */
export async function ensurePdfWorker() {
  const pdfjsLib = await import("pdfjs-dist");
  if (!workerConfigured) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `${window.location.origin}${PDFJS_ASSET_BASE_URL}pdf.worker.min.mjs`;
    workerConfigured = true;
  }
  return pdfjsLib;
}
