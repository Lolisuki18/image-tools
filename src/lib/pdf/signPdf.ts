import { splitPosition, type GridPosition } from "@/lib/imageCanvas";
import type { Locale } from "@/hooks/useLocale";
import { getVisualPage } from "./visualPage";

export type SignPdfConfig = {
  position: GridPosition;
  scalePercent: number;
  pageIndices: number[];
};

export const MARGIN_FRAC = 0.04;

export { splitPosition };

export async function signPdfPages(
  fileBytes: ArrayBuffer,
  signature: { bytes: ArrayBuffer; mimeType: string },
  config: SignPdfConfig,
  locale: Locale = "vi"
): Promise<Blob> {
  if (config.pageIndices.length === 0) {
    throw new Error(
      locale === "en" ? "Select at least 1 page to sign." : "Chọn ít nhất 1 trang để ký."
    );
  }

  const { PDFDocument, degrees } = await import("pdf-lib");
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
    signature.mimeType === "image/png"
      ? await doc.embedPng(signature.bytes)
      : await doc.embedJpg(signature.bytes);
  const [row, col] = splitPosition(config.position);

  for (const pageIndex of config.pageIndices) {
    const page = pages[pageIndex];
    if (!page) {
      throw new Error(
        locale === "en"
          ? `Page ${pageIndex + 1} doesn't exist`
          : `Trang ${pageIndex + 1} không tồn tại`
      );
    }

    const { width, height, rotation, toPdf } = getVisualPage(page);
    const drawWidth = (config.scalePercent / 100) * width;
    const scale = drawWidth / embedded.width;
    const drawHeight = embedded.height * scale;
    const marginX = width * MARGIN_FRAC;
    const marginY = height * MARGIN_FRAC;
    const x =
      col === "left"
        ? marginX
        : col === "right"
          ? width - marginX - drawWidth
          : (width - drawWidth) / 2;
    const y =
      row === "bottom"
        ? marginY
        : row === "top"
          ? height - marginY - drawHeight
          : (height - drawHeight) / 2;

    page.drawImage(embedded, {
      ...toPdf(x, y),
      width: drawWidth,
      height: drawHeight,
      rotate: degrees(rotation),
    });
  }

  const bytes = await doc.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}
