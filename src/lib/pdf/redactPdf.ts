import type { Locale } from "@/lib/localePath";
import { rasterizePdf } from "./compress";
import { getVisualPage } from "./visualPage";

/** Vùng che, theo tỉ lệ 0–1 của trang, gốc trên-trái. */
export type RedactBox = { x: number; y: number; width: number; height: number };

const MAX_DIMENSION = 2200;
const JPEG_QUALITY = 0.88;

export async function getPdfPageSizes(bytes: ArrayBuffer) {
  const { PDFDocument } = await import("pdf-lib");
  const doc = await PDFDocument.load(bytes);
  return doc.getPages().map((page) => {
    const { width, height } = getVisualPage(page);
    return { width, height };
  });
}

/**
 * Bôi đen vùng chọn rồi dựng lại TOÀN BỘ file từ ảnh trang. Không chép trang nào từ file gốc:
 * tài nguyên dùng chung, form hay link có thể kéo theo nội dung đã che.
 */
export function redactPdf(
  bytes: ArrayBuffer,
  fileName: string,
  boxes: Record<number, RedactBox[]>,
  onProgress?: (processed: number, total: number) => void,
  locale: Locale = "vi",
  signal?: AbortSignal
): Promise<Blob> {
  return rasterizePdf(bytes, fileName, {
    maxDimension: MAX_DIMENSION,
    quality: JPEG_QUALITY,
    onProgress,
    locale,
    signal,
    paint: (ctx, pageIndex) => {
      const { width, height } = ctx.canvas;
      ctx.resetTransform();
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#000000";
      for (const box of boxes[pageIndex] ?? []) {
        // Làm tròn ra ngoài để mép vùng che không còn sót nét chữ mờ.
        const left = Math.floor(box.x * width);
        const top = Math.floor(box.y * height);
        ctx.fillRect(
          left,
          top,
          Math.ceil((box.x + box.width) * width) - left,
          Math.ceil((box.y + box.height) * height) - top
        );
      }
    },
  });
}
