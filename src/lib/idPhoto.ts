import { encodeCanvas } from "./imageCanvas";
import { closeDrawable, getDrawableSize, loadDrawable } from "./imageLoader";

type SizeMm = { width: number; height: number };

export const ID_PHOTO_SIZES = [
  { id: "3x4", width: 30, height: 40, vi: "3×4 cm", en: "3×4 cm" },
  { id: "4x6", width: 40, height: 60, vi: "4×6 cm", en: "4×6 cm" },
  { id: "2x3", width: 20, height: 30, vi: "2×3 cm", en: "2×3 cm" },
  { id: "35x45", width: 35, height: 45, vi: "3,5×4,5 cm", en: "3.5×4.5 cm" },
  { id: "5x5", width: 51, height: 51, vi: "2×2 inch (5,1 cm)", en: "2×2 in (5.1 cm)" },
] as const;

export const PAPER_SIZES = [
  { id: "10x15", width: 102, height: 152, vi: "Giấy ảnh 10×15", en: "10×15 photo paper" },
  { id: "13x18", width: 127, height: 178, vi: "Giấy ảnh 13×18", en: "13×18 photo paper" },
  { id: "a4", width: 210, height: 297, vi: "Giấy A4", en: "A4 paper" },
] as const;

const DPI = 600;
const MARGIN_MM = 4;
const GAP_MM = 2;
const POINTS_PER_MM = 72 / 25.4;

/** Xếp được nhiều ảnh nhất lên tờ giấy (thử cả giấy dọc lẫn ngang), căn giữa. Đơn vị mm. */
export function layoutSheet(photo: SizeMm, paper: SizeMm) {
  const fit = (length: number, item: number) =>
    Math.max(0, Math.floor((length - 2 * MARGIN_MM + GAP_MM) / (item + GAP_MM)));
  const arrange = (width: number, height: number) => {
    const cols = fit(width, photo.width);
    const rows = fit(height, photo.height);
    const left = (width - cols * (photo.width + GAP_MM) + GAP_MM) / 2;
    const top = (height - rows * (photo.height + GAP_MM) + GAP_MM) / 2;
    const positions = Array.from({ length: cols * rows }, (_, i) => ({
      x: left + (i % cols) * (photo.width + GAP_MM),
      y: top + Math.floor(i / cols) * (photo.height + GAP_MM),
    }));
    return { width, height, positions };
  };
  const portrait = arrange(paper.width, paper.height);
  const landscape = arrange(paper.height, paper.width);
  return landscape.positions.length > portrait.positions.length ? landscape : portrait;
}

/** Vị trí đầu trong ảnh, theo tỉ lệ 0–1: đỉnh đầu, cằm và trục giữa. */
export type HeadArea = { top: number; bottom: number; centerX: number };

/** Khung hướng dẫn trong ảnh thẻ: đầu nằm từ 12% tới 74% chiều cao. */
export const HEAD_GUIDE = { top: 0.12, height: 0.62 };

/** Khung cắt (theo %) đặt đầu đúng vào khung hướng dẫn, không vượt ra ngoài ảnh. */
export function cropAroundHead(head: HeadArea, image: SizeMm, aspect: number) {
  const wanted = ((head.bottom - head.top) * image.height) / HEAD_GUIDE.height;
  const height = Math.min(wanted, image.height, image.width / aspect);
  const width = height * aspect;
  const inside = (value: number, max: number) => Math.min(Math.max(0, value), max);
  const x = inside(head.centerX * image.width - width / 2, image.width - width);
  const y = inside(
    head.top * image.height - HEAD_GUIDE.top * height,
    image.height - height
  );
  return {
    unit: "%" as const,
    x: (x / image.width) * 100,
    y: (y / image.height) * 100,
    width: (width / image.width) * 100,
    height: (height / image.height) * 100,
  };
}

/** Ghi mật độ điểm ảnh vào JPEG để khi in ra đúng kích thước thật. */
export function setJpegDpi(bytes: Uint8Array, dpi: number): Uint8Array {
  const isJfif =
    bytes[2] === 0xff &&
    bytes[3] === 0xe0 &&
    String.fromCharCode(...bytes.slice(6, 10)) === "JFIF";
  if (!isJfif) return bytes;
  const result = new Uint8Array(bytes);
  result[13] = 1; // đơn vị: điểm ảnh trên inch
  result[14] = result[16] = dpi >> 8;
  result[15] = result[17] = dpi & 255;
  return result;
}

/** `crop` theo tỉ lệ 0–1 của ảnh. `color` null: không tô nền (giữ nền gốc). */
export async function renderIdPhoto(
  source: Blob,
  crop: { x: number; y: number; width: number; height: number },
  size: SizeMm,
  color: string | null
): Promise<Blob> {
  const drawable = await loadDrawable(source as File);
  try {
    const image = getDrawableSize(drawable);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round((size.width / 25.4) * DPI);
    canvas.height = Math.round((size.height / 25.4) * DPI);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context unavailable");
    ctx.fillStyle = color ?? "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(
      drawable,
      crop.x * image.width,
      crop.y * image.height,
      crop.width * image.width,
      crop.height * image.height,
      0,
      0,
      canvas.width,
      canvas.height
    );
    const jpeg = await encodeCanvas(canvas, "jpeg", 95);
    const bytes = setJpegDpi(new Uint8Array(await jpeg.arrayBuffer()), DPI);
    return new Blob([new Uint8Array(bytes)], { type: "image/jpeg" });
  } finally {
    closeDrawable(drawable);
  }
}

/** Tờ in PDF đúng kích thước thật, mỗi ảnh có viền mảnh để cắt. */
export async function createPhotoSheet(
  photoJpeg: ArrayBuffer,
  photo: SizeMm,
  paper: SizeMm
): Promise<Blob> {
  const { PDFDocument, rgb } = await import("pdf-lib");
  const doc = await PDFDocument.create();
  const image = await doc.embedJpg(photoJpeg);
  const sheet = layoutSheet(photo, paper);
  const page = doc.addPage([sheet.width * POINTS_PER_MM, sheet.height * POINTS_PER_MM]);
  for (const { x, y } of sheet.positions) {
    const rect = {
      x: x * POINTS_PER_MM,
      y: (sheet.height - y - photo.height) * POINTS_PER_MM,
      width: photo.width * POINTS_PER_MM,
      height: photo.height * POINTS_PER_MM,
    };
    page.drawImage(image, rect);
    page.drawRectangle({ ...rect, borderColor: rgb(0.7, 0.7, 0.7), borderWidth: 0.25 });
  }
  return new Blob([new Uint8Array(await doc.save())], { type: "application/pdf" });
}
