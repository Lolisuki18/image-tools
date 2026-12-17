import { heicFileToPng, isHeicLike } from "./heic";

export type Drawable = ImageBitmap | HTMLImageElement;

export function isImageBitmap(drawable: Drawable): drawable is ImageBitmap {
  return typeof ImageBitmap !== "undefined" && drawable instanceof ImageBitmap;
}

export function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) {
    throw new DOMException("Aborted", "AbortError");
  }
}

export async function loadDrawable(file: File): Promise<Drawable> {
  // HEIC/HEIF: giải mã sang PNG trước, các bước còn lại như ảnh bình thường.
  const source: Blob = isHeicLike(file) ? await heicFileToPng(file) : file;
  try {
    return await createImageBitmap(source, { imageOrientation: "from-image" });
  } catch {
    const url = URL.createObjectURL(source);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      return img;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

export function getDrawableSize(drawable: Drawable): { width: number; height: number } {
  return isImageBitmap(drawable)
    ? { width: drawable.width, height: drawable.height }
    : { width: drawable.naturalWidth, height: drawable.naturalHeight };
}

export function closeDrawable(drawable: Drawable) {
  if (isImageBitmap(drawable)) drawable.close();
}
