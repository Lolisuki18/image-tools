import { encodeCanvas } from "./imageCanvas";
import { cutoutFromOriginal } from "./imageCutout";
import type { Locale } from "./localePath";

// Ảnh lớn hơn mức này được thu nhỏ trước khi đưa vào AI để không hết bộ nhớ WASM trên mobile.
const MAX_SAFE_DIMENSION = 1920;

/** % tải model lần đầu; null khi model đã sẵn sàng và đang xử lý ảnh. */
export type ModelProgress = (percent: number | null) => void;

async function safeScaleFile(file: File): Promise<File> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const { naturalWidth: w, naturalHeight: h } = img;
      if (w <= MAX_SAFE_DIMENSION && h <= MAX_SAFE_DIMENSION) {
        resolve(file);
        return;
      }
      const scale = MAX_SAFE_DIMENSION / Math.max(w, h);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (blob) => resolve(new File([blob!], file.name, { type: file.type })),
        file.type
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

/** Ảnh tách nền ở cỡ AI xử lý (cạnh dài tối đa 1920px). */
export async function runBackgroundModel(file: File, onProgress?: ModelProgress) {
  const input = await safeScaleFile(file);
  const { removeBackground } = await import("@imgly/background-removal");
  const cutout = await removeBackground(input, {
    progress: (key: string, current: number, total: number) => {
      if (key.startsWith("fetch:") && total > 0) {
        onProgress?.(Math.round((current / total) * 100));
      } else if (key.startsWith("compute:")) onProgress?.(null);
    },
    output: { format: "image/png", quality: 1 },
  });
  return { cutout, scaled: input !== file };
}

/** Tách nền và giữ độ phân giải gốc. Kết quả là PNG trong suốt. */
export async function removeImageBackground(
  file: File,
  onProgress?: ModelProgress
): Promise<Blob> {
  const { cutout, scaled } = await runBackgroundModel(file, onProgress);
  if (!scaled) return cutout;
  // Ảnh quá lớn cho canvas của thiết bị (vd iOS) thì trả về bản thu nhỏ thay vì báo lỗi.
  return cutoutFromOriginal(file, cutout)
    .then((canvas) => encodeCanvas(canvas, "png", 100))
    .catch(() => cutout);
}

export function backgroundRemovalError(error: unknown, locale: Locale): string {
  const message = error instanceof Error ? error.message : "";
  if (/memory|oom|allocation|wasm|out of/i.test(message)) {
    return locale === "en"
      ? "The device doesn't have enough memory to process this image. Please try a lower-resolution image."
      : "Thiết bị không đủ bộ nhớ để xử lý ảnh này. Vui lòng thử ảnh có độ phân giải nhỏ hơn.";
  }
  return (
    message ||
    (locale === "en"
      ? "Unknown error while processing the background."
      : "Lỗi không xác định khi xử lý nền.")
  );
}
