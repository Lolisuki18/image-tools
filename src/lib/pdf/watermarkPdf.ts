import { splitPosition, type GridPosition } from "@/lib/imageCanvas";
import type { Locale } from "@/hooks/useLocale";
import { embedNotoSans } from "./font";
import { getVisualPage } from "./visualPage";

export type WatermarkPdfConfig =
  | {
      mode: "text";
      position: GridPosition;
      opacity: number;
      text: string;
      color: string;
      fontSizePercent: number;
    }
  | { mode: "logo"; position: GridPosition; opacity: number; scalePercent: number };

const MARGIN_FRAC = 0.04;

function hexToRgbFraction(hex: string) {
  const clean = hex.replace("#", "");
  return {
    r: parseInt(clean.slice(0, 2), 16) / 255,
    g: parseInt(clean.slice(2, 4), 16) / 255,
    b: parseInt(clean.slice(4, 6), 16) / 255,
  };
}

export async function compositeWatermarkToPdf(
  fileBytes: ArrayBuffer,
  config: WatermarkPdfConfig,
  logo: { bytes: ArrayBuffer; mimeType: string } | null,
  locale: Locale = "vi"
): Promise<Blob> {
  const { PDFDocument, StandardFonts, degrees, rgb } = await import("pdf-lib");
  const doc = await PDFDocument.load(fileBytes);
  const opacityFrac = config.opacity / 100;
  const [row, col] = splitPosition(config.position);

  if (config.mode === "text") {
    let font = await doc.embedFont(StandardFonts.HelveticaBold);
    try {
      font.encodeText(config.text);
    } catch {
      font = await embedNotoSans(doc, locale);
    }
    const { r, g, b } = hexToRgbFraction(config.color);

    for (const page of doc.getPages()) {
      const { width, height, rotation, toPdf } = getVisualPage(page);
      const fontSize = (config.fontSizePercent / 100) * height;
      const textWidth = font.widthOfTextAtSize(config.text, fontSize);
      const marginX = width * MARGIN_FRAC;
      const marginY = height * MARGIN_FRAC;
      const x =
        col === "left"
          ? marginX
          : col === "right"
            ? width - marginX - textWidth
            : (width - textWidth) / 2;
      const y =
        row === "bottom"
          ? marginY
          : row === "top"
            ? height - marginY - fontSize
            : (height - fontSize) / 2;
      page.drawText(config.text, {
        ...toPdf(x, y),
        rotate: degrees(rotation),
        size: fontSize,
        font,
        color: rgb(r, g, b),
        opacity: opacityFrac,
      });
    }
  } else {
    if (!logo) {
      throw new Error(
        locale === "en" ? "Please choose a logo image" : "Vui lòng chọn ảnh logo"
      );
    }
    if (logo.mimeType !== "image/png" && logo.mimeType !== "image/jpeg") {
      throw new Error(
        locale === "en"
          ? "The logo must be a PNG or JPEG image (WebP isn't supported for PDF watermarks)."
          : "Logo phải là ảnh PNG hoặc JPEG (chưa hỗ trợ WebP cho watermark PDF)."
      );
    }
    const embeddedImage =
      logo.mimeType === "image/png"
        ? await doc.embedPng(logo.bytes)
        : await doc.embedJpg(logo.bytes);

    for (const page of doc.getPages()) {
      const { width, height, rotation, toPdf } = getVisualPage(page);
      const drawWidth = (config.scalePercent / 100) * width;
      const scale = drawWidth / embeddedImage.width;
      const drawHeight = embeddedImage.height * scale;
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
      page.drawImage(embeddedImage, {
        ...toPdf(x, y),
        rotate: degrees(rotation),
        width: drawWidth,
        height: drawHeight,
        opacity: opacityFrac,
      });
    }
  }

  const bytes = await doc.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}
