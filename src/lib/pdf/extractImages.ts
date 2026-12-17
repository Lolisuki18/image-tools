// Trích ảnh JPEG nhúng trong PDF nguyên bản (không giải mã/mã hóa lại nên không giảm chất lượng).
// Chỉ hỗ trợ ảnh dùng DCTDecode (JPEG) — ảnh dạng khác (Flate/JBIG2/CCITT...) được đếm vào `skipped`.

export type ExtractedImage = {
  name: string;
  width: number;
  height: number;
  bytes: Uint8Array;
};

export type ExtractImagesResult = {
  images: ExtractedImage[];
  /** Số ảnh nhúng ở định dạng khác, chưa trích được. */
  skipped: number;
};

export async function extractPdfJpegImages(
  fileBytes: ArrayBuffer
): Promise<ExtractImagesResult> {
  const { PDFDocument, PDFName, PDFNumber, PDFRawStream } = await import("pdf-lib");
  const doc = await PDFDocument.load(fileBytes);

  const found: Omit<ExtractedImage, "name">[] = [];
  let skipped = 0;

  for (const [, object] of doc.context.enumerateIndirectObjects()) {
    if (!(object instanceof PDFRawStream)) continue;
    const dict = object.dict;
    if (dict.get(PDFName.of("Subtype")) !== PDFName.of("Image")) continue;
    // Mặt nạ trong suốt (SMask) là ảnh riêng, không phải ảnh người dùng thấy.
    if (dict.has(PDFName.of("ImageMask"))) continue;

    if (dict.get(PDFName.of("Filter")) !== PDFName.of("DCTDecode")) {
      skipped++;
      continue;
    }
    const width = dict.get(PDFName.of("Width"));
    const height = dict.get(PDFName.of("Height"));
    found.push({
      width: width instanceof PDFNumber ? width.asNumber() : 0,
      height: height instanceof PDFNumber ? height.asNumber() : 0,
      bytes: object.contents,
    });
  }

  // Ảnh lớn nhất lên đầu; đặt tên theo thứ tự đó.
  found.sort((a, b) => b.width * b.height - a.width * a.height);
  const pad = String(found.length).length;
  return {
    images: found.map((img, i) => ({
      ...img,
      name: `image-${String(i + 1).padStart(Math.max(2, pad), "0")}.jpg`,
    })),
    skipped,
  };
}
