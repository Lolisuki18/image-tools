// Helper dùng chung cho các hook xử lý file hàng loạt (trước đây được chép lại ở nhiều nơi).

import type { Locale } from "@/lib/localePath";

export function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function withExtension(name: string, ext: string) {
  const dotIndex = name.lastIndexOf(".");
  const base = dotIndex >= 0 ? name.slice(0, dotIndex) : name;
  return `${base}.${ext}`;
}

/** Tên chưa có trong `used` (thêm -1, -2… nếu trùng) và ghi nhận luôn vào `used`. */
export function uniqueName(name: string, used: Set<string>) {
  const dotIndex = name.lastIndexOf(".");
  const base = dotIndex >= 0 ? name.slice(0, dotIndex) : name;
  const ext = dotIndex >= 0 ? name.slice(dotIndex) : "";
  let result = name;
  for (let i = 1; used.has(result); i++) result = `${base}-${i}${ext}`;
  used.add(result);
  return result;
}

/** Safari không mã hoá được WebP từ canvas mà lặng lẽ trả về PNG → sửa đuôi cho đúng nội dung. */
export function fileNameForBlob(name: string, blob: Blob) {
  return blob.type === "image/png" && /\.webp$/i.test(name)
    ? withExtension(name, "png")
    : name;
}

/** Người dùng chọn rõ WebP mà trình duyệt không tạo được thì báo lỗi, thay vì đưa file PNG. */
export function assertWebP(requested: boolean, blob: Blob, locale: Locale) {
  if (!requested || blob.type === "image/webp") return;
  throw new Error(
    locale === "en"
      ? "This browser can't create WebP images. Please choose another format."
      : "Trình duyệt này không tạo được ảnh WebP. Vui lòng chọn định dạng khác."
  );
}

export function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  message: string,
  onTimeout?: () => void
): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      onTimeout?.();
      reject(new Error(message));
    }, ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}

/** Chờ `work`, nhưng thôi chờ ngay khi người dùng bấm dừng. */
export function orAbort<T>(work: Promise<T>, signal: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    const stop = () => reject(new DOMException("Aborted", "AbortError"));
    if (signal.aborted) stop();
    signal.addEventListener("abort", stop, { once: true });
    work.then(resolve, reject).finally(() => signal.removeEventListener("abort", stop));
  });
}

export async function runWithConcurrency<T>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<void>,
  globalExecuting: Set<Promise<void>>
): Promise<void> {
  const own: Promise<void>[] = [];
  for (const item of items) {
    // Chờ có chỗ TRƯỚC khi chạy (không phải sau): `globalExecuting` dùng chung giữa
    // các lần gọi, nên nếu chỉ chờ sau khi đã chạy thì nhiều đợt thêm file liên tiếp
    // sẽ vượt giới hạn. Đoạn kiểm tra → thêm không có await xen giữa nên không bị chen.
    while (globalExecuting.size >= limit) {
      await Promise.race(globalExecuting);
    }
    const p = worker(item).finally(() => globalExecuting.delete(p));
    globalExecuting.add(p);
    own.push(p);
  }
  await Promise.all(own);
}
