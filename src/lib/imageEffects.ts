import type { ImageFormat } from "./imageConversion";
import { encodeCanvas } from "./imageCanvas";
import { type Drawable, loadDrawable, throwIfAborted, getDrawableSize, closeDrawable } from "./imageLoader";
import type { Locale } from "@/hooks/useLocale";

/** Tọa độ tự nhiên (natural px) của ảnh gốc — không phải px hiển thị. */
export type CensorRectPx = { x: number; y: number; width: number; height: number };
export type CensorEffectKind = "blur" | "pixelate" | "solid";
export type CensorIntensity = "light" | "medium" | "strong";
export type CensorEffect = { kind: CensorEffectKind; intensity: CensorIntensity };

const BLUR_RATIO: Record<CensorIntensity, number> = { light: 0.06, medium: 0.12, strong: 0.22 };
// Càng ít block càng thô (pixelate mạnh hơn).
const PIXELATE_BLOCKS: Record<CensorIntensity, number> = { light: 24, medium: 12, strong: 6 };
// Màu khối che đặc — không có "mức độ", luôn che kín 100% nội dung bên dưới.
const SOLID_FILL_COLOR = "#111827";

/** Pure/đồng bộ — vẽ lên context đã có sẵn ảnh nét gốc. Dùng chung cho cả live
 * preview canvas lẫn pipeline export blob, đảm bảo preview không lệch export. */
export function paintCensorRects(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  drawable: Drawable,
  rects: CensorRectPx[],
  effect: CensorEffect
): void {
  if (canvasWidth <= 0 || canvasHeight <= 0) return;
  const { width: drawW, height: drawH } = getDrawableSize(drawable);
  const scaleX = drawW > 0 ? drawW / canvasWidth : 1;
  const scaleY = drawH > 0 ? drawH / canvasHeight : 1;

  for (const rect of rects) {
    if (rect.width <= 0 || rect.height <= 0) continue;
    const shorterSide = Math.min(rect.width, rect.height);
    ctx.save();
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.width, rect.height);
    ctx.clip();

    if (effect.kind === "blur") {
      const blurPx = Math.max(2, Math.round(shorterSide * BLUR_RATIO[effect.intensity]));
      // Chỉ vẽ lại 1 vùng nhỏ quanh rect (rect + padding = blurPx*2, clamp
      // trong canvas), KHÔNG redraw toàn bộ ảnh gốc — với ảnh chụp điện thoại
      // độ phân giải cao (~12MP), redraw cả ảnh cho mỗi rect sẽ tốn
      // rasterization dù đã có clip(); vẽ đúng vùng cần blur + đủ viền ngoài
      // để lấy mẫu pixel xung quanh là đủ, rẻ hơn nhiều trên máy yếu.
      const padding = blurPx * 2;
      const srcX = Math.max(0, rect.x - padding);
      const srcY = Math.max(0, rect.y - padding);
      const srcW = Math.min(canvasWidth, rect.x + rect.width + padding) - srcX;
      const srcH = Math.min(canvasHeight, rect.y + rect.height + padding) - srcY;
      ctx.filter = `blur(${blurPx}px)`;
      ctx.drawImage(
        drawable,
        srcX * scaleX,
        srcY * scaleY,
        srcW * scaleX,
        srcH * scaleY,
        srcX,
        srcY,
        srcW,
        srcH
      );
    } else if (effect.kind === "solid") {
      // Che kín hoàn toàn bằng khối màu đặc — không thể khôi phục lại nội
      // dung gốc bên dưới bằng bất kỳ thuật toán khử nhiễu/giải mờ nào, khác
      // với blur/pixelate vốn vẫn giữ lại phần nào thông tin gốc.
      ctx.fillStyle = SOLID_FILL_COLOR;
      ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
    } else {
      const blocks = PIXELATE_BLOCKS[effect.intensity];
      const cols = Math.max(1, Math.round((rect.width / shorterSide) * blocks));
      const rows = Math.max(1, Math.round((rect.height / shorterSide) * blocks));
      const tiny = document.createElement("canvas");
      tiny.width = cols;
      tiny.height = rows;
      const tinyCtx = tiny.getContext("2d");
      if (tinyCtx) {
        tinyCtx.drawImage(
          drawable,
          rect.x * scaleX,
          rect.y * scaleY,
          rect.width * scaleX,
          rect.height * scaleY,
          0,
          0,
          cols,
          rows
        ); // downscale
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(tiny, 0, 0, cols, rows, rect.x, rect.y, rect.width, rect.height); // upscale, vỡ khối
      }
    }
    ctx.restore(); // khôi phục cả ctx.filter lẫn ctx.imageSmoothingEnabled về trạng thái trước đó
  }
}

/** Full pipeline: load → vẽ ảnh nét gốc → che các rect → encode. Mirrors
 * compositeWatermarkToBlob's abort/close discipline. */
export async function compositeCensorToBlob(
  file: File,
  rects: CensorRectPx[],
  effect: CensorEffect,
  outputFormat: ImageFormat,
  quality: number,
  signal?: AbortSignal,
  locale: Locale = "vi"
): Promise<Blob> {
  throwIfAborted(signal);
  const drawable = await loadDrawable(file);
  if (signal?.aborted) {
    closeDrawable(drawable);
    throw new DOMException("Aborted", "AbortError");
  }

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

  ctx.drawImage(drawable, 0, 0);
  paintCensorRects(ctx, width, height, drawable, rects, effect);
  closeDrawable(drawable);

  return encodeCanvas(canvas, outputFormat, quality, signal, locale);
}
