import type { Locale } from "@/hooks/useLocale";
import { encodeCanvas, resolveImageFormat } from "./imageCanvas";
import { loadDrawable, closeDrawable, type Drawable } from "./imageLoader";
import { runUpscale } from "./ai/upscale";
import { planTiles } from "./upscaleTiles";

function getImageNaturalSize(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Couldn't read this image's dimensions"));
    };
    img.src = url;
  });
}

/** Cạnh dài tối đa của ảnh đưa vào AI (ảnh lớn hơn được thu nhỏ trước). Kết quả tối đa ~4× số này. */
export const MAX_INPUT_DIMENSION = 1024;
/** Mỗi lần chỉ đưa model một ô cỡ này (+ viền chồng lấn) để giảm đỉnh bộ nhớ. */
const TILE_SIZE = 256;
const TILE_OVERLAP = 16;

function imageDataToChwFloat(imageData: ImageData): Float32Array {
  const { width, height, data } = imageData;
  const plane = width * height;
  const chw = new Float32Array(3 * plane);
  for (let i = 0; i < plane; i++) {
    chw[i] = data[i * 4] / 255;
    chw[plane + i] = data[i * 4 + 1] / 255;
    chw[2 * plane + i] = data[i * 4 + 2] / 255;
  }
  return chw;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function chwFloatToImageData(
  chw: Float32Array,
  width: number,
  height: number
): ImageData {
  const plane = width * height;
  const out = new Uint8ClampedArray(4 * plane);
  for (let i = 0; i < plane; i++) {
    out[i * 4] = Math.round(clamp01(chw[i]) * 255);
    out[i * 4 + 1] = Math.round(clamp01(chw[plane + i]) * 255);
    out[i * 4 + 2] = Math.round(clamp01(chw[2 * plane + i]) * 255);
    out[i * 4 + 3] = 255;
  }
  return new ImageData(out, width, height);
}

export type UpscaleResult = {
  blob: Blob;
  wasDownscaled: boolean;
  inputWidth: number;
  inputHeight: number;
  outputWidth: number;
  outputHeight: number;
};

export async function upscaleImage(
  file: File,
  locale: Locale = "vi",
  options: {
    onProgress?: (doneTiles: number, totalTiles: number) => void;
    signal?: AbortSignal;
  } = {}
): Promise<UpscaleResult> {
  const { onProgress, signal } = options;
  const { width: origWidth, height: origHeight } = await getImageNaturalSize(file);

  const scale = Math.min(1, MAX_INPUT_DIMENSION / Math.max(origWidth, origHeight));
  const inputWidth = Math.max(1, Math.round(origWidth * scale));
  const inputHeight = Math.max(1, Math.round(origHeight * scale));

  const drawable: Drawable =
    scale < 1
      ? await createImageBitmap(file, {
          resizeWidth: inputWidth,
          resizeHeight: inputHeight,
          resizeQuality: "high",
          imageOrientation: "from-image",
        })
      : await loadDrawable(file);

  const procCanvas = document.createElement("canvas");
  procCanvas.width = inputWidth;
  procCanvas.height = inputHeight;
  const procCtx = procCanvas.getContext("2d");
  if (!procCtx) {
    closeDrawable(drawable);
    throw new Error(
      locale === "en"
        ? "The browser doesn't support processing this image (it may be too large)"
        : "Trình duyệt không hỗ trợ xử lý ảnh này (có thể ảnh quá lớn)"
    );
  }
  procCtx.drawImage(drawable, 0, 0, inputWidth, inputHeight);
  closeDrawable(drawable);

  const tiles = planTiles(inputWidth, inputHeight, {
    tileSize: TILE_SIZE,
    overlap: TILE_OVERLAP,
  });

  let outCanvas: HTMLCanvasElement | null = null;
  let outCtx: CanvasRenderingContext2D | null = null;
  let scaleFactor = 0;

  onProgress?.(0, tiles.length);
  for (let i = 0; i < tiles.length; i++) {
    if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
    const { core, input } = tiles[i];

    const tileData = procCtx.getImageData(input.x, input.y, input.w, input.h);
    const result = await runUpscale(imageDataToChwFloat(tileData), input.w, input.h);

    if (!outCanvas || !outCtx) {
      // Hệ số phóng đại lấy từ chính kết quả của model (hiện là 4×) thay vì đoán.
      scaleFactor = Math.round(result.width / input.w);
      outCanvas = document.createElement("canvas");
      outCanvas.width = inputWidth * scaleFactor;
      outCanvas.height = inputHeight * scaleFactor;
      outCtx = outCanvas.getContext("2d");
      if (!outCtx) {
        throw new Error(
          locale === "en"
            ? "The browser can't allocate a canvas this large"
            : "Trình duyệt không cấp được canvas lớn như vậy"
        );
      }
    }

    // Đặt ô kết quả tại đúng vị trí, chỉ vẽ phần lõi (bỏ vùng viền chồng lấn).
    outCtx.putImageData(
      chwFloatToImageData(result.data, result.width, result.height),
      input.x * scaleFactor,
      input.y * scaleFactor,
      (core.x - input.x) * scaleFactor,
      (core.y - input.y) * scaleFactor,
      core.w * scaleFactor,
      core.h * scaleFactor
    );
    onProgress?.(i + 1, tiles.length);
    // Nhường luồng chính để thanh tiến độ cập nhật.
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
  }

  if (!outCanvas) throw new Error("No tiles were processed");

  const blob = await encodeCanvas(
    outCanvas,
    resolveImageFormat(file.type),
    92,
    undefined,
    locale
  );

  return {
    blob,
    wasDownscaled: scale < 1,
    inputWidth,
    inputHeight,
    outputWidth: outCanvas.width,
    outputHeight: outCanvas.height,
  };
}
