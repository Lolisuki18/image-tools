import { loadDrawable, closeDrawable } from "@/lib/imageLoader";

export type ImageAnalysisResult = {
  isHeavy: boolean;
  hasSolidBackground: boolean;
};

const HEAVY_FILE_BYTES = 2 * 1024 * 1024;
const SAMPLE_SIZE = 32;
const COLOR_DISTANCE_TOLERANCE = 24;

function colorDistance(a: Uint8ClampedArray, aOffset: number, b: Uint8ClampedArray, bOffset: number) {
  const dr = a[aOffset] - b[bOffset];
  const dg = a[aOffset + 1] - b[bOffset + 1];
  const db = a[aOffset + 2] - b[bOffset + 2];
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

async function detectSolidBackground(file: File): Promise<boolean> {
  try {
    const drawable = await loadDrawable(file);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = SAMPLE_SIZE;
      canvas.height = SAMPLE_SIZE;
      const ctx = canvas.getContext("2d");
      if (!ctx) return false;
      ctx.drawImage(drawable, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
      const { data } = ctx.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE);

      // Lấy mẫu dọc theo 4 cạnh (viền ngoài) — nơi nền thường xuất hiện, tránh
      // lấy mẫu ở giữa ảnh (chủ thể chính).
      const edgeIndices: number[] = [];
      for (let i = 0; i < SAMPLE_SIZE; i += 4) {
        edgeIndices.push(i * SAMPLE_SIZE + 0); // trái
        edgeIndices.push(i * SAMPLE_SIZE + (SAMPLE_SIZE - 1)); // phải
        edgeIndices.push(0 * SAMPLE_SIZE + i); // trên
        edgeIndices.push((SAMPLE_SIZE - 1) * SAMPLE_SIZE + i); // dưới
      }

      const firstOffset = edgeIndices[0] * 4;
      return edgeIndices.every((pixelIndex) => {
        const offset = pixelIndex * 4;
        return colorDistance(data, offset, data, firstOffset) <= COLOR_DISTANCE_TOLERANCE;
      });
    } finally {
      closeDrawable(drawable);
    }
  } catch {
    return false;
  }
}

export async function analyzeUpload(file: File): Promise<ImageAnalysisResult> {
  const isHeavy = file.size > HEAVY_FILE_BYTES;
  const hasSolidBackground = file.type.startsWith("image/") ? await detectSolidBackground(file) : false;
  return { isHeavy, hasSolidBackground };
}
