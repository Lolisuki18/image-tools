import { describe, expect, it } from "vitest";
import { BLANK_INK_LIMIT, inkRatio, isBlankPage } from "./blankPages";

function pixels(count: number, fill: [number, number, number, number]) {
  const data = new Uint8ClampedArray(count * 4);
  for (let i = 0; i < count; i++) data.set(fill, i * 4);
  return data;
}

describe("inkRatio", () => {
  it("trang trắng = 0, trang đen = 1", () => {
    expect(inkRatio(pixels(100, [255, 255, 255, 255]))).toBe(0);
    expect(inkRatio(pixels(100, [0, 0, 0, 255]))).toBe(1);
  });

  it("đếm đúng tỉ lệ điểm tối", () => {
    const data = pixels(100, [255, 255, 255, 255]);
    for (let i = 0; i < 5; i++) data.set([0, 0, 0, 255], i * 4);
    expect(inkRatio(data)).toBeCloseTo(0.05);
  });

  it("xám nhạt (nhiễu scan) không tính là mực, xám đậm thì có", () => {
    expect(inkRatio(pixels(10, [220, 220, 220, 255]))).toBe(0);
    expect(inkRatio(pixels(10, [100, 100, 100, 255]))).toBe(1);
  });

  it("điểm trong suốt coi như nền trắng", () => {
    expect(inkRatio(pixels(10, [0, 0, 0, 0]))).toBe(0);
  });

  it("dữ liệu rỗng không chia cho 0", () => {
    expect(inkRatio(new Uint8ClampedArray(0))).toBe(0);
  });
});

describe("isBlankPage", () => {
  it("độ nhạy càng rộng thì càng dễ coi là trống", () => {
    const ratio = 0.005; // vài vết bẩn
    expect(isBlankPage(ratio, "strict")).toBe(false);
    expect(isBlankPage(ratio, "balanced")).toBe(false);
    expect(isBlankPage(ratio, "loose")).toBe(true);
  });

  it("trang trắng hoàn toàn luôn là trống ở mọi độ nhạy", () => {
    for (const level of Object.keys(
      BLANK_INK_LIMIT
    ) as (keyof typeof BLANK_INK_LIMIT)[]) {
      expect(isBlankPage(0, level)).toBe(true);
    }
  });

  it("ngưỡng tăng dần theo độ nhạy", () => {
    expect(BLANK_INK_LIMIT.strict).toBeLessThan(BLANK_INK_LIMIT.balanced);
    expect(BLANK_INK_LIMIT.balanced).toBeLessThan(BLANK_INK_LIMIT.loose);
  });
});
