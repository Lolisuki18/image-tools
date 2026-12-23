const MIN_QUALITY = 40;
const MAX_QUALITY = 95;
const MAX_SHRINKS = 10;

/**
 * Tìm ảnh lớn nhất có thể mà vẫn không vượt `targetBytes`: dò chất lượng trước, chỉ thu nhỏ
 * kích thước khi chất lượng thấp nhất vẫn quá nặng. `lossy = false` (PNG) thì chỉ thu nhỏ.
 */
export async function fitToSize(
  encode: (quality: number, scale: number) => Promise<Blob>,
  targetBytes: number,
  lossy: boolean
): Promise<Blob | null> {
  let scale = 1;
  for (let i = 0; i <= MAX_SHRINKS; i++) {
    const smallest = await encode(MIN_QUALITY, scale);
    if (smallest.size <= targetBytes) {
      if (!lossy) return smallest;
      let best = smallest;
      let low = MIN_QUALITY + 1;
      let high = MAX_QUALITY;
      while (low <= high) {
        const quality = Math.floor((low + high) / 2);
        const blob = await encode(quality, scale);
        if (blob.size <= targetBytes) {
          best = blob;
          low = quality + 1;
        } else {
          high = quality - 1;
        }
      }
      return best;
    }
    // Dung lượng tỉ lệ gần đúng với diện tích; nhân 0.95 để hội tụ nhanh hơn.
    scale *= Math.min(0.9, Math.sqrt(targetBytes / smallest.size) * 0.95);
  }
  return null;
}
