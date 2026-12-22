import { assertWebP } from "./async";
import { fitToSize } from "./fitToSize";
import { encodeCanvas, resolveImageFormat } from "./imageCanvas";
import {
  closeDrawable,
  getDrawableSize,
  loadDrawable,
  throwIfAborted,
} from "./imageLoader";
import type { Locale } from "./localePath";

const MAX_WIDTH_OR_HEIGHT = 4096;

type CompressImageOptions = {
  quality: number;
  fileType?: string;
  signal?: AbortSignal;
  useWebWorker?: boolean;
};

export async function compressImageFile(
  file: File,
  { quality, fileType, signal, useWebWorker = true }: CompressImageOptions
): Promise<File> {
  const imageCompression = (await import("browser-image-compression")).default;
  return imageCompression(file, {
    useWebWorker,
    // Bắt buộc: thiếu libURL thì worker tải thư viện từ CDN jsdelivr.
    libURL: `${window.location.origin}/vendor/browser-image-compression.js`,
    initialQuality: quality / 100,
    maxSizeMB: 50,
    maxWidthOrHeight: MAX_WIDTH_OR_HEIGHT,
    fileType,
    signal,
  });
}

/** Nén để file không vượt `targetBytes`. PNG không trong suốt được lưu thành JPG. */
export async function compressImageToSize(
  file: File,
  targetBytes: number,
  { toWebP, signal, locale }: { toWebP: boolean; signal?: AbortSignal; locale: Locale }
): Promise<Blob> {
  if (file.size <= targetBytes && !toWebP) return file;

  const drawable = await loadDrawable(file);
  try {
    const { width, height } = getDrawableSize(drawable);
    const baseScale = Math.min(1, MAX_WIDTH_OR_HEIGHT / Math.max(width, height));

    const render = (scale: number, background?: string) => {
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(width * baseScale * scale));
      canvas.height = Math.max(1, Math.round(height * baseScale * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas 2D context unavailable");
      if (background) {
        ctx.fillStyle = background;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(drawable, 0, 0, canvas.width, canvas.height);
      return canvas;
    };

    let format = toWebP ? "webp" : resolveImageFormat(file.type);
    if (format === "png" && !hasTransparency(render(1))) format = "jpeg";

    let current: { scale: number; canvas: HTMLCanvasElement } | null = null;
    const encode = async (quality: number, scale: number) => {
      throwIfAborted(signal);
      if (current?.scale !== scale) {
        current = {
          scale,
          canvas: render(scale, format === "jpeg" ? "#ffffff" : undefined),
        };
      }
      const blob = await encodeCanvas(current.canvas, format, quality, signal, locale);
      assertWebP(format === "webp", blob, locale);
      return blob;
    };

    const result = await fitToSize(encode, targetBytes, format !== "png");
    if (result) return result;
    throw new Error(
      locale === "en"
        ? "Couldn't reach that size. Please choose a larger target."
        : "Không nén được xuống mức này. Vui lòng chọn dung lượng lớn hơn."
    );
  } finally {
    closeDrawable(drawable);
  }
}

function hasTransparency(canvas: HTMLCanvasElement): boolean {
  const { data } = canvas
    .getContext("2d")!
    .getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 3; i < data.length; i += 4) if (data[i] < 255) return true;
  return false;
}
