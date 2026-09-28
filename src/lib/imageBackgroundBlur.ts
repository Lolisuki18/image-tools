import { encodeCanvas, resolveImageFormat } from "./imageCanvas";
import { loadDrawable, getDrawableSize, closeDrawable } from "./imageLoader";
import type { Locale } from "@/hooks/useLocale";

// Làm mềm viền cutout khi vẽ đè lên base đã blur — giảm "viền ma" (ghosting
// halo) do màu chủ thể bị nhòe tràn ra nền xung quanh khi blur cả ảnh gốc.
// Không xử lý triệt để (cần xóa/lấp chủ thể trên base rồi mới blur, tốn thêm
// 1 lượt inpainting) — đánh đổi hợp lý cho 1 tool đơn giản, rẻ.
const EDGE_FEATHER_PX = 1.5;

/**
 * Ghép ảnh nền đã làm mờ + chủ thể sắc nét (cutout đã có alpha, tính sẵn từ
 * @imgly/background-removal) thành 1 ảnh hiệu ứng bokeh. `blurAmount` là %
 * (0-100) từ slider UI, quy đổi ra bán kính blur theo % cạnh ngắn của ảnh để
 * hiệu ứng nhất quán bất kể độ phân giải ảnh đầu vào.
 */
export async function compositeBackgroundBlur(
  originalFile: File,
  foregroundCutoutBlob: Blob,
  blurAmount: number,
  locale: Locale = "vi"
): Promise<Blob> {
  const drawable = await loadDrawable(originalFile);
  const { width, height } = getDrawableSize(drawable);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    closeDrawable(drawable);
    throw new Error(
      locale === "en"
        ? "The browser doesn't support processing this image (it may be too large)"
        : "Trình duyệt không hỗ trợ xử lý ảnh này (có thể ảnh quá lớn)"
    );
  }

  const blurPx = Math.max(1, Math.round((blurAmount / 100) * Math.min(width, height) * 0.05));
  ctx.filter = `blur(${blurPx}px)`;
  ctx.drawImage(drawable, 0, 0, width, height);
  ctx.filter = "none";
  closeDrawable(drawable);

  const cutout = await createImageBitmap(foregroundCutoutBlob);
  ctx.filter = `blur(${EDGE_FEATHER_PX}px)`;
  ctx.drawImage(cutout, 0, 0, width, height);
  ctx.filter = "none";
  cutout.close();

  return encodeCanvas(canvas, resolveImageFormat(originalFile.type), 92, undefined, locale);
}
