import type { GridPosition } from "@/lib/imageCanvas";
import type { Locale } from "@/hooks/useLocale";

export type SignPdfConfig = {
  position: GridPosition;
  scalePercent: number;
  /** 0-based, danh sách trang được chèn chữ ký — trang khác giữ nguyên. */
  pageIndices: number[];
};

/** Dùng chung với preview (SignPdfPreview.tsx) để tính vị trí overlay khớp
 * 1:1 với kết quả xuất thật — xem comment tại đó về việc đảo trục Y giữa hệ
 * tọa độ PDF (gốc dưới-trái) và canvas/CSS (gốc trên-trái). */
export const MARGIN_FRAC = 0.04;

export function splitPosition(position: GridPosition): [
  "top" | "middle" | "bottom",
  "left" | "center" | "right",
] {
  if (position === "center") return ["middle", "center"];
  const [row, col] = position.split("-");
  return [row as "top" | "middle" | "bottom", col as "left" | "center" | "right"];
}

/** Chèn ảnh chữ ký (vẽ tay hoặc upload) lên các trang đã chọn — khác
 * watermarkPdf.ts vốn áp dụng cho MỌI trang không điều kiện. */
export async function signPdfPages(
  fileBytes: ArrayBuffer,
  signature: { bytes: ArrayBuffer; mimeType: string },
  config: SignPdfConfig,
  locale: Locale = "vi"
): Promise<Blob> {
  if (config.pageIndices.length === 0) {
    throw new Error(locale === "en" ? "Select at least 1 page to sign." : "Chọn ít nhất 1 trang để ký.");
  }

  const { PDFDocument } = await import("pdf-lib");
  const doc = await PDFDocument.load(fileBytes);
  const pages = doc.getPages();

  if (signature.mimeType !== "image/png" && signature.mimeType !== "image/jpeg") {
    throw new Error(
      locale === "en"
        ? "The signature must be a PNG or JPEG image (WebP isn't supported)."
        : "Chữ ký phải là ảnh PNG hoặc JPEG (chưa hỗ trợ WebP)."
    );
  }

  const embedded =
    signature.mimeType === "image/png" ? await doc.embedPng(signature.bytes) : await doc.embedJpg(signature.bytes);
  const [row, col] = splitPosition(config.position);

  for (const pageIndex of config.pageIndices) {
    const page = pages[pageIndex];
    if (!page) {
      throw new Error(
        locale === "en" ? `Page ${pageIndex + 1} doesn't exist` : `Trang ${pageIndex + 1} không tồn tại`
      );
    }

    const { width, height } = page.getSize();
    const drawWidth = (config.scalePercent / 100) * width;
    const scale = drawWidth / embedded.width;
    const drawHeight = embedded.height * scale;
    const marginX = width * MARGIN_FRAC;
    const marginY = height * MARGIN_FRAC;
    const x = col === "left" ? marginX : col === "right" ? width - marginX - drawWidth : (width - drawWidth) / 2;
    const y = row === "bottom" ? marginY : row === "top" ? height - marginY - drawHeight : (height - drawHeight) / 2;

    page.drawImage(embedded, { x, y, width: drawWidth, height: drawHeight });
  }

  const bytes = await doc.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}
