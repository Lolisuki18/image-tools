import type { PDFDocumentProxy } from "pdfjs-dist";

// Phát hiện trang trống: vẽ trang thu nhỏ rồi đếm tỉ lệ điểm ảnh "có mực" (tối hơn nền trắng).
// Trang scan trắng vẫn có nhiễu li ti nên cần ngưỡng theo độ nhạy, không phải "đúng 0 điểm".

export type BlankSensitivity = "strict" | "balanced" | "loose";

/** Tỉ lệ điểm ảnh có mực tối đa mà trang vẫn được coi là trống. */
export const BLANK_INK_LIMIT: Record<BlankSensitivity, number> = {
  strict: 0.0003, // chỉ trang gần như trắng hoàn toàn
  balanced: 0.003, // chịu được vài vết bẩn/nhiễu
  loose: 0.012, // trang scan nhiễu nặng, có thể xoá nhầm trang chỉ có vài dòng chữ ngắn
};

/** Điểm ảnh tối hơn mức này (độ sáng 0–255) được tính là có mực. */
const INK_LUMINANCE_THRESHOLD = 170;

/** Tỉ lệ điểm ảnh có mực trong dữ liệu RGBA. Điểm trong suốt được coi là nền trắng. */
export function inkRatio(rgba: Uint8ClampedArray | Uint8Array): number {
  const pixels = Math.floor(rgba.length / 4);
  if (pixels === 0) return 0;
  let ink = 0;
  for (let i = 0; i < pixels; i++) {
    const o = i * 4;
    const alpha = rgba[o + 3] / 255;
    // Trộn với nền trắng theo alpha trước khi tính độ sáng.
    const r = rgba[o] * alpha + 255 * (1 - alpha);
    const g = rgba[o + 1] * alpha + 255 * (1 - alpha);
    const b = rgba[o + 2] * alpha + 255 * (1 - alpha);
    const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
    if (luminance < INK_LUMINANCE_THRESHOLD) ink++;
  }
  return ink / pixels;
}

export function isBlankPage(ratio: number, sensitivity: BlankSensitivity): boolean {
  return ratio <= BLANK_INK_LIMIT[sensitivity];
}

export type AnalyzedPage = {
  /** Chỉ số trang bắt đầu từ 0. */
  index: number;
  ink: number;
  thumbnail: Blob;
};

const ANALYZE_MAX_DIMENSION = 320;

/** Vẽ một trang (nền trắng), đo mực và trả về ảnh thu nhỏ để hiển thị. Chỉ chạy trên trình duyệt. */
export async function analyzePdfPage(
  doc: PDFDocumentProxy,
  pageNumber: number
): Promise<AnalyzedPage> {
  const page = await doc.getPage(pageNumber);
  try {
    const base = page.getViewport({ scale: 1 });
    const scale = ANALYZE_MAX_DIMENSION / Math.max(base.width, base.height);
    const viewport = page.getViewport({ scale });
    const width = Math.max(1, Math.round(viewport.width));
    const height = Math.max(1, Math.round(viewport.height));

    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context unavailable");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, width, height);

    await page.render({
      canvas: canvas as unknown as HTMLCanvasElement,
      canvasContext: ctx as unknown as CanvasRenderingContext2D,
      viewport,
      intent: "print",
    }).promise;

    const ink = inkRatio(ctx.getImageData(0, 0, width, height).data);
    const thumbnail = await canvas.convertToBlob({ type: "image/jpeg", quality: 0.6 });
    return { index: pageNumber - 1, ink, thumbnail };
  } finally {
    page.cleanup();
  }
}
