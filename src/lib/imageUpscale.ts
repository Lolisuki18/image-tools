import type { Locale } from "@/hooks/useLocale";
import { encodeCanvas, resolveImageFormat } from "./imageCanvas";
import { loadDrawable, closeDrawable, type Drawable } from "./imageLoader";
import { runUpscale } from "./ai/upscale";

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

const MAX_INPUT_DIMENSION = 512;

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
  locale: Locale = "vi"
): Promise<UpscaleResult> {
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

  const imageData = procCtx.getImageData(0, 0, inputWidth, inputHeight);
  const inputChw = imageDataToChwFloat(imageData);

  const result = await runUpscale(inputChw, inputWidth, inputHeight);
  const resultImageData = chwFloatToImageData(result.data, result.width, result.height);

  const outCanvas = document.createElement("canvas");
  outCanvas.width = result.width;
  outCanvas.height = result.height;
  outCanvas.getContext("2d")!.putImageData(resultImageData, 0, 0);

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
    outputWidth: result.width,
    outputHeight: result.height,
  };
}
