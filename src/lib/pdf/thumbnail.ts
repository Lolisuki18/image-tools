import { ensurePdfWorker, PDFJS_ASSET_BASE_URL } from "./pdfWorker";
import { EncryptedPdfError } from "./errors";
import type { PDFDocumentProxy } from "pdfjs-dist";
import type { Locale } from "@/hooks/useLocale";

export type PdfRotation = 0 | 90 | 180 | 270;

export type LoadedPdfDocument = {
  doc: PDFDocumentProxy;
  /** Releases the worker-side document and its network/loading resources. */
  destroy: () => Promise<void>;
};

/**
 * Loads a PDF for thumbnail rendering. Call once per file, then render every
 * page from the returned `doc` — do NOT call getDocument per page, that would
 * re-parse the whole file each time.
 */
export async function loadPdfDocument(
  fileBytes: ArrayBuffer,
  fileName: string,
  locale: Locale = "vi"
): Promise<LoadedPdfDocument> {
  const pdfjsLib = await ensurePdfWorker();
  const assetBaseUrl = `${window.location.origin}${PDFJS_ASSET_BASE_URL}`;
  // pdfjs-dist transfers/detaches the TypedArray it's given to the worker —
  // pass a clone so the caller's original fileBytes stays usable afterward
  // (needed again later for the pdf-lib merge step).
  const loadingTask = pdfjsLib.getDocument({
    data: fileBytes.slice(0),
    wasmUrl: assetBaseUrl,
    standardFontDataUrl: `${assetBaseUrl}standard_fonts/`,
    cMapUrl: `${assetBaseUrl}cmaps/`,
    cMapPacked: true,
  });
  try {
    const doc = await loadingTask.promise;
    return { doc, destroy: () => loadingTask.destroy() };
  } catch (error) {
    if (error instanceof pdfjsLib.PasswordException) {
      throw new EncryptedPdfError(fileName, locale);
    }
    throw error;
  }
}

export type PageThumbnail = {
  dataUrl: string;
  /** Kích thước trang ở scale 1 (theo userRotation đã truyền vào) — trả kèm
   * vì caller đã cần y hệt giá trị này (unscaledViewport) cho việc khác, để
   * tránh phải tự gọi lại `doc.getPage()` + `getViewport()` lần nữa. */
  width: number;
  height: number;
  /**
   * The page's OWN intrinsic /Rotate value (e.g. a scanned page already
   * stored sideways at 90°), independent of anything the user chooses in
   * the UI. pdf.js's `rotation` viewport param is ADDED to this value when
   * rendering, but pdf-lib's `setRotation` at merge time is ABSOLUTE — so
   * the merge step must combine `originalRotation + userRotation`, never
   * pass the user's rotation alone, or an untouched page would lose its
   * original rotation in the output.
   */
  originalRotation: PdfRotation;
};

/**
 * Renders one page to a small preview image. Thumbnails are kept small
 * (maxDimension) and encoded as JPEG at moderate quality — a full-scale PNG
 * data URL can run 500KB-1MB per page, which would bloat React state badly
 * for a many-page document; a 400px JPEG at quality 0.6 is ~10-20KB.
 */
export async function renderPageThumbnail(
  doc: PDFDocumentProxy,
  pageNumber: number,
  userRotation: PdfRotation,
  maxDimension = 400
): Promise<PageThumbnail> {
  const page = await doc.getPage(pageNumber);
  const originalRotation = (((page.rotate % 360) + 360) % 360) as PdfRotation;
  const unscaledViewport = page.getViewport({ scale: 1, rotation: userRotation });
  const scale = maxDimension / Math.max(unscaledViewport.width, unscaledViewport.height);
  const viewport = page.getViewport({ scale, rotation: userRotation });

  const canvas = new OffscreenCanvas(viewport.width, viewport.height);

  const renderTask = page.render({
    canvas: canvas as unknown as HTMLCanvasElement,
    viewport,
    // pdf.js schedules its internal render loop via requestAnimationFrame
    // unless intent is "print" (PDFPageProxy.render passes
    // `useRequestAnimationFrame: !intentPrint` down internally). rAF
    // callbacks are suspended for a hidden/backgrounded document, which
    // would silently hang thumbnail rendering whenever the tab isn't
    // focused. "print" intent switches scheduling to a plain microtask
    // loop instead, unaffected by tab visibility — and we only need the
    // static visual content for a thumbnail anyway, not interactive
    // screen-only annotations.
    intent: "print",
  });
  await renderTask.promise;

  const blob = await canvas.convertToBlob({ type: "image/jpeg", quality: 0.6 });
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

  return { dataUrl, width: unscaledViewport.width, height: unscaledViewport.height, originalRotation };
}
