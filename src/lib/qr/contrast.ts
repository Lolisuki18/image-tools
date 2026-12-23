/**
 * Phân tích mã màu HEX sang RGB
 */
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const cleanHex = hex.replace("#", "").trim();
  // Sai ký tự (vd "zzz") phải trả null để caller dùng màu mặc định, thay vì NaN.
  if (!/^[0-9a-f]+$/i.test(cleanHex)) return null;
  if (cleanHex.length === 3) {
    const r = parseInt(cleanHex[0] + cleanHex[0], 16);
    const g = parseInt(cleanHex[1] + cleanHex[1], 16);
    const b = parseInt(cleanHex[2] + cleanHex[2], 16);
    return { r, g, b };
  }
  if (cleanHex.length === 6) {
    const r = parseInt(cleanHex.slice(0, 2), 16);
    const g = parseInt(cleanHex.slice(2, 4), 16);
    const b = parseInt(cleanHex.slice(4, 6), 16);
    return { r, g, b };
  }
  return null;
}

/**
 * Tính Relative Luminance theo chuẩn WCAG 2.1
 */
function getLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

import type { Locale } from "@/hooks/useLocale";

export type ContrastCheckResult = {
  isInverted: boolean;
  isLowContrast: boolean;
  contrastRatio: number;
  warningMessage: string | null;
};

/**
 * Kiểm tra độ tương phản giữa màu chấm (foreground) và màu nền (background).
 * Hầu hết camera chỉ nhận diện mã QR khi chấm TỐI trên nền SÁNG.
 */
export function checkQRContrast(
  fgHex: string,
  bgHex: string,
  isTransparentBg: boolean,
  locale: Locale = "vi"
): ContrastCheckResult {
  const fgRgb = hexToRgb(fgHex) ?? { r: 0, g: 0, b: 0 };
  // Nếu nền trong suốt, giả định in/quét trên bề mặt sáng (giấy trắng)
  const bgRgb = isTransparentBg
    ? { r: 255, g: 255, b: 255 }
    : (hexToRgb(bgHex) ?? { r: 255, g: 255, b: 255 });

  const fgLum = getLuminance(fgRgb.r, fgRgb.g, fgRgb.b);
  const bgLum = getLuminance(bgRgb.r, bgRgb.g, bgRgb.b);

  const lighter = Math.max(fgLum, bgLum);
  const darker = Math.min(fgLum, bgLum);
  const contrastRatio = (lighter + 0.05) / (darker + 0.05);

  // Inverted: Chấm sáng hơn nền
  const isInverted = fgLum > bgLum && !isTransparentBg;
  const isLowContrast = contrastRatio < 2.8;

  let warningMessage: string | null = null;
  if (isInverted) {
    warningMessage =
      locale === "en"
        ? "A dark background with light dots may not scan in some banking apps and phone cameras. Dark dots on a light background are recommended."
        : "Mã QR nền tối / chấm sáng có thể không quét được trên một số ứng dụng ngân hàng và camera điện thoại. Bạn nên chọn chấm màu tối trên nền sáng.";
  } else if (isLowContrast) {
    warningMessage =
      locale === "en"
        ? "The contrast between the dot color and background is quite low. The QR code may be hard to scan in low-light conditions."
        : "Độ tương phản giữa màu chấm và màu nền khá thấp. Mã QR có thể khó nhận diện khi quét trong điều kiện ánh sáng yếu.";
  }

  return {
    isInverted,
    isLowContrast,
    contrastRatio,
    warningMessage,
  };
}
