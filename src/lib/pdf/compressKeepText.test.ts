import { describe, expect, it } from "vitest";
import { PDFDocument, PDFName, PDFNumber, PDFRawStream } from "pdf-lib";
import { compressPdfKeepingText, type JpegRecompressor } from "./compressKeepText";

// JPEG xám 1x1 hợp lệ (đủ để pdf-lib đọc kích thước và nhúng như ảnh DCTDecode).
const JPEG_1X1 = Uint8Array.from(
  atob(
    "/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA="
  ),
  (c) => c.charCodeAt(0)
);

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength
  ) as ArrayBuffer;
}

async function pdfWithImages(count: number) {
  const doc = await PDFDocument.create();
  for (let i = 0; i < count; i++) {
    const page = doc.addPage([200, 200]);
    page.drawText(`Trang ${i + 1}`, { x: 20, y: 150 });
    const image = await doc.embedJpg(JPEG_1X1);
    page.drawImage(image, { x: 20, y: 20, width: 100, height: 100 });
  }
  return toArrayBuffer(await doc.save());
}

function imageStreams(doc: PDFDocument) {
  return doc.context
    .enumerateIndirectObjects()
    .map(([, obj]) => obj)
    .filter(
      (obj): obj is PDFRawStream =>
        obj instanceof PDFRawStream &&
        obj.dict.get(PDFName.of("Subtype")) === PDFName.of("Image")
    );
}

const shrink: JpegRecompressor = async (jpeg) => ({
  // Giả lập: ảnh mới nhỏ hơn hẳn, kích thước 10x10.
  bytes: jpeg.slice(0, Math.max(1, Math.floor(jpeg.length / 4))),
  width: 10,
  height: 10,
});

describe("compressPdfKeepingText", () => {
  it("thay ảnh JPEG bằng bản nén lại, cập nhật kích thước, giữ nguyên số trang", async () => {
    const source = await pdfWithImages(2);
    const { blob, stats } = await compressPdfKeepingText(source, "balanced", {
      recompress: shrink,
    });

    expect(stats).toEqual({ imagesFound: 2, imagesReplaced: 2 });

    const out = await PDFDocument.load(await blob.arrayBuffer());
    expect(out.getPageCount()).toBe(2);
    for (const stream of imageStreams(out)) {
      const width = stream.dict.get(PDFName.of("Width"));
      expect(width instanceof PDFNumber && width.asNumber()).toBe(10);
      expect(stream.dict.get(PDFName.of("ColorSpace"))).toBe(PDFName.of("DeviceRGB"));
    }
  });

  it("giữ nguyên ảnh khi bộ nén không làm nhỏ đi hoặc trả về null/lỗi", async () => {
    const source = await pdfWithImages(3);
    const calls: string[] = [];
    const recompress: JpegRecompressor = async (jpeg) => {
      calls.push("x");
      if (calls.length === 1) return null;
      if (calls.length === 2) throw new Error("không giải mã được");
      return { bytes: jpeg, width: 1, height: 1 }; // không nhỏ hơn
    };
    const { blob, stats } = await compressPdfKeepingText(source, "light", { recompress });

    expect(stats).toEqual({ imagesFound: 3, imagesReplaced: 0 });
    const out = await PDFDocument.load(await blob.arrayBuffer());
    expect(out.getPageCount()).toBe(3);
    for (const stream of imageStreams(out)) {
      const width = stream.dict.get(PDFName.of("Width"));
      expect(width instanceof PDFNumber && width.asNumber()).toBe(1);
    }
  });

  it("PDF không có ảnh: không gọi bộ nén, vẫn trả về PDF hợp lệ", async () => {
    const doc = await PDFDocument.create();
    doc.addPage([100, 100]);
    const bytes = await doc.save();
    let called = false;
    const { blob, stats } = await compressPdfKeepingText(toArrayBuffer(bytes), "strong", {
      recompress: async () => {
        called = true;
        return null;
      },
    });
    expect(called).toBe(false);
    expect(stats.imagesFound).toBe(0);
    expect((await PDFDocument.load(await blob.arrayBuffer())).getPageCount()).toBe(1);
  });

  it("báo tiến độ theo từng ảnh và dừng khi bị huỷ", async () => {
    const source = await pdfWithImages(3);
    const progress: [number, number][] = [];
    await compressPdfKeepingText(source, "balanced", {
      recompress: shrink,
      onProgress: (done, total) => progress.push([done, total]),
    });
    expect(progress).toEqual([
      [1, 3],
      [2, 3],
      [3, 3],
    ]);

    const controller = new AbortController();
    controller.abort();
    await expect(
      compressPdfKeepingText(source, "balanced", {
        recompress: shrink,
        signal: controller.signal,
      })
    ).rejects.toThrow();
  });
});
