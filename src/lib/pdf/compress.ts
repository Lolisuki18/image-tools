import { loadPdfDocument } from "./thumbnail";
import { renderPageForExport } from "./renderPageForExport";
import type { Locale } from "@/hooks/useLocale";

export type CompressPdfLevel = "light" | "balanced" | "strong";

/** `maxDimension` = cạnh dài nhất của ảnh trang (px) — ~136 dpi với khổ A4 ở mức 1600. */
export const COMPRESS_PDF_LEVELS: Record<
  CompressPdfLevel,
  { maxDimension: number; quality: number }
> = {
  light: { maxDimension: 2200, quality: 0.85 },
  balanced: { maxDimension: 1600, quality: 0.7 },
  strong: { maxDimension: 1100, quality: 0.55 },
};

export function compressionSavedPercent(originalSize: number, newSize: number): number {
  if (originalSize <= 0) return 0;
  return Math.round(((originalSize - newSize) / originalSize) * 100);
}

/**
 * Nén PDF bằng cách vẽ từng trang thành ảnh JPEG rồi dựng lại PDF cùng kích
 * thước trang. Hiệu quả với PDF scan/ảnh; đổi lại chữ không còn chọn/tìm được.
 * Với PDF chủ yếu là chữ vector, kết quả có thể LỚN hơn bản gốc — caller nên so
 * sánh dung lượng trước khi cho người dùng tải.
 */
export function compressPdfByRasterizing(
  fileBytes: ArrayBuffer,
  fileName: string,
  level: CompressPdfLevel,
  options: RasterizeOptions = {}
): Promise<Blob> {
  return rasterizePdf(fileBytes, fileName, { ...COMPRESS_PDF_LEVELS[level], ...options });
}

type RasterizeOptions = {
  signal?: AbortSignal;
  onProgress?: (processed: number, total: number) => void;
  locale?: Locale;
};

/** Dựng lại PDF chỉ từ ảnh của từng trang. `paint` vẽ thêm lên trang trước khi lưu ảnh. */
export async function rasterizePdf(
  fileBytes: ArrayBuffer,
  fileName: string,
  options: RasterizeOptions & {
    maxDimension: number;
    quality: number;
    paint?: (ctx: OffscreenCanvasRenderingContext2D, pageIndex: number) => void;
  }
): Promise<Blob> {
  const { signal, onProgress, locale = "vi", maxDimension, quality, paint } = options;

  const { PDFDocument } = await import("pdf-lib");
  const loaded = await loadPdfDocument(fileBytes, fileName, locale);
  try {
    const total = loaded.doc.numPages;
    const outDoc = await PDFDocument.create();

    for (let pageNumber = 1; pageNumber <= total; pageNumber++) {
      if (signal?.aborted) throw new DOMException("Aborted", "AbortError");

      const page = await loaded.doc.getPage(pageNumber);
      // Kích thước trang theo điểm (pt) kèm xoay gốc của trang.
      const { width, height } = page.getViewport({ scale: 1 });

      const jpeg = await renderPageForExport(
        loaded.doc,
        pageNumber,
        "jpeg",
        quality,
        maxDimension,
        paint && ((ctx) => paint(ctx, pageNumber - 1))
      );
      const image = await outDoc.embedJpg(await jpeg.arrayBuffer());
      const outPage = outDoc.addPage([width, height]);
      outPage.drawImage(image, { x: 0, y: 0, width, height });

      page.cleanup();
      onProgress?.(pageNumber, total);
      // Nhường luồng chính để thanh tiến độ cập nhật giữa các trang.
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    }

    const bytes = await outDoc.save();
    return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
  } finally {
    await loaded.destroy();
  }
}
