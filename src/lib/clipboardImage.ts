"use client";

/** Chuyển 1 blob ảnh bất kỳ sang PNG — Clipboard API của hầu hết trình duyệt
 * chỉ hỗ trợ ổn định định dạng image/png cho ClipboardItem, nên JPG/WebP cần
 * decode lại qua canvas trước khi ghi vào clipboard. */
async function blobToPng(blob: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(blob);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Không thể tạo canvas");
    ctx.drawImage(bitmap, 0, 0);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((result) => {
        if (result) resolve(result);
        else reject(new Error("Không thể chuyển đổi ảnh sang PNG"));
      }, "image/png");
    });
  } finally {
    bitmap.close();
  }
}

/** Sao chép ảnh (từ URL blob object hoặc data URL) vào clipboard hệ thống,
 * dán thẳng được vào Word/Zalo/Photoshop... Trả về false thay vì throw khi
 * trình duyệt không hỗ trợ Clipboard API ảnh (Safari cũ, HTTP không an toàn). */
export async function copyImageUrlToClipboard(url: string): Promise<boolean> {
  if (typeof navigator === "undefined" || !navigator.clipboard || !window.ClipboardItem) {
    return false;
  }
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    const pngBlob = blob.type === "image/png" ? blob : await blobToPng(blob);
    await navigator.clipboard.write([new ClipboardItem({ "image/png": pngBlob })]);
    return true;
  } catch {
    return false;
  }
}
