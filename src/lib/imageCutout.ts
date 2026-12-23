import { drawBlurred } from "./canvasBlur";
import { closeDrawable, getDrawableSize, loadDrawable } from "./imageLoader";

/**
 * Áp độ trong suốt của ảnh đã tách nền (AI chạy trên bản thu nhỏ) lên ảnh gốc, để chủ thể
 * giữ nguyên độ phân giải và độ nét gốc.
 */
export async function cutoutFromOriginal(
  original: File,
  cutout: Blob,
  featherPx = 0
): Promise<HTMLCanvasElement> {
  const drawable = await loadDrawable(original);
  try {
    const { width, height } = getDrawableSize(drawable);
    const mask = document.createElement("canvas");
    const canvas = document.createElement("canvas");
    mask.width = canvas.width = width;
    mask.height = canvas.height = height;
    const maskCtx = mask.getContext("2d");
    const ctx = canvas.getContext("2d");
    if (!maskCtx || !ctx) throw new Error("Canvas 2D context unavailable");

    const cutoutBitmap = await createImageBitmap(cutout);
    const drawMask = (target: CanvasRenderingContext2D) =>
      target.drawImage(cutoutBitmap, 0, 0, width, height);
    if (featherPx > 0) drawBlurred(maskCtx, featherPx, drawMask);
    else drawMask(maskCtx);
    cutoutBitmap.close();

    ctx.drawImage(drawable, 0, 0, width, height);
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(mask, 0, 0);
    return canvas;
  } finally {
    closeDrawable(drawable);
  }
}
