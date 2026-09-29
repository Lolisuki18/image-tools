let workerConfigured = false;

export const PDFJS_ASSET_BASE_URL = "/pdfjs/";

export async function ensurePdfWorker() {
  const pdfjsLib = await import("pdfjs-dist");
  if (!workerConfigured) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `${window.location.origin}${PDFJS_ASSET_BASE_URL}pdf.worker.min.mjs`;
    workerConfigured = true;
  }
  return pdfjsLib;
}
