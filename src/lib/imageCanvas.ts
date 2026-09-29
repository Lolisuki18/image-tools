import type { ImageFormat } from "./imageConversion";
import {
  type Drawable,
  loadDrawable,
  throwIfAborted,
  getDrawableSize,
  closeDrawable,
} from "./imageLoader";
import type { Locale } from "@/hooks/useLocale";

const MIME_TYPE: Record<ImageFormat, string> = {
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

/** Crop/watermark never change format — output stays whatever the input was.
 * Falls back to "jpeg" for anything else (UploadZone's default accepted
 * types already restrict input to jpeg/png/webp, so this is just a safety net). */
export function resolveImageFormat(mimeType: string): ImageFormat {
  if (mimeType === "image/png") return "png";
  if (mimeType === "image/webp") return "webp";
  return "jpeg";
}

export function encodeCanvas(
  canvas: HTMLCanvasElement,
  outputFormat: ImageFormat,
  quality: number,
  signal?: AbortSignal,
  locale: Locale = "vi"
): Promise<Blob> {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (signal?.aborted) {
          reject(new DOMException("Aborted", "AbortError"));
          return;
        }
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error(locale === "en" ? "Couldn't process this image" : "Không thể xử lý ảnh này"));
        }
      },
      MIME_TYPE[outputFormat],
      outputFormat === "png" ? undefined : quality / 100
    );
  });
}

// ---------------------------------------------------------------------------
// Crop & Resize
// ---------------------------------------------------------------------------

/** Pixel coordinates relative to the SOURCE image's natural resolution — never
 * the on-screen displayed size of a preview <img>. Callers using a UI library
 * (e.g. react-image-crop) that reports coordinates in displayed pixels must
 * scale them by naturalWidth/displayWidth before constructing this. */
export type CropRectPx = { x: number; y: number; width: number; height: number };

/** Never upscales: if the crop is already <= maxDimension on its longer side
 * (or maxDimension is null, meaning "keep original size"), returns it unchanged. */
export function computeOutputDimensions(
  cropWidth: number,
  cropHeight: number,
  maxDimension: number | null
): { width: number; height: number } {
  if (maxDimension === null) return { width: cropWidth, height: cropHeight };
  const longestSide = Math.max(cropWidth, cropHeight);
  if (longestSide <= maxDimension) return { width: cropWidth, height: cropHeight };
  const scale = maxDimension / longestSide;
  return {
    width: Math.round(cropWidth * scale),
    height: Math.round(cropHeight * scale),
  };
}

export async function cropAndResizeImage(
  file: File,
  cropRect: CropRectPx,
  maxDimension: number | null,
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

  const { width: outWidth, height: outHeight } = computeOutputDimensions(
    cropRect.width,
    cropRect.height,
    maxDimension
  );

  const canvas = document.createElement("canvas");
  canvas.width = outWidth;
  canvas.height = outHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    closeDrawable(drawable);
    throw new Error(
      locale === "en"
        ? "The browser doesn't support processing this image (it may be too large)"
        : "Trình duyệt không hỗ trợ xử lý ảnh này (có thể ảnh quá lớn)"
    );
  }

  // No white-fill here (unlike format conversion to JPEG): output format is
  // always the SAME as the input's, so a PNG source must keep its alpha
  // channel intact — canvas is transparent by default, which is correct.
  ctx.drawImage(
    drawable,
    cropRect.x,
    cropRect.y,
    cropRect.width,
    cropRect.height,
    0,
    0,
    outWidth,
    outHeight
  );
  closeDrawable(drawable);

  return encodeCanvas(canvas, outputFormat, quality, signal, locale);
}

// ---------------------------------------------------------------------------
// Watermark
// ---------------------------------------------------------------------------

export type GridPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "middle-left"
  | "center"
  | "middle-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

export type WatermarkConfig =
  | { mode: "logo"; position: GridPosition; opacity: number; scalePercent: number }
  | {
      mode: "text";
      position: GridPosition;
      opacity: number;
      text: string;
      color: string;
      fontSizePercent: number;
    };

const DEFAULT_PADDING_RATIO = 0.04;

/** For LOGO placement: returns the top-left corner where
 * ctx.drawImage(logo, x, y, contentWidth, contentHeight) should draw, since
 * drawImage always draws from its top-left corner. */
export function computeAnchorPoint(
  canvasWidth: number,
  canvasHeight: number,
  contentWidth: number,
  contentHeight: number,
  position: GridPosition,
  paddingRatio = DEFAULT_PADDING_RATIO
): { x: number; y: number } {
  const padding = paddingRatio * Math.min(canvasWidth, canvasHeight);

  const xForCol = { left: padding, center: (canvasWidth - contentWidth) / 2, right: canvasWidth - contentWidth - padding };
  const yForRow = { top: padding, middle: (canvasHeight - contentHeight) / 2, bottom: canvasHeight - contentHeight - padding };

  const [row, col] = splitPosition(position);
  return { x: xForCol[col], y: yForRow[row] };
}

/** For TEXT placement: rather than measuring text width/height ourselves and
 * subtracting margins (fragile across fonts), we hand Canvas an anchor point
 * plus textAlign/textBaseline and let it do the alignment internally. */
export function getTextAnchor(
  canvasWidth: number,
  canvasHeight: number,
  position: GridPosition,
  paddingRatio = DEFAULT_PADDING_RATIO
): { x: number; y: number; textAlign: CanvasTextAlign; textBaseline: CanvasTextBaseline } {
  const padding = paddingRatio * Math.min(canvasWidth, canvasHeight);

  const xForCol: Record<"left" | "center" | "right", number> = {
    left: padding,
    center: canvasWidth / 2,
    right: canvasWidth - padding,
  };
  const yForRow: Record<"top" | "middle" | "bottom", number> = {
    top: padding,
    middle: canvasHeight / 2,
    bottom: canvasHeight - padding,
  };
  const textAlignForCol: Record<"left" | "center" | "right", CanvasTextAlign> = {
    left: "left",
    center: "center",
    right: "right",
  };
  const textBaselineForRow: Record<"top" | "middle" | "bottom", CanvasTextBaseline> = {
    top: "top",
    middle: "middle",
    bottom: "bottom",
  };

  const [row, col] = splitPosition(position);
  return { x: xForCol[col], y: yForRow[row], textAlign: textAlignForCol[col], textBaseline: textBaselineForRow[row] };
}

/** Tách "top-left" -> ["top", "left"] (và "center" -> ["middle", "center"]) —
 * nguồn dùng chung duy nhất, được signPdf.ts/watermarkPdf.ts/pageNumbers.ts
 * import lại thay vì mỗi nơi tự định nghĩa 1 bản sao giống hệt. */
export function splitPosition(position: GridPosition): [
  "top" | "middle" | "bottom",
  "left" | "center" | "right",
] {
  // "center" không có dấu "-" nên split() chỉ trả về 1 phần tử — phải xử lý
  // riêng, nếu không "row" sẽ thành chuỗi "center" (không khớp key nào trong
  // yForRow/textBaselineForRow), khiến y = undefined và không vẽ được gì.
  if (position === "center") return ["middle", "center"];
  const [row, col] = position.split("-") as ["top" | "middle" | "bottom", "left" | "center" | "right"];
  return [row, col];
}

/** Pure/synchronous — draws onto a context that already has the base image
 * drawn. Shared by both the cheap live-preview redraw and the real export
 * pipeline (compositeWatermarkToBlob), so preview and output always match. */
export function paintWatermark(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  config: WatermarkConfig,
  logoDrawable?: Drawable | null
): void {
  ctx.save();
  ctx.globalAlpha = config.opacity / 100;

  if (config.mode === "logo") {
    if (!logoDrawable) {
      ctx.restore();
      return;
    }
    const drawWidth = canvasWidth * (config.scalePercent / 100);
    const { width: logoW, height: logoH } = getDrawableSize(logoDrawable);
    // Derive height from the logo's OWN aspect ratio — never set both
    // dimensions independently, or the logo will look squashed/stretched.
    const drawHeight = drawWidth / (logoW / logoH);
    const { x, y } = computeAnchorPoint(canvasWidth, canvasHeight, drawWidth, drawHeight, config.position);
    ctx.drawImage(logoDrawable, x, y, drawWidth, drawHeight);
  } else {
    const fontSize = canvasHeight * (config.fontSizePercent / 100);
    ctx.font = `bold ${fontSize}px Inter, sans-serif`;
    ctx.fillStyle = config.color;
    // Subtle shadow keeps the text legible over any background.
    ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
    ctx.shadowBlur = fontSize * 0.08;
    const { x, y, textAlign, textBaseline } = getTextAnchor(canvasWidth, canvasHeight, config.position);
    ctx.textAlign = textAlign;
    ctx.textBaseline = textBaseline;
    ctx.fillText(config.text, x, y);
  }

  ctx.restore();
}

/** Full one-image pipeline: load → draw base → paintWatermark → encode.
 * Mirrors convertImageToFormat's abort/close discipline. outputFormat is
 * resolved by the caller from file.type — watermarking never changes format,
 * so a transparent PNG source stays transparent (no white-fill here either). */
export async function compositeWatermarkToBlob(
  file: File,
  config: WatermarkConfig,
  outputFormat: ImageFormat,
  quality: number,
  logoDrawable: Drawable | null,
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
  closeDrawable(drawable);

  if (config.mode === "text") {
    // Canvas falls back to a system font and paints immediately if a custom
    // font (e.g. "Inter") hasn't finished loading into the Canvas context yet
    // — wait for it so the exported file's font matches the live preview.
    await document.fonts.ready;
  }
  paintWatermark(ctx, width, height, config, logoDrawable);

  return encodeCanvas(canvas, outputFormat, quality, signal, locale);
}
