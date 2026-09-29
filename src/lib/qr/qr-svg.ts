import QRCode from "qrcode";
import type { QRStyleOptions } from "@/components/qr-code/types";
import { isCornerEyeModule, isLogoModule } from "./qr-canvas";

/**
 * Sinh chuỗi SVG cho mắt định vị 7x7 modules
 */
function generateCornerEyeSVG(
  x: number,
  y: number,
  cellSize: number,
  color: string,
  style: QRStyleOptions["cornerEyeStyle"]
): string {
  const outerSize = 7 * cellSize;
  const innerOffset = 2 * cellSize;
  const innerSize = 3 * cellSize;

  if (style === "circle") {
    const cx = x + outerSize / 2;
    const cy = y + outerSize / 2;
    const outerR = outerSize / 2;
    const innerR = innerSize / 2;
    const strokeW = cellSize;

    return `
      <!-- Corner Eye (Circle) -->
      <circle cx="${cx}" cy="${cy}" r="${outerR - strokeW / 2}" fill="none" stroke="${color}" stroke-width="${strokeW}" />
      <circle cx="${cx}" cy="${cy}" r="${innerR}" fill="${color}" />
    `;
  }

  if (style === "rounded") {
    const outerRx = cellSize * 1.8;
    const innerRx = cellSize * 0.8;
    const strokeW = cellSize;

    return `
      <!-- Corner Eye (Rounded) -->
      <rect x="${x + strokeW / 2}" y="${y + strokeW / 2}" width="${outerSize - strokeW}" height="${outerSize - strokeW}" rx="${outerRx}" fill="none" stroke="${color}" stroke-width="${strokeW}" />
      <rect x="${x + innerOffset}" y="${y + innerOffset}" width="${innerSize}" height="${innerSize}" rx="${innerRx}" fill="${color}" />
    `;
  }

  // Square
  const strokeW = cellSize;
  return `
    <!-- Corner Eye (Square) -->
    <rect x="${x + strokeW / 2}" y="${y + strokeW / 2}" width="${outerSize - strokeW}" height="${outerSize - strokeW}" fill="none" stroke="${color}" stroke-width="${strokeW}" />
    <rect x="${x + innerOffset}" y="${y + innerOffset}" width="${innerSize}" height="${innerSize}" fill="${color}" />
  `;
}

/**
 * Sinh chuỗi XML SVG hoàn chỉnh, giữ trọn vẹn styles, tối ưu single <path> cho square modules
 */
export function generateQRCodeSVG(
  text: string,
  options: QRStyleOptions,
  size: number = 512
): string {
  if (!text.trim()) return "";

  const ecLevel = options.logoUrl ? "H" : options.errorCorrectionLevel;
  const qr = QRCode.create(text, { errorCorrectionLevel: ecLevel });
  const matrix = qr.modules;
  const count = matrix.size;

  const marginModules = 3.5;
  const totalModules = count + marginModules * 2;
  const cellSize = size / totalModules;
  const offset = marginModules * cellSize;

  const hasLogo = Boolean(options.logoUrl);
  const logoCellRadius = hasLogo ? Math.max(2, Math.floor(count * 0.11)) : 0;

  const fgColor = options.foregroundColor;
  const bgColor = options.backgroundColor;

  // Background
  const bgElement = options.transparentBackground
    ? ""
    : `<rect width="${size}" height="${size}" fill="${bgColor}" />`;

  // Corner eyes
  const cornerCoords = [
    { r: 0, c: 0 },
    { r: 0, c: count - 7 },
    { r: count - 7, c: 0 },
  ];

  const cornerEyesSVG = cornerCoords
    .map(({ r, c }) => {
      const eyeX = offset + c * cellSize;
      const eyeY = offset + r * cellSize;
      return generateCornerEyeSVG(eyeX, eyeY, cellSize, fgColor, options.cornerEyeStyle);
    })
    .join("\n");

  // Modules / Dots
  let modulesSVG = "";

  if (options.dotStyle === "square") {
    // TỐI ƯU CỰC ĐỈNH: Ghép toàn bộ ô vuông thành 1 chuỗi path 'd' duy nhất
    // M x y h w v h h -w Z
    let pathD = "";
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (isCornerEyeModule(r, c, count)) continue;
        if (hasLogo && isLogoModule(r, c, count, logoCellRadius)) continue;
        if (!matrix.get(r, c)) continue;

        const x = Number((offset + c * cellSize).toFixed(2));
        const y = Number((offset + r * cellSize).toFixed(2));
        const s = Number((cellSize + 0.05).toFixed(2));
        pathD += `M${x} ${y}h${s}v${s}h-${s}Z `;
      }
    }
    modulesSVG = `<path d="${pathD.trim()}" fill="${fgColor}" />`;
  } else if (options.dotStyle === "dots") {
    const radius = Number(((cellSize / 2) * 0.88).toFixed(2));
    const circles: string[] = [];
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (isCornerEyeModule(r, c, count)) continue;
        if (hasLogo && isLogoModule(r, c, count, logoCellRadius)) continue;
        if (!matrix.get(r, c)) continue;

        const cx = Number((offset + c * cellSize + cellSize / 2).toFixed(2));
        const cy = Number((offset + r * cellSize + cellSize / 2).toFixed(2));
        circles.push(`<circle cx="${cx}" cy="${cy}" r="${radius}" fill="${fgColor}" />`);
      }
    }
    modulesSVG = circles.join("\n");
  } else {
    // Rounded rect
    const rx = Number((cellSize * 0.35).toFixed(2));
    const rects: string[] = [];
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (isCornerEyeModule(r, c, count)) continue;
        if (hasLogo && isLogoModule(r, c, count, logoCellRadius)) continue;
        if (!matrix.get(r, c)) continue;

        const x = Number((offset + c * cellSize).toFixed(2));
        const y = Number((offset + r * cellSize).toFixed(2));
        const s = Number(cellSize.toFixed(2));
        rects.push(
          `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${rx}" fill="${fgColor}" />`
        );
      }
    }
    modulesSVG = rects.join("\n");
  }

  // Logo Badge & Image
  let logoSVG = "";
  if (hasLogo && options.logoUrl) {
    const center = size / 2;
    const maxBoxSize = (logoCellRadius * 2 + 1.2) * cellSize;
    const nativeAspect = options.logoAspectRatio || 1;

    let drawW = maxBoxSize * 0.85;
    let drawH = maxBoxSize * 0.85;
    if (nativeAspect > 1) {
      drawH = drawW / nativeAspect;
    } else {
      drawW = drawH * nativeAspect;
    }

    const badgeW = drawW + cellSize * 1.2;
    const badgeH = drawH + cellSize * 1.2;
    const badgeRadius = Math.min(badgeW, badgeH) * 0.22;
    const badgeX = center - badgeW / 2;
    const badgeY = center - badgeH / 2;
    const logoX = center - drawW / 2;
    const logoY = center - drawH / 2;

    logoSVG = `
      <!-- Logo Safe-Area Badge -->
      <rect x="${badgeX.toFixed(2)}" y="${badgeY.toFixed(2)}" width="${badgeW.toFixed(2)}" height="${badgeH.toFixed(2)}" rx="${badgeRadius.toFixed(2)}" fill="#ffffff" filter="drop-shadow(0px 2px 4px rgba(0,0,0,0.15))" />
      <!-- Logo Image -->
      <image href="${options.logoUrl}" x="${logoX.toFixed(2)}" y="${logoY.toFixed(2)}" width="${drawW.toFixed(2)}" height="${drawH.toFixed(2)}" preserveAspectRatio="xMidYMid meet" />
    `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
  ${bgElement}
  ${cornerEyesSVG}
  ${modulesSVG}
  ${logoSVG}
</svg>`;
}
