export type ImageFormat = "jpeg" | "png" | "webp";

const MIME_TYPE: Record<ImageFormat, string> = {
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export const FORMAT_EXTENSION: Record<ImageFormat, string> = {
  jpeg: "jpg",
  png: "png",
  webp: "webp",
};

type Drawable = ImageBitmap | HTMLImageElement;

function isImageBitmap(drawable: Drawable): drawable is ImageBitmap {
  return typeof ImageBitmap !== "undefined" && drawable instanceof ImageBitmap;
}

function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) {
    throw new DOMException("Aborted", "AbortError");
  }
}

async function loadDrawable(file: File): Promise<Drawable> {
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

export async function convertImageToFormat(
  file: File,
  targetFormat: ImageFormat,
  quality: number,
  signal?: AbortSignal
): Promise<Blob> {
  throwIfAborted(signal);
  const drawable = await loadDrawable(file);
  // The canvas API itself has no cancellation hook (toBlob can't be
  // interrupted once started), so this can't stop work already in the
  // encode step — but it does skip the draw/encode work entirely when the
  // caller has already moved on (removed the item, or superseded it with a
  // newer request), which is the common case for an impatient click.
  if (signal?.aborted) {
    if (isImageBitmap(drawable)) drawable.close();
    throw new DOMException("Aborted", "AbortError");
  }
  const width = isImageBitmap(drawable) ? drawable.width : drawable.naturalWidth;
  const height = isImageBitmap(drawable) ? drawable.height : drawable.naturalHeight;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    if (isImageBitmap(drawable)) drawable.close();
    throw new Error("Trình duyệt không hỗ trợ xử lý ảnh này (có thể ảnh quá lớn)");
  }

  if (targetFormat === "jpeg") {
    // JPEG has no alpha channel — flatten transparency to white first,
    // otherwise transparent pixels render black.
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(drawable, 0, 0);
  if (isImageBitmap(drawable)) drawable.close();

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
          reject(new Error("Không thể chuyển đổi ảnh này"));
        }
      },
      MIME_TYPE[targetFormat],
      targetFormat === "png" ? undefined : quality / 100
    );
  });
}
