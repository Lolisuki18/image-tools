import { encodeCanvas } from "./imageCanvas";
import { type Drawable, loadDrawable, throwIfAborted, getDrawableSize, closeDrawable } from "./imageLoader";

export type FrameBackground = { type: "solid" | "gradient"; colors: string[]; angleDeg?: number };

const PADDING_RATIO = 0.08;
const CORNER_RADIUS_RATIO = 0.02; // × cạnh ngắn hơn của destWidth/destHeight
const TITLEBAR_RATIO = 0.05; // × destWidth
const SHADOW_BLUR_RATIO = 0.03; // × cạnh dài hơn

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function computeFrameLayout(destWidth: number, destHeight: number) {
  const padding = Math.round(Math.max(destWidth, destHeight) * PADDING_RATIO);
  const cornerRadius = clamp(Math.min(destWidth, destHeight) * CORNER_RADIUS_RATIO, 10, 32);
  const titlebarHeight = clamp(destWidth * TITLEBAR_RATIO, 28, 56);
  const shadowBlur = Math.max(destWidth, destHeight) * SHADOW_BLUR_RATIO;
  return { padding, cornerRadius, titlebarHeight, shadowBlur };
}

/** Kích thước canvas cần dựng cho 1 ảnh chụp màn hình có kích thước hiển thị
 * (destWidth × destHeight) — dùng để cấp phát canvas TRƯỚC khi gọi
 * paintScreenshotFrame, cho cả live preview (destWidth/Height đã downscale)
 * lẫn export thật (destWidth/Height = độ phân giải gốc). */
export function computeFrameCanvasSize(destWidth: number, destHeight: number) {
  const { padding, titlebarHeight } = computeFrameLayout(destWidth, destHeight);
  return {
    width: destWidth + padding * 2,
    height: destHeight + titlebarHeight + padding * 2,
  };
}

/** Pure/đồng bộ — dùng chung cho cả live preview canvas lẫn export thật.
 * naturalWidth/naturalHeight là kích thước THẬT của drawable (dùng làm vùng
 * nguồn cho drawImage); destWidth/destHeight là kích thước MUỐN vẽ ra (có thể
 * nhỏ hơn để preview rẻ, hoặc bằng natural để export đầy đủ chất lượng). */
export function paintScreenshotFrame(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  drawable: Drawable,
  naturalWidth: number,
  naturalHeight: number,
  destWidth: number,
  destHeight: number,
  background: FrameBackground
): void {
  const { padding, cornerRadius, titlebarHeight, shadowBlur } = computeFrameLayout(destWidth, destHeight);
  const windowX = padding;
  const windowY = padding;
  const windowWidth = destWidth;
  const windowHeight = titlebarHeight + destHeight;

  ctx.clearRect(0, 0, canvasWidth, canvasHeight);

  // 1. Nền toàn canvas (màu trơn hoặc gradient).
  if (background.type === "solid") {
    ctx.fillStyle = background.colors[0] ?? "#ffffff";
  } else {
    const angle = ((background.angleDeg ?? 135) * Math.PI) / 180;
    const halfW = canvasWidth / 2;
    const halfH = canvasHeight / 2;
    const gradient = ctx.createLinearGradient(
      halfW - Math.cos(angle) * halfW,
      halfH - Math.sin(angle) * halfH,
      halfW + Math.cos(angle) * halfW,
      halfH + Math.sin(angle) * halfH
    );
    const colors = background.colors.length > 0 ? background.colors : ["#ffffff"];
    const step = colors.length > 1 ? 1 / (colors.length - 1) : 0;
    colors.forEach((color, i) => gradient.addColorStop(i * step, color));
    ctx.fillStyle = gradient;
  }
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // 2. Đế đổ bóng — vẽ 1 rounded-rect đặc trong lúc bật shadow để tạo bóng đổ
  // sạch viền, thay vì đổ bóng trực tiếp lên nội dung cửa sổ.
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.25)";
  ctx.shadowBlur = shadowBlur;
  ctx.shadowOffsetY = shadowBlur * 0.3;
  ctx.beginPath();
  ctx.roundRect(windowX, windowY, windowWidth, windowHeight, cornerRadius);
  ctx.fillStyle = "#e2e2e2";
  ctx.fill();
  ctx.restore();

  // 3. Titlebar + ảnh chụp màn hình trong 1 clip path CHUNG — bo tròn đúng cả
  // 4 góc cửa sổ mà không cần tính riêng từng góc.
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(windowX, windowY, windowWidth, windowHeight, cornerRadius);
  ctx.clip();

  ctx.fillStyle = "#e3e3e6";
  ctx.fillRect(windowX, windowY, windowWidth, titlebarHeight);

  const dotRadius = titlebarHeight * 0.16;
  const dotY = windowY + titlebarHeight / 2;
  const dotColors = ["#ff5f57", "#ffbd2e", "#28c840"];
  dotColors.forEach((color, i) => {
    const dotX = windowX + titlebarHeight * 0.7 + i * dotRadius * 3;
    ctx.beginPath();
    ctx.arc(dotX, dotY, dotRadius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  });

  ctx.drawImage(
    drawable,
    0,
    0,
    naturalWidth,
    naturalHeight,
    windowX,
    windowY + titlebarHeight,
    destWidth,
    destHeight
  );
  ctx.restore();
}

/** Full pipeline: load → dựng canvas đúng kích thước → vẽ khung → encode.
 * Luôn xuất PNG (màu phẳng/UI — tránh artifact JPEG), luôn ở độ phân giải gốc
 * (destWidth/Height = naturalWidth/Height), không bao giờ export từ canvas
 * preview đã downscale. */
export async function compositeScreenshotFrameToBlob(
  file: File,
  background: FrameBackground,
  signal?: AbortSignal
): Promise<Blob> {
  throwIfAborted(signal);
  const drawable = await loadDrawable(file);
  if (signal?.aborted) {
    closeDrawable(drawable);
    throw new DOMException("Aborted", "AbortError");
  }

  const { width: sw, height: sh } = getDrawableSize(drawable);
  const { width: canvasWidth, height: canvasHeight } = computeFrameCanvasSize(sw, sh);

  const canvas = document.createElement("canvas");
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    closeDrawable(drawable);
    throw new Error("Trình duyệt không hỗ trợ xử lý ảnh này (có thể ảnh quá lớn)");
  }

  paintScreenshotFrame(ctx, canvasWidth, canvasHeight, drawable, sw, sh, sw, sh, background);
  closeDrawable(drawable);

  return encodeCanvas(canvas, "png", 100, signal);
}
