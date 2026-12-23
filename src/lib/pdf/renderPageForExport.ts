import type { PDFDocumentProxy } from "pdfjs-dist";

export type PdfExportFormat = "jpeg" | "png";

export const EXPORT_MAX_DIMENSION = 2200;
export const PDF_EXPORT_JPEG_QUALITY = 0.9;

const MIME_TYPE: Record<PdfExportFormat, string> = {
  jpeg: "image/jpeg",
  png: "image/png",
};

export async function renderPageForExport(
  doc: PDFDocumentProxy,
  pageNumber: number,
  format: PdfExportFormat,
  quality: number = PDF_EXPORT_JPEG_QUALITY,
  maxDimension: number = EXPORT_MAX_DIMENSION,
  paint?: (ctx: OffscreenCanvasRenderingContext2D) => void
): Promise<Blob> {
  const page = await doc.getPage(pageNumber);
  const unscaledViewport = page.getViewport({ scale: 1 });
  const scale = maxDimension / Math.max(unscaledViewport.width, unscaledViewport.height);
  const viewport = page.getViewport({ scale });

  const canvas = new OffscreenCanvas(viewport.width, viewport.height);

  const renderTask = page.render({
    canvas: canvas as unknown as HTMLCanvasElement,
    viewport,
    intent: "print",
  });
  await renderTask.promise;
  if (paint) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context unavailable");
    paint(ctx);
  }

  return canvas.convertToBlob({
    type: MIME_TYPE[format],
    quality: format === "jpeg" ? quality : undefined,
  });
}
