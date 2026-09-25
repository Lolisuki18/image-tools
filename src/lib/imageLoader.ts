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
  try {
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    // createImageBitmap can fail on some codecs/color spaces (notably in
    // Safari). Retrying it would likely fail identically, so fall back to
    // an <img> element instead — browsers already auto-apply EXIF
    // orientation to <img>, so no extra option is needed here.
    const url = URL.createObjectURL(file);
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
