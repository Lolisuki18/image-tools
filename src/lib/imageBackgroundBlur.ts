import { drawBlurred } from "./canvasBlur";
import { cutoutFromOriginal } from "./imageCutout";
import { encodeCanvas, resolveImageFormat } from "./imageCanvas";
import { loadDrawable, getDrawableSize, closeDrawable } from "./imageLoader";
import type { Locale } from "@/hooks/useLocale";

const EDGE_FEATHER_PX = 1.5;

const PROTECT_FEATHER_PX = 6;

export type ProtectRectPx = { x: number; y: number; width: number; height: number };

export async function compositeBackgroundBlur(
  originalFile: File,
  foregroundCutoutBlob: Blob,
  blurAmount: number,
  protectRects: ProtectRectPx[] = [],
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

  const blurPx = Math.max(
    1,
    Math.round((blurAmount / 100) * Math.min(width, height) * 0.05)
  );
  drawBlurred(ctx, blurPx, (target) => target.drawImage(drawable, 0, 0, width, height));
  ctx.drawImage(
    await cutoutFromOriginal(originalFile, foregroundCutoutBlob, EDGE_FEATHER_PX),
    0,
    0
  );

  if (protectRects.length > 0) {
    const sharpMask = document.createElement("canvas");
    sharpMask.width = width;
    sharpMask.height = height;
    const sharpMaskCtx = sharpMask.getContext("2d")!;
    sharpMaskCtx.fillStyle = "black";
    for (const rect of protectRects) {
      sharpMaskCtx.fillRect(rect.x, rect.y, rect.width, rect.height);
    }

    const featheredMask = document.createElement("canvas");
    featheredMask.width = width;
    featheredMask.height = height;
    const featheredMaskCtx = featheredMask.getContext("2d")!;
    drawBlurred(featheredMaskCtx, PROTECT_FEATHER_PX, (target) =>
      target.drawImage(sharpMask, 0, 0)
    );

    const sharpLayer = document.createElement("canvas");
    sharpLayer.width = width;
    sharpLayer.height = height;
    const sharpLayerCtx = sharpLayer.getContext("2d")!;
    sharpLayerCtx.drawImage(drawable, 0, 0, width, height);
    sharpLayerCtx.globalCompositeOperation = "destination-in";
    sharpLayerCtx.drawImage(featheredMask, 0, 0);
    sharpLayerCtx.globalCompositeOperation = "source-over";

    ctx.drawImage(sharpLayer, 0, 0);
  }

  closeDrawable(drawable);

  return encodeCanvas(
    canvas,
    resolveImageFormat(originalFile.type),
    92,
    undefined,
    locale
  );
}
