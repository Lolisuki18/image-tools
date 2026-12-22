let filterWorks: boolean | null = null;

/** Safari cũ bỏ qua `ctx.filter` mà không báo lỗi → phải vẽ thử rồi đọc điểm ảnh mới biết chắc. */
function canvasFilterWorks(): boolean {
  if (filterWorks === null) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 16;
    const ctx = canvas.getContext("2d");
    if (!ctx) return false;
    ctx.filter = "blur(2px)";
    ctx.fillRect(6, 6, 4, 4);
    // Điểm ngay ngoài hình vuông chỉ có màu nếu blur thật sự chạy.
    filterWorks = ctx.getImageData(5, 8, 1, 1).data[3] > 0;
  }
  return filterWorks;
}

/**
 * Chạy `draw` với hiệu ứng blur lên `ctx`. Trình duyệt không có `ctx.filter` thì vẽ vào canvas
 * nhỏ rồi phóng lại, để vùng cần che không bao giờ bị giữ nguyên nét.
 */
export function drawBlurred(
  ctx: CanvasRenderingContext2D,
  blurPx: number,
  draw: (target: CanvasRenderingContext2D) => void,
  useFilter = canvasFilterWorks()
): void {
  if (useFilter) {
    ctx.filter = `blur(${blurPx}px)`;
    draw(ctx);
    ctx.filter = "none";
    return;
  }

  const { width, height } = ctx.canvas;
  const factor = Math.max(1, blurPx * 2);
  const small = document.createElement("canvas");
  small.width = Math.max(1, Math.ceil(width / factor));
  small.height = Math.max(1, Math.ceil(height / factor));
  const smallCtx = small.getContext("2d");
  if (!smallCtx) throw new Error("Canvas 2D context unavailable");
  smallCtx.imageSmoothingQuality = "high";
  smallCtx.scale(small.width / width, small.height / height);
  draw(smallCtx);

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(small, 0, 0, width, height);
  ctx.restore();
}
