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
  maxDimension: number = EXPORT_MAX_DIMENSION
): Promise<Blob> {
  const page = await doc.getPage(pageNumber);
  const unscaledViewport = page.getViewport({ scale: 1, rotation: 0 });
  const scale = maxDimension / Math.max(unscaledViewport.width, unscaledViewport.height);
  const viewport = page.getViewport({ scale, rotation: 0 });

  const canvas = new OffscreenCanvas(viewport.width, viewport.height);

  const renderTask = page.render({
    canvas: canvas as unknown as HTMLCanvasElement,
    viewport,
    intent: "print",
  });
  await renderTask.promise;

  return canvas.convertToBlob({
    type: MIME_TYPE[format],
    quality: format === "jpeg" ? quality : undefined,
  });
}
