import type { GridPosition } from "@/lib/imageCanvas";
import type { Locale } from "@/hooks/useLocale";

export type SignPdfConfig = {
  position: GridPosition;
  scalePercent: number;
  /** 0-based — trang được chèn chữ ký, các trang khác giữ nguyên. */
  pageIndex: number;
};

const MARGIN_FRAC = 0.04;

function splitPosition(position: GridPosition): [
  "top" | "middle" | "bottom",
  "left" | "center" | "right",
] {
  if (position === "center") return ["middle", "center"];
  const [row, col] = position.split("-");
  return [row as "top" | "middle" | "bottom", col as "left" | "center" | "right"];
}

/** Chèn ảnh chữ ký (vẽ tay hoặc upload) lên đúng 1 trang đã chọn — khác
 * watermarkPdf.ts vốn áp dụng cho MỌI trang. */
export async function signPdfPage(
  fileBytes: ArrayBuffer,
  signature: { bytes: ArrayBuffer; mimeType: string },
  config: SignPdfConfig,
  locale: Locale = "vi"
): Promise<Blob> {
  const { PDFDocument } = await import("pdf-lib");
  const doc = await PDFDocument.load(fileBytes);
  const pages = doc.getPages();
  const page = pages[config.pageIndex];
  if (!page) {
    throw new Error(
      locale === "en" ? `Page ${config.pageIndex + 1} doesn't exist` : `Trang ${config.pageIndex + 1} không tồn tại`
    );
  }
  if (signature.mimeType !== "image/png" && signature.mimeType !== "image/jpeg") {
    throw new Error(
      locale === "en"
        ? "The signature must be a PNG or JPEG image (WebP isn't supported)."
        : "Chữ ký phải là ảnh PNG hoặc JPEG (chưa hỗ trợ WebP)."
    );
  }

  const embedded =
    signature.mimeType === "image/png" ? await doc.embedPng(signature.bytes) : await doc.embedJpg(signature.bytes);

  const { width, height } = page.getSize();
  const drawWidth = (config.scalePercent / 100) * width;
  const scale = drawWidth / embedded.width;
  const drawHeight = embedded.height * scale;
  const [row, col] = splitPosition(config.position);
  const marginX = width * MARGIN_FRAC;
  const marginY = height * MARGIN_FRAC;
  const x = col === "left" ? marginX : col === "right" ? width - marginX - drawWidth : (width - drawWidth) / 2;
  const y = row === "bottom" ? marginY : row === "top" ? height - marginY - drawHeight : (height - drawHeight) / 2;

  page.drawImage(embedded, { x, y, width: drawWidth, height: drawHeight });

  const bytes = await doc.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}
