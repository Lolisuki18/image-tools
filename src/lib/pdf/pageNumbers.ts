import { splitPosition, type GridPosition } from "@/lib/imageCanvas";
import type { Locale } from "@/hooks/useLocale";
import { getVisualPage } from "./visualPage";

export type PageNumberFormat = "number" | "page-of-total";

export type PageNumberConfig = {
  position: GridPosition;
  startAt: number;
  format: PageNumberFormat;
};

const MARGIN = 24; // point, ~8.5mm lề an toàn tính từ mép trang
const FONT_SIZE = 11;

export async function addPageNumbers(
  fileBytes: ArrayBuffer,
  config: PageNumberConfig,
  locale: Locale = "vi"
): Promise<Blob> {
  const { PDFDocument, StandardFonts, degrees, rgb } = await import("pdf-lib");
  const doc = await PDFDocument.load(fileBytes);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();
  const total = pages.length;
  const [row, col] = splitPosition(config.position);

  pages.forEach((page, i) => {
    const pageNumber = config.startAt + i;
    const label =
      config.format === "page-of-total"
        ? locale === "en"
          ? `Page ${pageNumber} of ${total}`
          : `Trang ${pageNumber} / ${total}`
        : String(pageNumber);

    const { width, height, rotation, toPdf } = getVisualPage(page);
    const textWidth = font.widthOfTextAtSize(label, FONT_SIZE);
    const x =
      col === "left"
        ? MARGIN
        : col === "right"
          ? width - MARGIN - textWidth
          : (width - textWidth) / 2;
    const y =
      row === "bottom"
        ? MARGIN
        : row === "top"
          ? height - MARGIN - FONT_SIZE
          : height / 2;

    page.drawText(label, {
      ...toPdf(x, y),
      size: FONT_SIZE,
      font,
      color: rgb(0, 0, 0),
      rotate: degrees(rotation),
    });
  });

  const bytes = await doc.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}
