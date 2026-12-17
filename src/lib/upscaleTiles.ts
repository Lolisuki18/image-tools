// Chia ảnh thành các ô để chạy model upscale từng ô một (giảm đỉnh bộ nhớ của model và cho
// phép báo tiến độ). Mỗi ô "lõi" không chồng lấn; vùng đưa vào model được nới thêm `overlap`
// điểm ảnh mỗi phía để mép ô không bị lệch màu/đường nối, sau đó chỉ giữ phần lõi của kết quả.

export type TileRect = { x: number; y: number; w: number; h: number };

export type UpscaleTile = {
  /** Vùng (trong ảnh gốc) mà kết quả của ô này chịu trách nhiệm. */
  core: TileRect;
  /** Vùng thực sự đưa vào model = core nới thêm overlap, đã cắt theo biên ảnh. */
  input: TileRect;
};

export function planTiles(
  width: number,
  height: number,
  { tileSize, overlap }: { tileSize: number; overlap: number }
): UpscaleTile[] {
  if (![width, height, tileSize].every((n) => Number.isInteger(n) && n >= 1)) {
    throw new Error("planTiles: kích thước phải là số nguyên dương");
  }
  if (!Number.isInteger(overlap) || overlap < 0) {
    throw new Error("planTiles: overlap phải là số nguyên không âm");
  }

  // Chia đều để không sinh ra ô lõi quá nhỏ ở mép (vd 513 = 256 + 256 + 1).
  const cols = Math.ceil(width / tileSize);
  const rows = Math.ceil(height / tileSize);
  const coreW = Math.ceil(width / cols);
  const coreH = Math.ceil(height / rows);

  const tiles: UpscaleTile[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x0 = col * coreW;
      const y0 = row * coreH;
      const x1 = Math.min(width, x0 + coreW);
      const y1 = Math.min(height, y0 + coreH);
      const ix0 = Math.max(0, x0 - overlap);
      const iy0 = Math.max(0, y0 - overlap);
      const ix1 = Math.min(width, x1 + overlap);
      const iy1 = Math.min(height, y1 + overlap);
      tiles.push({
        core: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 },
        input: { x: ix0, y: iy0, w: ix1 - ix0, h: iy1 - iy0 },
      });
    }
  }
  return tiles;
}
