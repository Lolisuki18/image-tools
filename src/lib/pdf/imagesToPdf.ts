import { loadDrawable, getDrawableSize, closeDrawable, throwIfAborted } from "../imageLoader";
import { resolveImageFormat } from "../imageCanvas";
import type { Locale } from "@/hooks/useLocale";

export type ImageToPdfRotation = 0 | 90 | 180 | 270;

export type ImagePdfSource = {
  id: string;
  file: File;
  rotation: ImageToPdfRotation;
};

// Pixel ảnh được coi là "reference pixel" chuẩn của web (1/96 inch) — PDF
// point là 1/72 inch, nên phải quy đổi trước khi addPage/drawImage.
const ASSUMED_DPI = 96;
const PT_PER_PX = 72 / ASSUMED_DPI; // = 0.75

// Ảnh được nhúng vĩnh viễn vào file PDF (không phải preview tạm) — giữ chất
// lượng cao hơn mức mặc định thường dùng cho thumbnail/preview.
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
          : reject(new Error(locale === "en" ? "Couldn't process this image" : "Không thể xử lý ảnh này")),
      mimeType,
      quality
    );
  });
}

/**
 * Nhúng từng ảnh vào 1 trang PDF mới, kích thước trang vừa khít đúng kích
 * thước ảnh (không khổ giấy cố định, không viền). Xử lý tuần tự (không
 * Promise.all) để giới hạn bộ nhớ đỉnh khi có nhiều ảnh lớn.
 */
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

    // pdf-lib không xử lý EXIF chút nào — đây là bước DUY NHẤT sửa đúng
    // chiều ảnh, không bao giờ được nhúng thẳng bytes gốc của file.
    const drawable = await loadDrawable(file);
    const { width, height } = getDrawableSize(drawable);

    const rawFormat = resolveImageFormat(file.type); // "jpeg" | "png" | "webp"
    // pdf-lib chỉ có embedJpg/embedPng, không có embedWebp — WebP luôn phải
    // chuyển sang JPEG (không phải PNG, để PDF nhiều trang gọn nhẹ hơn cho
    // mục đích gửi email), và vì không biết trước ảnh có alpha hay không nên
    // bắt buộc tô nền trắng.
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
    const pdfImage = embedFormat === "jpeg" ? await outDoc.embedJpg(bytes) : await outDoc.embedPng(bytes);

    const widthPt = canvasWidth * PT_PER_PX;
    const heightPt = canvasHeight * PT_PER_PX;
    const page = outDoc.addPage([widthPt, heightPt]);
    // Trang đã được tạo đúng khít kích thước ảnh nên x:0, y:0 là đủ để ảnh
    // tràn viền tuyệt đối (full-bleed), không cần bù trừ căn giữa gì thêm.
    page.drawImage(pdfImage, { x: 0, y: 0, width: widthPt, height: heightPt });

    onProgress?.(i + 1, images.length);
  }

  const bytes = await outDoc.save();
  // pdf-lib's Uint8Array is typed against ArrayBufferLike (permits
  // SharedArrayBuffer), while Blob's constructor wants the stricter
  // ArrayBuffer-backed view — copy into a fresh, plainly-typed Uint8Array.
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}
