import { describe, expect, it } from "vitest";
import { fitToSize } from "./fitToSize";

// Giả lập bộ mã hoá: dung lượng tăng theo chất lượng và diện tích.
const encoder = (fullSize: number) => {
  const calls: { quality: number; scale: number }[] = [];
  return {
    calls,
    encode: async (quality: number, scale: number) => {
      calls.push({ quality, scale });
      return new Blob([
        new Uint8Array(Math.round(fullSize * (quality / 100) * scale * scale)),
      ]);
    },
  };
};

describe("fitToSize", () => {
  it("chọn chất lượng cao nhất còn vừa, không thu nhỏ ảnh", async () => {
    const { encode, calls } = encoder(100_000);
    const blob = await fitToSize(encode, 70_500, true);
    expect(blob?.size).toBe(70_000);
    expect(calls.every((c) => c.scale === 1)).toBe(true);
  });

  it("ảnh quá nặng thì thu nhỏ cho tới khi vừa", async () => {
    const { encode } = encoder(10_000_000);
    const blob = await fitToSize(encode, 50_000, true);
    expect(blob!.size).toBeLessThanOrEqual(50_000);
    expect(blob!.size).toBeGreaterThan(40_000);
  });

  it("PNG chỉ thu nhỏ; không thể vừa thì trả null", async () => {
    const { encode, calls } = encoder(1_000_000);
    expect((await fitToSize(encode, 100_000, false))!.size).toBeLessThanOrEqual(100_000);
    expect(calls.every((c) => c.quality === 40)).toBe(true);
    expect(await fitToSize(async () => new Blob(["quá lớn"]), 1, true)).toBeNull();
  });
});
