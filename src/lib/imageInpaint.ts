import type { Locale } from "@/hooks/useLocale";
import { encodeCanvas, resolveImageFormat } from "./imageCanvas";
import { loadDrawable, getDrawableSize, closeDrawable } from "./imageLoader";
import { runMiganInpaint } from "./ai/migan";

/** Tọa độ tự nhiên (natural px) của ảnh gốc — cùng quy ước với CensorRectPx
 * trong imageEffects.ts. */
export type InpaintRectPx = { x: number; y: number; width: number; height: number };

// Giới hạn độ phân giải đưa vào model — cân bằng chất lượng/tốc độ, vì model
// chạy CPU WASM (không GPU) sẽ rất chậm nếu đưa thẳng ảnh gốc độ phân giải
// cao (dù model chấp nhận kích thước bất kỳ, đã xác nhận bằng thực nghiệm).
const MAX_INPAINT_DIMENSION = 1024;
// Làm mềm viền mask khi ghép kết quả lên ảnh gốc — tránh đường ranh giới
// cứng giữa vùng đã inpaint và ảnh gốc xung quanh.
const MASK_FEATHER_PX = 6;

function imageDataToChw(imageData: ImageData): Uint8Array {
  const { width, height, data } = imageData;
  const plane = width * height;
  const chw = new Uint8Array(3 * plane);
  for (let i = 0; i < plane; i++) {
    chw[i] = data[i * 4];
    chw[plane + i] = data[i * 4 + 1];
    chw[2 * plane + i] = data[i * 4 + 2];
  }
  return chw;
}

function chwToImageData(chw: Uint8Array, width: number, height: number): ImageData {
  const plane = width * height;
  const out = new Uint8ClampedArray(4 * plane);
  for (let i = 0; i < plane; i++) {
    out[i * 4] = chw[i];
    out[i * 4 + 1] = chw[plane + i];
    out[i * 4 + 2] = chw[2 * plane + i];
    out[i * 4 + 3] = 255;
  }
  return new ImageData(out, width, height);
}

function drawRectsToCanvas(canvas: HTMLCanvasElement, rects: InpaintRectPx[], scale: number) {
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "black";
  for (const rect of rects) {
    ctx.fillRect(rect.x * scale, rect.y * scale, rect.width * scale, rect.height * scale);
  }
}

/**
 * Xóa vật thể/logo bằng AI inpainting (MI-GAN, xem lib/ai/migan.ts) — nhận
 * các khung chữ nhật người dùng chọn (hệ tọa độ ảnh gốc), tự vẽ lại nội
 * dung bên trong sao cho hòa hợp với nền xung quanh.
 *
 * Nguyên tắc quan trọng: chỉ đưa ảnh vào model ở độ phân giải đã giảm
 * (MAX_INPAINT_DIMENSION), rồi CHỈ ghép đúng vùng mask (đã feather) của kết
 * quả lên ảnh gốc độ phân giải đầy đủ — phần ảnh ngoài vùng xóa không đi
 * qua bất kỳ vòng resize nào của model, giữ nguyên chất lượng pixel-perfect.
 */
export async function removeLogoFromImage(
  file: File,
  rects: InpaintRectPx[],
  locale: Locale = "vi"
): Promise<Blob> {
  const drawable = await loadDrawable(file);
  const { width: origWidth, height: origHeight } = getDrawableSize(drawable);

  const baseCanvas = document.createElement("canvas");
  baseCanvas.width = origWidth;
  baseCanvas.height = origHeight;
  const baseCtx = baseCanvas.getContext("2d");
  if (!baseCtx) {
    closeDrawable(drawable);
    throw new Error(
      locale === "en"
        ? "The browser doesn't support processing this image (it may be too large)"
        : "Trình duyệt không hỗ trợ xử lý ảnh này (có thể ảnh quá lớn)"
    );
  }
  baseCtx.drawImage(drawable, 0, 0, origWidth, origHeight);
  closeDrawable(drawable);

  // Mask sắc nét ở độ phân giải gốc — nguồn cho bước feather bên dưới, tách
  // biệt canvas đọc/ghi để tránh vẽ 1 canvas filter lên chính nó.
  const sharpMaskFull = document.createElement("canvas");
  sharpMaskFull.width = origWidth;
  sharpMaskFull.height = origHeight;
  drawRectsToCanvas(sharpMaskFull, rects, 1);

  const featheredMaskFull = document.createElement("canvas");
  featheredMaskFull.width = origWidth;
  featheredMaskFull.height = origHeight;
  const featheredCtx = featheredMaskFull.getContext("2d")!;
  featheredCtx.filter = `blur(${MASK_FEATHER_PX}px)`;
  featheredCtx.drawImage(sharpMaskFull, 0, 0);
  featheredCtx.filter = "none";

  // Downscale ảnh + mask SẮC NÉT (không feather — model cần ranh giới rõ)
  // về processing resolution.
  const scale = Math.min(1, MAX_INPAINT_DIMENSION / Math.max(origWidth, origHeight));
  const procWidth = Math.max(1, Math.round(origWidth * scale));
  const procHeight = Math.max(1, Math.round(origHeight * scale));

  const procImageCanvas = document.createElement("canvas");
  procImageCanvas.width = procWidth;
  procImageCanvas.height = procHeight;
  const procImageCtx = procImageCanvas.getContext("2d")!;
  procImageCtx.drawImage(baseCanvas, 0, 0, procWidth, procHeight);

  const procMaskCanvas = document.createElement("canvas");
  procMaskCanvas.width = procWidth;
  procMaskCanvas.height = procHeight;
  drawRectsToCanvas(procMaskCanvas, rects, scale);

  const imageChw = imageDataToChw(procImageCtx.getImageData(0, 0, procWidth, procHeight));
  const procMaskData = procMaskCanvas.getContext("2d")!.getImageData(0, 0, procWidth, procHeight).data;
  // fillRect vẽ alpha=255 trong vùng tô (vùng người dùng chọn để xóa), 0 ở
  // nơi khác. Đã XÁC MINH BẰNG THỰC NGHIỆM (không theo tài liệu, HF không mô
  // tả) rằng quy ước mask thật của model NGƯỢC với giả định ban đầu: 255 =
  // GIỮ NGUYÊN, 0 = vùng cần vẽ lại — nên phải đảo bit trước khi đưa vào
  // model, dù featheredMaskFull (dùng để ghép kết quả ở dưới) vẫn giữ đúng
  // chiều 255=vùng đã chọn như bình thường.
  const maskData = new Uint8Array(procWidth * procHeight);
  for (let i = 0; i < maskData.length; i++) maskData[i] = 255 - procMaskData[i * 4 + 3];

  const result = await runMiganInpaint(imageChw, maskData, procWidth, procHeight);
  const resultImageData = chwToImageData(result.data, result.width, result.height);
  const resultCanvasSmall = document.createElement("canvas");
  resultCanvasSmall.width = result.width;
  resultCanvasSmall.height = result.height;
  resultCanvasSmall.getContext("2d")!.putImageData(resultImageData, 0, 0);

  // Upscale kết quả inpaint về đúng kích thước gốc, rồi chỉ giữ lại đúng
  // vùng mask (đã feather) trước khi ghép lên ảnh gốc.
  const inpaintFullCanvas = document.createElement("canvas");
  inpaintFullCanvas.width = origWidth;
  inpaintFullCanvas.height = origHeight;
  const inpaintFullCtx = inpaintFullCanvas.getContext("2d")!;
  inpaintFullCtx.drawImage(resultCanvasSmall, 0, 0, origWidth, origHeight);
  inpaintFullCtx.globalCompositeOperation = "destination-in";
  inpaintFullCtx.drawImage(featheredMaskFull, 0, 0);
  inpaintFullCtx.globalCompositeOperation = "source-over";

  baseCtx.drawImage(inpaintFullCanvas, 0, 0);

  return encodeCanvas(baseCanvas, resolveImageFormat(file.type), 92, undefined, locale);
}
