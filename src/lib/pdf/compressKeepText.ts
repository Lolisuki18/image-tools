import type { PDFName as PDFNameType, PDFRawStream as RawStream, PDFRef } from "pdf-lib";
import { COMPRESS_PDF_LEVELS, type CompressPdfLevel } from "./compress";

// Nén PDF mà KHÔNG vẽ lại trang: chỉ nén lại các ảnh JPEG nhúng trong PDF (và đóng gói
// object stream), nên chữ/vector/liên kết giữ nguyên. Hiệu quả với PDF có ảnh nặng
// (scan đã OCR, tài liệu có ảnh chụp); với PDF chỉ có chữ thì gần như không giảm được.

export type RecompressedImage = { bytes: Uint8Array; width: number; height: number };

export type JpegRecompressor = (
  jpeg: Uint8Array,
  options: { maxDimension: number; quality: number }
) => Promise<RecompressedImage | null>;

/** Mặc định: giải mã bằng createImageBitmap rồi mã hóa lại JPEG qua OffscreenCanvas (chỉ chạy trên trình duyệt). */
export const recompressJpegInBrowser: JpegRecompressor = async (
  jpeg,
  { maxDimension, quality }
) => {
  // "none": trình xem PDF không áp EXIF orientation, nên ta cũng không được xoay.
  const bitmap = await createImageBitmap(
    new Blob([jpeg as unknown as BlobPart], { type: "image/jpeg" }),
    { imageOrientation: "none" }
  );
  try {
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    // JPEG không có alpha: nền trắng để vùng trong suốt (nếu có) không thành đen.
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(bitmap, 0, 0, width, height);
    const blob = await canvas.convertToBlob({ type: "image/jpeg", quality });
    return { bytes: new Uint8Array(await blob.arrayBuffer()), width, height };
  } finally {
    bitmap.close();
  }
};

export type KeepTextStats = {
  imagesFound: number;
  imagesReplaced: number;
};

/** Chỉ nén lại nếu nhỏ hơn bản gốc ít nhất ngần này (tránh đổi lấy chất lượng mà không lợi gì). */
const MIN_SAVING_RATIO = 0.95;

export async function compressPdfKeepingText(
  fileBytes: ArrayBuffer,
  level: CompressPdfLevel,
  options: {
    signal?: AbortSignal;
    onProgress?: (processed: number, total: number) => void;
    recompress?: JpegRecompressor;
  } = {}
): Promise<{ blob: Blob; stats: KeepTextStats }> {
  const { signal, onProgress, recompress = recompressJpegInBrowser } = options;
  const { maxDimension, quality } = COMPRESS_PDF_LEVELS[level];
  const { PDFDocument, PDFName, PDFNumber, PDFRawStream } = await import("pdf-lib");

  const doc = await PDFDocument.load(fileBytes);
  const name = (value: string): PDFNameType => PDFName.of(value);

  const candidates: { ref: PDFRef; stream: RawStream }[] = [];
  for (const [ref, object] of doc.context.enumerateIndirectObjects()) {
    if (!(object instanceof PDFRawStream)) continue;
    const dict = object.dict;
    if (dict.get(name("Subtype")) !== name("Image")) continue;
    // Chỉ xử lý JPEG "thường": một filter DCT, 8 bit, RGB hoặc xám, không mặt nạ / Decode đặc biệt.
    if (dict.get(name("Filter")) !== name("DCTDecode")) continue;
    const colorSpace = dict.get(name("ColorSpace"));
    if (colorSpace !== name("DeviceRGB") && colorSpace !== name("DeviceGray")) continue;
    const bits = dict.get(name("BitsPerComponent"));
    if (!(bits instanceof PDFNumber) || bits.asNumber() !== 8) continue;
    if (dict.has(name("Decode")) || dict.has(name("Mask")) || dict.has(name("ImageMask")))
      continue;
    candidates.push({ ref, stream: object });
  }

  const stats: KeepTextStats = { imagesFound: candidates.length, imagesReplaced: 0 };

  for (let i = 0; i < candidates.length; i++) {
    if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
    const { ref, stream } = candidates[i];
    try {
      const original = stream.contents;
      const result = await recompress(original, { maxDimension, quality });
      if (result && result.bytes.length < original.length * MIN_SAVING_RATIO) {
        const dict = stream.dict.clone(doc.context);
        dict.set(name("Width"), PDFNumber.of(result.width));
        dict.set(name("Height"), PDFNumber.of(result.height));
        // Canvas luôn xuất JPEG RGB, kể cả khi ảnh gốc là xám.
        dict.set(name("ColorSpace"), name("DeviceRGB"));
        doc.context.assign(ref, PDFRawStream.of(dict, result.bytes));
        stats.imagesReplaced++;
      }
    } catch {
      // Ảnh lỗi/không giải mã được: giữ nguyên bản gốc, không làm hỏng cả file.
    }
    onProgress?.(i + 1, candidates.length);
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
  }

  const bytes = await doc.save({ useObjectStreams: true });
  return {
    blob: new Blob([new Uint8Array(bytes)], { type: "application/pdf" }),
    stats,
  };
}
