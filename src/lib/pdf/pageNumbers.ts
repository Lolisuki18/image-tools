import type { GridPosition } from "@/lib/imageCanvas";
import type { Locale } from "@/hooks/useLocale";

export type PageNumberFormat = "number" | "page-of-total";

export type PageNumberConfig = {
  position: GridPosition;
  startAt: number;
  format: PageNumberFormat;
};

const MARGIN = 24; // point, ~8.5mm lề an toàn tính từ mép trang
const FONT_SIZE = 11;

function splitPosition(position: GridPosition): [
  "top" | "middle" | "bottom",
  "left" | "center" | "right",
] {
  if (position === "center") return ["middle", "center"];
  const [row, col] = position.split("-");
  return [row as "top" | "middle" | "bottom", col as "left" | "center" | "right"];
}

/** Đánh số trang tự động lên mọi trang — dùng font chuẩn Helvetica (không cần
 * nhúng font tùy chỉnh) vì đây là văn bản phụ trợ, không phải nội dung chính. */
export async function addPageNumbers(
  fileBytes: ArrayBuffer,
  config: PageNumberConfig,
  locale: Locale = "vi"
): Promise<Blob> {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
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

    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(label, FONT_SIZE);
    const x =
      col === "left" ? MARGIN : col === "right" ? width - MARGIN - textWidth : (width - textWidth) / 2;
    const y = row === "bottom" ? MARGIN : row === "top" ? height - MARGIN - FONT_SIZE : height / 2;

    page.drawText(label, { x, y, size: FONT_SIZE, font, color: rgb(0, 0, 0) });
  });

  const bytes = await doc.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}
