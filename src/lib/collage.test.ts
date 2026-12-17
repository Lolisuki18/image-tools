import { describe, expect, it } from "vitest";
import { computeCollageLayout } from "./collage";

const base = { columns: 2, gapPercent: 2, cellAspect: 1 };

describe("computeCollageLayout", () => {
  it("lưới 2×2: 4 ô bằng nhau, không chồng lấn, nằm trong khung", () => {
    const { width, height, cells } = computeCollageLayout(4, base, 1000);
    expect(width).toBe(1000);
    expect(cells).toHaveLength(4);
    for (const c of cells) {
      expect(c.w).toBeCloseTo(cells[0].w);
      expect(c.x).toBeGreaterThanOrEqual(0);
      expect(c.y).toBeGreaterThanOrEqual(0);
      expect(c.x + c.w).toBeLessThanOrEqual(width + 0.001);
      expect(c.y + c.h).toBeLessThanOrEqual(height + 0.001);
    }
    // Không ô nào chồng lên ô khác.
    for (let i = 0; i < cells.length; i++) {
      for (let j = i + 1; j < cells.length; j++) {
        const a = cells[i];
        const b = cells[j];
        const overlap =
          a.x < b.x + b.w - 0.001 &&
          b.x < a.x + a.w - 0.001 &&
          a.y < b.y + b.h - 0.001 &&
          b.y < a.y + a.h - 0.001;
        expect(overlap, `${i} vs ${j}`).toBe(false);
      }
    }
  });

  it("chiều cao khớp: khoảng cách + hàng ô", () => {
    const { height, cells } = computeCollageLayout(4, base, 1000);
    const gap = 20; // 2% của 1000
    expect(height).toBe(Math.round(gap * 3 + cells[0].h * 2));
  });

  it("số cột bị chặn bởi số ảnh", () => {
    const { cells } = computeCollageLayout(2, { ...base, columns: 4 }, 1000);
    expect(cells).toHaveLength(2);
    // Chỉ 2 cột nên mỗi ô rộng gần nửa khung, không phải 1/4.
    expect(cells[0].w).toBeGreaterThan(400);
  });

  it("hàng cuối thiếu ảnh được căn giữa", () => {
    const { width, cells } = computeCollageLayout(3, { ...base, columns: 2 }, 1000);
    const last = cells[2];
    expect(last.x + last.w / 2).toBeCloseTo(width / 2);
  });

  it("tỉ lệ ô được áp dụng cho chiều cao", () => {
    const { cells } = computeCollageLayout(2, { ...base, cellAspect: 4 / 3 }, 1000);
    expect(cells[0].w / cells[0].h).toBeCloseTo(4 / 3);
  });

  it("từ chối tham số không hợp lệ", () => {
    expect(() => computeCollageLayout(0, base, 1000)).toThrow();
    expect(() => computeCollageLayout(2, base, 0)).toThrow();
    expect(() => computeCollageLayout(2, { ...base, cellAspect: 0 }, 1000)).toThrow();
    expect(() => computeCollageLayout(2, { ...base, gapPercent: 60 }, 1000)).toThrow();
  });
});
