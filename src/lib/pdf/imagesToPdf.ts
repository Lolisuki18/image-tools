import {
  loadDrawable,
  getDrawableSize,
  closeDrawable,
  throwIfAborted,
} from "../imageLoader";
import { resolveImageFormat } from "../imageCanvas";
import type { Locale } from "@/hooks/useLocale";

export type ImageToPdfRotation = 0 | 90 | 180 | 270;

export type ImagePdfSource = {
  id: string;
  file: File;
  rotation: ImageToPdfRotation;
};

const ASSUMED_DPI = 96;
const PT_PER_PX = 72 / ASSUMED_DPI; // = 0.75

const JPEG_EMBED_QUALITY = 0.92;

function encodeCanvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality?: number,
  locale: Locale = "vi"
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob
          ? resolve(blob)
          : reject(
              new Error(
                locale === "en"
                  ? "Couldn't process this image"
                  : "Không thể xử lý ảnh này"
              )
            ),
      mimeType,
      quality
    );
  });
}

export async function imagesToPdfBlob(
  images: ImagePdfSource[],
  signal?: AbortSignal,
  onProgress?: (processed: number, total: number) => void,
  locale: Locale = "vi"
): Promise<Blob> {
  const { PDFDocument } = await import("pdf-lib");
  const outDoc = await PDFDocument.create();

  for (let i = 0; i < images.length; i++) {
    throwIfAborted(signal);
    const { file, rotation } = images[i];

    const drawable = await loadDrawable(file);
    const { width, height } = getDrawableSize(drawable);

    const rawFormat = resolveImageFormat(file.type); // "jpeg" | "png" | "webp"

    const embedFormat: "jpeg" | "png" = rawFormat === "png" ? "png" : "jpeg";
    const needsWhiteFill = embedFormat === "jpeg" && rawFormat !== "jpeg";

    const swapped = rotation === 90 || rotation === 270;
    const canvasWidth = swapped ? height : width;
    const canvasHeight = swapped ? width : height;

    const canvas = document.createElement("canvas");
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      closeDrawable(drawable);
      throw new Error(
        locale === "en"
          ? "The browser doesn't support processing this image (it may be too large)"
          : "Trình duyệt không hỗ trợ xử lý ảnh này (có thể ảnh quá lớn)"
      );
    }

    if (needsWhiteFill) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    }
    ctx.translate(canvasWidth / 2, canvasHeight / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.drawImage(drawable, -width / 2, -height / 2, width, height);
    closeDrawable(drawable);

    const mimeType = embedFormat === "jpeg" ? "image/jpeg" : "image/png";
    const blob = await encodeCanvasToBlob(
      canvas,
      mimeType,
      embedFormat === "jpeg" ? JPEG_EMBED_QUALITY : undefined,
      locale
    );
    const bytes = await blob.arrayBuffer();
    const pdfImage =
      embedFormat === "jpeg"
        ? await outDoc.embedJpg(bytes)
        : await outDoc.embedPng(bytes);

    const widthPt = canvasWidth * PT_PER_PX;
    const heightPt = canvasHeight * PT_PER_PX;
    const page = outDoc.addPage([widthPt, heightPt]);
    page.drawImage(pdfImage, { x: 0, y: 0, width: widthPt, height: heightPt });

    onProgress?.(i + 1, images.length);
  }

  const bytes = await outDoc.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}
