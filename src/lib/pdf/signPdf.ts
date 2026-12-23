import { splitPosition, type GridPosition } from "@/lib/imageCanvas";
import type { Locale } from "@/hooks/useLocale";
import { getVisualPage } from "./visualPage";

export type SignPdfConfig = {
  position: GridPosition;
  /** Vị trí kéo thả (góc trên-trái, tỉ lệ 0–1 của trang); có thì bỏ qua `position`. */
  customPosition?: { x: number; y: number } | null;
  scalePercent: number;
  pageIndices: number[];
};

const MARGIN_FRAC = 0.04;

type Size = { width: number; height: number };

/** Khung chữ ký theo tỉ lệ trang, gốc trên-trái. Dùng chung cho xem trước và xuất file. */
export function signatureBox(
  page: Size,
  image: Size,
  config: Pick<SignPdfConfig, "position" | "customPosition" | "scalePercent">
) {
  const width = config.scalePercent / 100;
  const height = (width * page.width * image.height) / image.width / page.height;
  if (config.customPosition) {
    const clamp = (value: number, size: number) => Math.max(0, Math.min(value, 1 - size));
    return {
      x: clamp(config.customPosition.x, width),
      y: clamp(config.customPosition.y, height),
      width,
      height,
    };
  }
  const [row, col] = splitPosition(config.position);
  const x =
    col === "left"
      ? MARGIN_FRAC
      : col === "right"
        ? 1 - MARGIN_FRAC - width
        : (1 - width) / 2;
  const y =
    row === "top"
      ? MARGIN_FRAC
      : row === "bottom"
        ? 1 - MARGIN_FRAC - height
        : (1 - height) / 2;
  return { x, y, width, height };
}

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
    const box = signatureBox({ width, height }, embedded, config);

    page.drawImage(embedded, {
      ...toPdf(box.x * width, (1 - box.y - box.height) * height),
      width: box.width * width,
      height: box.height * height,
      rotate: degrees(rotation),
    });
  }

  const bytes = await doc.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}
