// Bố cục ghép ảnh (collage) dạng lưới. Phần tính toán thuần để test được; vẽ canvas ở renderCollage.

export type CollageOptions = {
  /** Số cột tối đa (bị chặn bởi số ảnh). */
  columns: number;
  /** Khoảng cách giữa các ô và viền ngoài, tính theo % chiều rộng ảnh ghép (0–10). */
  gapPercent: number;
  /** Tỉ lệ rộng/cao của mỗi ô. */
  cellAspect: number;
  /** Bo góc ô, % cạnh ngắn của ô (0–50). */
  radiusPercent: number;
  background: string;
};

export type CollageCell = { x: number; y: number; w: number; h: number };

export type CollageLayout = { width: number; height: number; cells: CollageCell[] };

export const COLLAGE_MAX_IMAGES = 12;

export function computeCollageLayout(
  count: number,
  options: Pick<CollageOptions, "columns" | "gapPercent" | "cellAspect">,
  canvasWidth: number
): CollageLayout {
  if (!Number.isInteger(count) || count < 1)
    throw new Error("count phải là số nguyên ≥ 1");
  if (!(canvasWidth > 0)) throw new Error("canvasWidth phải > 0");
  if (!(options.cellAspect > 0)) throw new Error("cellAspect phải > 0");

  const columns = Math.max(1, Math.min(Math.floor(options.columns), count));
  const rows = Math.ceil(count / columns);
  const gap = Math.round((options.gapPercent / 100) * canvasWidth);

  const cellW = (canvasWidth - gap * (columns + 1)) / columns;
  if (cellW <= 0) throw new Error("Khoảng cách quá lớn so với số cột");
  const cellH = cellW / options.cellAspect;
  const height = Math.round(gap * (rows + 1) + cellH * rows);

  const cells: CollageCell[] = [];
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / columns);
    const col = i % columns;
    const inRow = row === rows - 1 ? count - row * columns : columns;
    // Hàng cuối thiếu ảnh thì căn giữa cho cân đối.
    const rowOffset = ((columns - inRow) * (cellW + gap)) / 2;
    cells.push({
      x: gap + col * (cellW + gap) + rowOffset,
      y: gap + row * (cellH + gap),
      w: cellW,
      h: cellH,
    });
  }
  return { width: canvasWidth, height, cells };
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export type DrawableSource = { source: CanvasImageSource; width: number; height: number };

/** Vẽ collage lên canvas (đặt lại kích thước canvas theo bố cục). Ảnh được cắt "cover" vừa ô. */
export function renderCollage(
  canvas: HTMLCanvasElement,
  images: readonly DrawableSource[],
  options: CollageOptions,
  canvasWidth: number
): CollageLayout {
  const layout = computeCollageLayout(images.length, options, canvasWidth);
  canvas.width = layout.width;
  canvas.height = layout.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");
  ctx.imageSmoothingQuality = "high";

  ctx.fillStyle = options.background;
  ctx.fillRect(0, 0, layout.width, layout.height);

  layout.cells.forEach((cell, i) => {
    const img = images[i];
    ctx.save();
    roundedRect(
      ctx,
      cell.x,
      cell.y,
      cell.w,
      cell.h,
      (options.radiusPercent / 100) * Math.min(cell.w, cell.h)
    );
    ctx.clip();
    const scale = Math.max(cell.w / img.width, cell.h / img.height);
    const w = img.width * scale;
    const h = img.height * scale;
    ctx.drawImage(img.source, cell.x + (cell.w - w) / 2, cell.y + (cell.h - h) / 2, w, h);
    ctx.restore();
  });
  return layout;
}
