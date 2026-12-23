import { encodeCanvas } from "./imageCanvas";
import type { HeadArea } from "./idPhoto";

const MASK_MAX_DIMENSION = 800;

/**
 * Phần ảnh thuộc về những người khác (1 = xóa). `keep` và `others` là vị trí khuôn mặt trong
 * mảng `opaque`. Mảnh rời và viền mờ được chia cho người gần nhất.
 * `touching`: có người dính liền với người được giữ nên không tách ra được.
 */
export function maskOthers(
  opaque: Uint8Array,
  width: number,
  keep: number,
  others: number[]
): { remove: Uint8Array; touching: boolean } {
  const KEEP = 1;
  const OTHER = 2;
  const owner = new Uint8Array(opaque.length);
  const queue = new Int32Array(opaque.length);

  /** Loang từ các ô đầu hàng đợi ra những ô chưa có chủ; trả về độ dài hàng đợi. */
  const spread = (length: number, allowed: (cell: number) => boolean) => {
    for (let head = 0; head < length; head++) {
      const cell = queue[head];
      const x = cell % width;
      const visit = (next: number) => {
        if (owner[next] || !allowed(next)) return;
        owner[next] = owner[cell];
        queue[length++] = next;
      };
      if (x > 0) visit(cell - 1);
      if (x < width - 1) visit(cell + 1);
      if (cell >= width) visit(cell - width);
      if (cell + width < owner.length) visit(cell + width);
    }
  };
  const claim = (cell: number, label: number) => {
    owner[cell] = label;
    queue[0] = cell;
    spread(1, (next) => opaque[next] === 1);
  };

  let touching = false;
  if (opaque[keep]) {
    claim(keep, KEEP);
    for (const other of others) {
      if (!opaque[other]) continue;
      if (owner[other] === KEEP) touching = true;
      else if (!owner[other]) claim(other, OTHER);
    }
  }
  let length = 0;
  for (let cell = 0; cell < owner.length; cell++) if (owner[cell]) queue[length++] = cell;
  spread(length, () => true);
  return { remove: owner.map((label) => (label === OTHER ? 1 : 0)), touching };
}

/** Xóa những người khác khỏi ảnh đã tách nền, chỉ giữ người ở `heads[index]`. */
export async function keepPerson(cutout: Blob, heads: HeadArea[], index: number) {
  const bitmap = await createImageBitmap(cutout);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(bitmap, 0, 0);

  const mask = document.createElement("canvas");
  const scale = Math.min(1, MASK_MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  mask.width = Math.round(bitmap.width * scale);
  mask.height = Math.round(bitmap.height * scale);
  const maskCtx = mask.getContext("2d", { willReadFrequently: true })!;
  maskCtx.drawImage(bitmap, 0, 0, mask.width, mask.height);
  bitmap.close();

  const pixels = maskCtx.getImageData(0, 0, mask.width, mask.height);
  const opaque = new Uint8Array(mask.width * mask.height);
  for (let i = 0; i < opaque.length; i++)
    opaque[i] = pixels.data[i * 4 + 3] > 128 ? 1 : 0;
  const inside = (value: number, size: number) =>
    Math.min(size - 1, Math.max(0, Math.floor(value * size)));
  const faces = heads.map(
    ({ top, bottom, centerX }) =>
      inside(top + (bottom - top) * 0.6, mask.height) * mask.width +
      inside(centerX, mask.width)
  );
  const { remove, touching } = maskOthers(
    opaque,
    mask.width,
    faces[index],
    faces.filter((_, i) => i !== index)
  );
  if (!remove.includes(1)) return { blob: cutout, touching };

  for (let i = 0; i < remove.length; i++) pixels.data[i * 4 + 3] = remove[i] * 255;
  maskCtx.putImageData(pixels, 0, 0);
  ctx.globalCompositeOperation = "destination-out";
  ctx.drawImage(mask, 0, 0, canvas.width, canvas.height);
  return { blob: await encodeCanvas(canvas, "png", 100), touching };
}
