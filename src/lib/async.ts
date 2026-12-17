// Helper dùng chung cho các hook xử lý file hàng loạt (trước đây được chép lại ở nhiều nơi).

export function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function withExtension(name: string, ext: string) {
  const dotIndex = name.lastIndexOf(".");
  const base = dotIndex >= 0 ? name.slice(0, dotIndex) : name;
  return `${base}.${ext}`;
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
