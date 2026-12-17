import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { extractPdfJpegImages } from "./extractImages";

const JPEG_1X1 = Uint8Array.from(
  atob(
    "/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA="
  ),
  (c) => c.charCodeAt(0)
);
const PNG_1X1 = Uint8Array.from(
  atob(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="
  ),
  (c) => c.charCodeAt(0)
);

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength
  ) as ArrayBuffer;
}

describe("extractPdfJpegImages", () => {
  it("trích nguyên bản các ảnh JPEG và đếm ảnh định dạng khác là bỏ qua", async () => {
    const doc = await PDFDocument.create();
    const page = doc.addPage([200, 200]);
    page.drawImage(await doc.embedJpg(JPEG_1X1), { x: 0, y: 0, width: 50, height: 50 });
    page.drawImage(await doc.embedPng(PNG_1X1), { x: 60, y: 0, width: 50, height: 50 });
    const result = await extractPdfJpegImages(toArrayBuffer(await doc.save()));

    expect(result.images).toHaveLength(1);
    expect(result.images[0].name).toBe("image-01.jpg");
    expect(result.images[0].width).toBe(1);
    // Nguyên bản: giống từng byte với JPEG đã nhúng.
    expect(Array.from(result.images[0].bytes)).toEqual(Array.from(JPEG_1X1));
    // PNG nhúng là ảnh Flate (kèm SMask nếu có alpha) → tính là bỏ qua.
    expect(result.skipped).toBeGreaterThanOrEqual(1);
  });

  it("PDF không có ảnh → danh sách rỗng", async () => {
    const doc = await PDFDocument.create();
    doc.addPage();
    const result = await extractPdfJpegImages(toArrayBuffer(await doc.save()));
    expect(result).toEqual({ images: [], skipped: 0 });
  });

  it("mỗi ảnh nhúng một lần dù được vẽ nhiều lần", async () => {
    const doc = await PDFDocument.create();
    const image = await doc.embedJpg(JPEG_1X1);
    for (let i = 0; i < 3; i++) {
      doc.addPage([100, 100]).drawImage(image, { x: 0, y: 0, width: 10, height: 10 });
    }
    const result = await extractPdfJpegImages(toArrayBuffer(await doc.save()));
    expect(result.images).toHaveLength(1);
  });
});
