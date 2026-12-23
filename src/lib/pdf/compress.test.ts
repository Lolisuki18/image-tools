import { describe, expect, it } from "vitest";
import { COMPRESS_PDF_LEVELS, compressionSavedPercent } from "./compress";

describe("compressionSavedPercent", () => {
  it("tính % dung lượng tiết kiệm được, làm tròn", () => {
    expect(compressionSavedPercent(1000, 250)).toBe(75);
    expect(compressionSavedPercent(3, 2)).toBe(33);
  });

  it("âm khi kết quả lớn hơn bản gốc", () => {
    expect(compressionSavedPercent(100, 150)).toBe(-50);
  });

  it("không chia cho 0 khi file gốc rỗng", () => {
    expect(compressionSavedPercent(0, 10)).toBe(0);
  });
});

describe("COMPRESS_PDF_LEVELS", () => {
  it("mức nén mạnh hơn thì ảnh nhỏ hơn và chất lượng thấp hơn", () => {
    const { light, balanced, strong } = COMPRESS_PDF_LEVELS;
    expect(light.maxDimension).toBeGreaterThan(balanced.maxDimension);
    expect(balanced.maxDimension).toBeGreaterThan(strong.maxDimension);
    expect(light.quality).toBeGreaterThan(balanced.quality);
    expect(balanced.quality).toBeGreaterThan(strong.quality);
  });
});
