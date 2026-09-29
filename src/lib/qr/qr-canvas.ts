import QRCode from "qrcode";
import type { QRStyleOptions } from "@/components/qr-code/types";

/**
 * Kiểm tra xem module (r, c) có thuộc 1 trong 3 mắt định vị (Corner Eyes) 7x7 không
 */
export function isCornerEyeModule(r: number, c: number, count: number): boolean {
  if (r < 7 && c < 7) return true; // Góc trên bên trái
  if (r < 7 && c >= count - 7) return true; // Góc trên bên phải
  if (r >= count - 7 && c < 7) return true; // Góc dưới bên trái
  return false;
}

/**
 * Kiểm tra xem module (r, c) có nằm trong vùng safe-area của Logo ở giữa không
 */
export function isLogoModule(
  r: number,
  c: number,
  count: number,
  radius: number
): boolean {
  if (radius <= 0) return false;
  const mid = (count - 1) / 2;
  return Math.abs(r - mid) <= radius && Math.abs(c - mid) <= radius;
}

/**
 * Vẽ một mắt định vị (Corner Eye) 7x7 modules theo style đã chọn
 */
function drawCornerEye(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  cellSize: number,
  color: string,
  style: QRStyleOptions["cornerEyeStyle"]
) {
  const outerSize = 7 * cellSize;
  const innerOffset = 2 * cellSize;
  const innerSize = 3 * cellSize;

  ctx.fillStyle = color;

  if (style === "circle") {
    // Vòng tròn lớn ngoài cùng
    ctx.beginPath();
    ctx.arc(x + outerSize / 2, y + outerSize / 2, outerSize / 2, 0, Math.PI * 2);
    ctx.fill();

    // Vòng tròn khoét rỗng
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x + outerSize / 2, y + outerSize / 2, (5 * cellSize) / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Tâm tròn ở giữa
    ctx.beginPath();
    ctx.arc(x + outerSize / 2, y + outerSize / 2, innerSize / 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (style === "rounded") {
    const outerRadius = cellSize * 1.8;
    const innerRadius = cellSize * 0.8;

    // Khung ngoài bo góc
    ctx.beginPath();
    ctx.roundRect(x, y, outerSize, outerSize, outerRadius);
    ctx.fill();

    // Khoét rỗng khung giữa
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.roundRect(x + cellSize, y + cellSize, 5 * cellSize, 5 * cellSize, cellSize * 1.2);
    ctx.fill();
    ctx.restore();

    // Tâm ở giữa bo góc
    ctx.beginPath();
    ctx.roundRect(x + innerOffset, y + innerOffset, innerSize, innerSize, innerRadius);
    ctx.fill();
  } else {
    // Vuông tiêu chuẩn
    ctx.fillRect(x, y, outerSize, outerSize);

    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillRect(x + cellSize, y + cellSize, 5 * cellSize, 5 * cellSize);
    ctx.restore();

    ctx.fillRect(x + innerOffset, y + innerOffset, innerSize, innerSize);
  }
}

/**
 * Load ảnh từ URL thành HTMLImageElement
 */
function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

/**
 * Render toàn bộ mã QR lên thẻ Canvas theo tùy chỉnh thẩm mỹ
 */
export async function renderQRCodeToCanvas(
  canvas: HTMLCanvasElement,
  text: string,
  options: QRStyleOptions,
  resolution: number = 512
): Promise<void> {
  if (!text.trim()) {
    const ctx = canvas.getContext("2d");
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    return;
  }

  // Tự động nâng cấp error correction level lên 'H' nếu có logo
  const ecLevel = options.logoUrl ? "H" : options.errorCorrectionLevel;

  const qr = QRCode.create(text, {
    errorCorrectionLevel: ecLevel,
  });

  const matrix = qr.modules;
  const count = matrix.size;

  canvas.width = resolution;
  canvas.height = resolution;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;

  ctx.clearRect(0, 0, resolution, resolution);

  // 1. Vẽ nền (Background)
  if (!options.transparentBackground) {
    ctx.fillStyle = options.backgroundColor;
    ctx.fillRect(0, 0, resolution, resolution);
  }

  // Tỉ lệ margin chuẩn (4 modules mỗi bên)
  const marginModules = 3.5;
  const totalModules = count + marginModules * 2;
  const cellSize = resolution / totalModules;
  const offset = marginModules * cellSize;

  // Tính bán kính safe area cho logo (nếu có)
  const hasLogo = Boolean(options.logoUrl);
  // Bán kính modules của logo: chiếm khoảng 20% - 24% tổng số modules
  const logoCellRadius = hasLogo ? Math.max(2, Math.floor(count * 0.11)) : 0;

  // 2. Vẽ 3 Mắt định vị (Corner Eyes)
  const cornerCoords = [
    { r: 0, c: 0 },
    { r: 0, c: count - 7 },
    { r: count - 7, c: 0 },
  ];

  for (const { r, c } of cornerCoords) {
    const eyeX = offset + c * cellSize;
    const eyeY = offset + r * cellSize;
    drawCornerEye(
      ctx,
      eyeX,
      eyeY,
      cellSize,
      options.foregroundColor,
      options.cornerEyeStyle
    );
  }

  // 3. Vẽ các chấm dữ liệu (Data Dots/Modules)
  ctx.fillStyle = options.foregroundColor;

  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      // Bỏ qua nếu là mắt định vị hoặc nằm trong vùng an toàn của logo
      if (isCornerEyeModule(r, c, count)) continue;
      if (hasLogo && isLogoModule(r, c, count, logoCellRadius)) continue;

      const isDark = matrix.get(r, c);
      if (!isDark) continue;

      const x = offset + c * cellSize;
      const y = offset + r * cellSize;

      if (options.dotStyle === "dots") {
        ctx.beginPath();
        ctx.arc(
          x + cellSize / 2,
          y + cellSize / 2,
          (cellSize / 2) * 0.88,
          0,
          Math.PI * 2
        );
        ctx.fill();
      } else if (options.dotStyle === "rounded") {
        ctx.beginPath();
        ctx.roundRect(x, y, cellSize, cellSize, cellSize * 0.35);
        ctx.fill();
      } else {
        // Vuông
        ctx.fillRect(x, y, cellSize + 0.3, cellSize + 0.3); // +0.3 để tránh subpixel gap
      }
    }
  }

  // 4. Vẽ Logo ở trung tâm (kèm viền safe area và bảo toàn tỷ lệ khung hình)
  if (hasLogo && options.logoUrl) {
    try {
      const img = await loadImage(options.logoUrl);
      const center = resolution / 2;
      const maxBoxSize = (logoCellRadius * 2 + 1.2) * cellSize;

      // Bảo toàn tỷ lệ khung hình gốc (Aspect Ratio)
      const nativeAspect = img.naturalWidth / img.naturalHeight || 1;
      let drawW = maxBoxSize * 0.85;
      let drawH = maxBoxSize * 0.85;

      if (nativeAspect > 1) {
        drawH = drawW / nativeAspect;
      } else {
        drawW = drawH * nativeAspect;
      }

      // Vẽ tấm khiên đệm bảo vệ (Safe-Area Badge màu trắng bo góc)
      const badgeW = drawW + cellSize * 1.2;
      const badgeH = drawH + cellSize * 1.2;
      const badgeRadius = Math.min(badgeW, badgeH) * 0.22;

      ctx.save();
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "rgba(0, 0, 0, 0.15)";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.roundRect(
        center - badgeW / 2,
        center - badgeH / 2,
        badgeW,
        badgeH,
        badgeRadius
      );
      ctx.fill();
      ctx.restore();

      // Vẽ ảnh logo
      ctx.drawImage(img, center - drawW / 2, center - drawH / 2, drawW, drawH);
    } catch {
      // Bỏ qua lỗi load logo để không làm chết cả canvas
    }
  }
}
