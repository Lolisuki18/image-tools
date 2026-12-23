import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import {
  createPhotoSheet,
  cropAroundHead,
  HEAD_GUIDE,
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

describe("cropAroundHead", () => {
  const image = { width: 3000, height: 4000 };

  it("đặt đỉnh đầu và cằm đúng khung hướng dẫn", () => {
    const head = { top: 0.3, bottom: 0.5, centerX: 0.4 };
    const crop = cropAroundHead(head, image, 3 / 4);
    const inCrop = (y: number) => (y * 100 - crop.y) / crop.height;
    expect(inCrop(head.top)).toBeCloseTo(HEAD_GUIDE.top);
    expect(inCrop(head.bottom)).toBeCloseTo(HEAD_GUIDE.top + HEAD_GUIDE.height);
    expect(crop.x + crop.width / 2).toBeCloseTo(40);
    expect((crop.width * 3000) / (crop.height * 4000)).toBeCloseTo(3 / 4);
  });

  it("không vượt ra ngoài ảnh khi mặt sát mép hoặc quá lớn", () => {
    for (const head of [
      { top: -0.05, bottom: 0.2, centerX: 0.05 },
      { top: 0.05, bottom: 0.95, centerX: 0.95 },
    ]) {
      const crop = cropAroundHead(head, image, 1);
      expect(crop.x).toBeGreaterThanOrEqual(0);
      expect(crop.y).toBeGreaterThanOrEqual(0);
      expect(crop.x + crop.width).toBeLessThanOrEqual(100.001);
      expect(crop.y + crop.height).toBeLessThanOrEqual(100.001);
      expect((crop.width * 3000) / (crop.height * 4000)).toBeCloseTo(1);
    }
  });
});
