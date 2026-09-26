import type { PDFDocumentProxy } from "pdfjs-dist";

export type PdfExportFormat = "jpeg" | "png";

// ~200 DPI trên khổ Letter (2200/11") hoặc ~188 DPI trên khổ A4 (2200/11.69")
// — đủ "chất lượng in" mà không làm canvas 1 trang phình quá lớn (~25MB tạm
// thời cho 1 trang ở độ phân giải này).
export const EXPORT_MAX_DIMENSION = 2200;
export const PDF_EXPORT_JPEG_QUALITY = 0.9;

const MIME_TYPE: Record<PdfExportFormat, string> = {
  jpeg: "image/jpeg",
  png: "image/png",
};

/**
 * Render 1 trang PDF ở độ phân giải xuất file thật (khác renderPageThumbnail
 * — hàm đó cam kết trả dataUrl nhỏ cho React state, không phù hợp để trộn
 * logic export chất lượng cao vào). Trả thẳng Blob, không vòng qua
 * dataUrl/FileReader (chỉ có ý nghĩa với thumbnail nhỏ, lãng phí ở đây).
 *
 * Không có tham số rotation: trang xuất theo đúng chiều gốc trong PDF —
 * getViewport({rotation: 0}) vẫn tự cộng /Rotate nội tại của trang.
 */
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
    // Bắt buộc giữ "print" — nếu không, việc render sẽ treo vô thời hạn khi
    // tab bị ẩn (pdf.js dùng requestAnimationFrame mặc định, bị tạm dừng khi
    // document.hidden). Xem thumbnail.ts để biết chi tiết bug gốc.
    intent: "print",
  });
  await renderTask.promise;

  return canvas.convertToBlob({
    type: MIME_TYPE[format],
    quality: format === "jpeg" ? quality : undefined,
  });
}
