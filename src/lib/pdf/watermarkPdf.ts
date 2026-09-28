import type { GridPosition } from "@/lib/imageCanvas";
import type { Locale } from "@/hooks/useLocale";

export type WatermarkPdfConfig =
  | { mode: "text"; position: GridPosition; opacity: number; text: string; color: string; fontSizePercent: number }
  | { mode: "logo"; position: GridPosition; opacity: number; scalePercent: number };

// Tính theo % kích thước trang thay vì point cố định — giữ đúng tỷ lệ vị trí
// dù các trang trong file có kích thước khác nhau (A4, Letter, khổ tùy chỉnh...).
const MARGIN_FRAC = 0.04;

function splitPosition(position: GridPosition): [
  "top" | "middle" | "bottom",
  "left" | "center" | "right",
] {
  if (position === "center") return ["middle", "center"];
  const [row, col] = position.split("-");
  return [row as "top" | "middle" | "bottom", col as "left" | "center" | "right"];
}

function hexToRgbFraction(hex: string) {
  const clean = hex.replace("#", "");
  return {
    r: parseInt(clean.slice(0, 2), 16) / 255,
    g: parseInt(clean.slice(2, 4), 16) / 255,
    b: parseInt(clean.slice(4, 6), 16) / 255,
  };
}

/** Đóng dấu chữ/logo mờ lên mọi trang PDF — mirror cấu hình WatermarkConfig
 * của watermark ảnh (imageCanvas.ts) để UI 2 tool nhất quán, chỉ khác cách
 * vẽ (pdf-lib drawText/drawImage trên hệ tọa độ điểm PDF, gốc dưới-trái). */
export async function compositeWatermarkToPdf(
  fileBytes: ArrayBuffer,
  config: WatermarkPdfConfig,
  logo: { bytes: ArrayBuffer; mimeType: string } | null,
  locale: Locale = "vi"
): Promise<Blob> {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const doc = await PDFDocument.load(fileBytes);
  const opacityFrac = config.opacity / 100;
  const [row, col] = splitPosition(config.position);

  if (config.mode === "text") {
    const font = await doc.embedFont(StandardFonts.HelveticaBold);
    const { r, g, b } = hexToRgbFraction(config.color);

    for (const page of doc.getPages()) {
      const { width, height } = page.getSize();
      const fontSize = (config.fontSizePercent / 100) * height;
      const textWidth = font.widthOfTextAtSize(config.text, fontSize);
      const marginX = width * MARGIN_FRAC;
      const marginY = height * MARGIN_FRAC;
      const x =
        col === "left" ? marginX : col === "right" ? width - marginX - textWidth : (width - textWidth) / 2;
      const y =
        row === "bottom" ? marginY : row === "top" ? height - marginY - fontSize : (height - fontSize) / 2;
      page.drawText(config.text, { x, y, size: fontSize, font, color: rgb(r, g, b), opacity: opacityFrac });
    }
  } else {
    if (!logo) {
      throw new Error(locale === "en" ? "Please choose a logo image" : "Vui lòng chọn ảnh logo");
    }
    if (logo.mimeType !== "image/png" && logo.mimeType !== "image/jpeg") {
      throw new Error(
        locale === "en"
          ? "The logo must be a PNG or JPEG image (WebP isn't supported for PDF watermarks)."
          : "Logo phải là ảnh PNG hoặc JPEG (chưa hỗ trợ WebP cho watermark PDF)."
      );
    }
    const embeddedImage =
      logo.mimeType === "image/png" ? await doc.embedPng(logo.bytes) : await doc.embedJpg(logo.bytes);

    for (const page of doc.getPages()) {
      const { width, height } = page.getSize();
      const drawWidth = (config.scalePercent / 100) * width;
      const scale = drawWidth / embeddedImage.width;
      const drawHeight = embeddedImage.height * scale;
      const marginX = width * MARGIN_FRAC;
      const marginY = height * MARGIN_FRAC;
      const x =
        col === "left" ? marginX : col === "right" ? width - marginX - drawWidth : (width - drawWidth) / 2;
      const y =
        row === "bottom" ? marginY : row === "top" ? height - marginY - drawHeight : (height - drawHeight) / 2;
      page.drawImage(embeddedImage, { x, y, width: drawWidth, height: drawHeight, opacity: opacityFrac });
    }
  }

  const bytes = await doc.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}
