import { getPaletteSync } from "colorthief";
import { encodeCanvas } from "./imageCanvas";
import {
  type Drawable,
  loadDrawable,
  throwIfAborted,
  getDrawableSize,
  closeDrawable,
} from "./imageLoader";
import type { Locale } from "@/hooks/useLocale";

export type FrameBackground = {
  type: "solid" | "gradient";
  colors: string[];
  angleDeg?: number;
};
export type FrameStyle = "macos" | "browser" | "plain";

export type FrameOptions = {
  paddingRatio?: number;
  shadowIntensity?: number;
  frameStyle?: FrameStyle;
  addressBarText?: string;
};

const DEFAULT_PADDING_RATIO = 0.08;
const DEFAULT_SHADOW_INTENSITY = 1;
const DEFAULT_FRAME_STYLE: FrameStyle = "macos";

const CORNER_RADIUS_RATIO = 0.02;
const TITLEBAR_RATIO = 0.05;
const SHADOW_BLUR_RATIO = 0.03;

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function truncateToWidth(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let low = 0;
  let high = text.length;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    const candidate = `${text.slice(0, mid)}…`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      low = mid;
    } else {
      high = mid - 1;
    }
  }
  return low > 0 ? `${text.slice(0, low)}…` : "";
}

function resolveOptions(options?: FrameOptions) {
  return {
    paddingRatio: options?.paddingRatio ?? DEFAULT_PADDING_RATIO,
    shadowIntensity: clamp(options?.shadowIntensity ?? DEFAULT_SHADOW_INTENSITY, 0, 1),
    frameStyle: options?.frameStyle ?? DEFAULT_FRAME_STYLE,
    addressBarText: options?.addressBarText?.trim() ?? "",
  };
}

function computeFrameLayout(
  destWidth: number,
  destHeight: number,
  options?: FrameOptions
) {
  const { paddingRatio, shadowIntensity, frameStyle, addressBarText } =
    resolveOptions(options);
  const padding = Math.round(Math.max(destWidth, destHeight) * paddingRatio);
  const cornerRadius = clamp(
    Math.min(destWidth, destHeight) * CORNER_RADIUS_RATIO,
    10,
    32
  );
  const titlebarHeight =
    frameStyle === "plain" ? 0 : clamp(destWidth * TITLEBAR_RATIO, 28, 56);
  const shadowBlur =
    Math.max(destWidth, destHeight) * SHADOW_BLUR_RATIO * shadowIntensity;
  return {
    padding,
    cornerRadius,
    titlebarHeight,
    shadowBlur,
    shadowIntensity,
    frameStyle,
    addressBarText,
  };
}

export function computeFrameCanvasSize(
  destWidth: number,
  destHeight: number,
  options?: FrameOptions
) {
  const { padding, titlebarHeight } = computeFrameLayout(destWidth, destHeight, options);
  return {
    width: destWidth + padding * 2,
    height: destHeight + titlebarHeight + padding * 2,
  };
}

export function paintScreenshotFrame(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  drawable: Drawable,
  naturalWidth: number,
  naturalHeight: number,
  destWidth: number,
  destHeight: number,
  background: FrameBackground,
  options?: FrameOptions
): void {
  const {
    padding,
    cornerRadius,
    titlebarHeight,
    shadowBlur,
    shadowIntensity,
    frameStyle,
    addressBarText,
  } = computeFrameLayout(destWidth, destHeight, options);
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

  // 2. Đế đổ bóng
  if (shadowIntensity > 0) {
    ctx.save();
    ctx.shadowColor = `rgba(0, 0, 0, ${(0.25 * shadowIntensity).toFixed(3)})`;
    ctx.shadowBlur = shadowBlur;
    ctx.shadowOffsetY = shadowBlur * 0.3;
    ctx.beginPath();
    ctx.roundRect(windowX, windowY, windowWidth, windowHeight, cornerRadius);
    ctx.fillStyle = "#e2e2e2";
    ctx.fill();
    ctx.restore();
  }

  // 3. Titlebar (nếu có) + ảnh chụp màn hình trong 1 clip path CHUNG c.
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(windowX, windowY, windowWidth, windowHeight, cornerRadius);
  ctx.clip();

  if (frameStyle !== "plain") {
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

    // Kiểu "browser": thêm 1 thanh địa chỉ (pill bo tròn) bên phải 3 chấm
    if (frameStyle === "browser") {
      const dotsEndX = windowX + titlebarHeight * 0.7 + 3 * dotRadius * 3;
      const barHeight = titlebarHeight * 0.55;
      const barY = windowY + (titlebarHeight - barHeight) / 2;
      const barX = dotsEndX + titlebarHeight * 0.3;
      const barWidth = windowWidth - (barX - windowX) - titlebarHeight * 0.4;
      if (barWidth > 20) {
        ctx.beginPath();
        ctx.roundRect(barX, barY, barWidth, barHeight, barHeight / 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.strokeStyle = "rgba(0, 0, 0, 0.08)";
        ctx.lineWidth = 1;
        ctx.stroke();

        if (addressBarText) {
          const textPaddingX = barHeight * 0.5;
          const maxTextWidth = barWidth - textPaddingX * 2;
          if (maxTextWidth > 10) {
            ctx.save();
            ctx.beginPath();
            ctx.roundRect(barX, barY, barWidth, barHeight, barHeight / 2);
            ctx.clip();
            ctx.font = `${Math.round(barHeight * 0.42)}px Inter, sans-serif`;
            ctx.fillStyle = "#475569";
            ctx.textAlign = "left";
            ctx.textBaseline = "middle";
            ctx.fillText(
              truncateToWidth(ctx, addressBarText, maxTextWidth),
              barX + textPaddingX,
              barY + barHeight / 2
            );
            ctx.restore();
          }
        }
      }
    }
  }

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

export async function compositeScreenshotFrameToBlob(
  file: File,
  background: FrameBackground,
  options?: FrameOptions,
  signal?: AbortSignal,
  locale: Locale = "vi"
): Promise<Blob> {
  throwIfAborted(signal);
  const drawable = await loadDrawable(file);
  if (signal?.aborted) {
    closeDrawable(drawable);
    throw new DOMException("Aborted", "AbortError");
  }

  const { width: sw, height: sh } = getDrawableSize(drawable);
  const { width: canvasWidth, height: canvasHeight } = computeFrameCanvasSize(
    sw,
    sh,
    options
  );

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

  paintScreenshotFrame(
    ctx,
    canvasWidth,
    canvasHeight,
    drawable,
    sw,
    sh,
    sw,
    sh,
    background,
    options
  );
  closeDrawable(drawable);

  return encodeCanvas(canvas, "png", 100, signal, locale);
}

// ---------------------------------------------------------------------------
// Auto background — trích màu chủ đạo từ chính ảnh chụp màn hình
// ---------------------------------------------------------------------------

const AUTO_SAMPLE_MAX_DIMENSION = 240;
const AUTO_MIN_SATURATION = 45; // % — kéo màu quá xám/nhạt lên mức đủ rực để làm nền
const AUTO_MIN_LIGHTNESS = 32; // %
const AUTO_MAX_LIGHTNESS = 58; // %
const FALLBACK_AUTO_BACKGROUND: FrameBackground = {
  type: "gradient",
  colors: ["#4f46e5", "#9333ea"],
  angleDeg: 135,
};

function hslToHex(h: number, sPercent: number, lPercent: number): string {
  const s = sPercent / 100;
  const l = lPercent / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const toHex = (v: number) =>
    Math.round((v + m) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/** Trích 2 màu chủ đạo TỪ CHÍNH ảnh chụp màn hình (tái dùng colorthief — đã
 * dùng cho tool Trích xuất bảng màu) rồi "làm sống động" (ép độ bão hòa/độ
 * sáng về mức dùng được làm nền) để dựng gradient — ảnh chụp UI thường có
 * nhiều mảng trắng/xám nhạt, dùng thẳng màu gốc làm nền sẽ trông nhạt nhòa.
 * colorthief mặc định đã bỏ qua pixel trắng (ignoreWhite) nên palette trả về
 * thường đã nghiêng về màu thương hiệu/accent thay vì nền trắng của UI. */
export function computeAutoBackground(drawable: Drawable): FrameBackground {
  try {
    const { width, height } = getDrawableSize(drawable);
    const scale = Math.min(1, AUTO_SAMPLE_MAX_DIMENSION / Math.max(width, height));
    const sampleWidth = Math.max(1, Math.round(width * scale));
    const sampleHeight = Math.max(1, Math.round(height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = sampleWidth;
    canvas.height = sampleHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return FALLBACK_AUTO_BACKGROUND;
    ctx.drawImage(drawable, 0, 0, sampleWidth, sampleHeight);

    const palette = getPaletteSync(canvas, { colorCount: 3 });
    if (!palette || palette.length < 2) return FALLBACK_AUTO_BACKGROUND;

    const colors = palette.slice(0, 2).map((color) => {
      const { h, s, l } = color.hsl();
      return hslToHex(
        h,
        Math.max(s, AUTO_MIN_SATURATION),
        clamp(l, AUTO_MIN_LIGHTNESS, AUTO_MAX_LIGHTNESS)
      );
    });
    return { type: "gradient", colors, angleDeg: 135 };
  } catch {
    // getPaletteSync có thể ném lỗi với 1 số ảnh (vd toàn 1 màu) — nền mặc
    // định vẫn đảm bảo tool luôn dùng được thay vì crash.
    return FALLBACK_AUTO_BACKGROUND;
  }
}
