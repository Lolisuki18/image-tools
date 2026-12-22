import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import {
  createPhotoSheet,
  ID_PHOTO_SIZES,
  layoutSheet,
  PAPER_SIZES,
  setJpegDpi,
} from "./idPhoto";

describe("layoutSheet", () => {
  it("mọi khổ ảnh nằm gọn trong giấy và không chồng nhau", () => {
    for (const photo of ID_PHOTO_SIZES) {
      for (const paper of PAPER_SIZES) {
        const sheet = layoutSheet(photo, paper);
        const name = `${photo.id} trên ${paper.id}`;
        expect(sheet.positions.length, name).toBeGreaterThan(1);
        for (const [i, a] of sheet.positions.entries()) {
          expect(a.x, name).toBeGreaterThanOrEqual(4);
          expect(a.y, name).toBeGreaterThanOrEqual(4);
          expect(a.x + photo.width, name).toBeLessThanOrEqual(sheet.width - 4);
          expect(a.y + photo.height, name).toBeLessThanOrEqual(sheet.height - 4);
          for (const b of sheet.positions.slice(i + 1)) {
            const apart =
              Math.abs(a.x - b.x) >= photo.width || Math.abs(a.y - b.y) >= photo.height;
            expect(apart, name).toBe(true);
          }
        }
      }
    }
  });

  it("xoay giấy khi xếp ngang được nhiều hơn", () => {
    const sheet = layoutSheet({ width: 60, height: 40 }, { width: 100, height: 150 });
    expect(sheet.positions).toHaveLength(4);
    expect(sheet.width).toBe(150);
  });
});

// JPEG 1×1 có header JFIF.
const JPEG = Uint8Array.from(
  atob(
    "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k="
  ),
  (char) => char.charCodeAt(0)
);

it("setJpegDpi ghi đúng mật độ, không đụng file không phải JFIF", () => {
  const result = setJpegDpi(JPEG, 600);
  expect([...result.slice(13, 18)]).toEqual([1, 2, 88, 2, 88]);
  expect(result.length).toBe(JPEG.length);
  const other = new Uint8Array([0xff, 0xd8, 0xff, 0xe1, 0, 0, 0, 0, 0, 0]);
  expect(setJpegDpi(other, 600)).toBe(other);
});

it("tờ in PDF đúng kích thước giấy thật", async () => {
  const photo = { width: 30, height: 40 };
  const blob = await createPhotoSheet(new Uint8Array(JPEG).buffer, photo, PAPER_SIZES[0]);
  const page = (await PDFDocument.load(await blob.arrayBuffer())).getPage(0);
  expect((page.getWidth() / 72) * 25.4).toBeCloseTo(102);
  expect((page.getHeight() / 72) * 25.4).toBeCloseTo(152);
});
