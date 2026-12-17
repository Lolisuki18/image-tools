// HEIC/HEIF (ảnh iPhone) hầu như không trình duyệt nào giải mã được (trừ Safari),
// nên chuyển sang PNG bằng libheif (WASM) trước khi đưa vào canvas. Thư viện
// nặng ~3 MB nên chỉ được nạp khi người dùng thật sự chọn file HEIC.

const HEIC_MIME = new Set([
  "image/heic",
  "image/heif",
  "image/heic-sequence",
  "image/heif-sequence",
]);
const HEIC_EXTENSION = /\.(heic|heif)$/i;

/** Nhận diện nhanh theo MIME/đuôi file. Windows và 1 số trình duyệt để `type` rỗng
 * cho HEIC nên phải xét cả đuôi file. */
export function isHeicLike(file: File): boolean {
  return HEIC_MIME.has(file.type.toLowerCase()) || HEIC_EXTENSION.test(file.name);
}

const pngCache = new WeakMap<File, Promise<Blob>>();

/** Chuyển HEIC/HEIF sang PNG (không mất dữ liệu). Kết quả được cache theo file để
 * preview và bước xử lý chỉ giải mã một lần. */
export function heicFileToPng(file: File): Promise<Blob> {
  let cached = pngCache.get(file);
  if (!cached) {
    cached = (async () => {
      const { heicTo } = await import("heic-to/next");
      try {
        return await heicTo({ blob: file, type: "image/png" });
      } catch {
        // heic-to ném object không phải Error (UI sẽ chỉ hiện "Lỗi không xác định"),
        // nên bọc lại bằng thông báo rõ ràng. Lib này không biết locale → song ngữ.
        throw new Error(
          "Không đọc được file HEIC/HEIF này (file hỏng hoặc không được hỗ trợ). · Couldn't read this HEIC/HEIF file (corrupted or unsupported)."
        );
      }
    })();
    pngCache.set(file, cached);
    // Giải mã lỗi thì cho thử lại lần sau thay vì cache lỗi.
    cached.catch(() => pngCache.delete(file));
  }
  return cached;
}
