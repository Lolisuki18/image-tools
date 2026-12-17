import { describe, expect, it } from "vitest";
import { planTiles } from "./upscaleTiles";

const opts = { tileSize: 256, overlap: 16 };

describe("planTiles", () => {
  it("ảnh nhỏ hơn một ô → đúng một ô phủ cả ảnh", () => {
    const tiles = planTiles(200, 100, opts);
    expect(tiles).toHaveLength(1);
    expect(tiles[0].core).toEqual({ x: 0, y: 0, w: 200, h: 100 });
    expect(tiles[0].input).toEqual(tiles[0].core);
  });

  it("các ô lõi phủ kín ảnh, không chồng lấn, không bỏ sót điểm nào", () => {
    for (const [w, h] of [
      [1024, 768],
      [513, 257],
      [1000, 1],
      [257, 1023],
    ]) {
      const tiles = planTiles(w, h, opts);
      const covered = new Uint8Array(w * h);
      for (const { core } of tiles) {
        for (let y = core.y; y < core.y + core.h; y++) {
          for (let x = core.x; x < core.x + core.w; x++) covered[y * w + x]++;
        }
      }
      expect(
        covered.every((c) => c === 1),
        `${w}x${h}`
      ).toBe(true);
    }
  });

  it("vùng đưa vào model chứa lõi, nới đúng overlap và không vượt biên ảnh", () => {
    const w = 700;
    const h = 500;
    for (const { core, input } of planTiles(w, h, opts)) {
      expect(input.x).toBeLessThanOrEqual(core.x);
      expect(input.y).toBeLessThanOrEqual(core.y);
      expect(input.x + input.w).toBeGreaterThanOrEqual(core.x + core.w);
      expect(input.y + input.h).toBeGreaterThanOrEqual(core.y + core.h);
      expect(core.x - input.x).toBeLessThanOrEqual(opts.overlap);
      expect(input.x).toBeGreaterThanOrEqual(0);
      expect(input.x + input.w).toBeLessThanOrEqual(w);
      expect(input.y + input.h).toBeLessThanOrEqual(h);
    }
  });

  it("kích thước ô lõi không vượt tileSize và không sinh ô lõi tí hon ở mép", () => {
    const tiles = planTiles(513, 513, opts); // 3x3 ô, mỗi ô 171
    expect(tiles).toHaveLength(9);
    for (const { core } of tiles) {
      expect(core.w).toBeLessThanOrEqual(256);
      expect(core.w).toBeGreaterThan(100);
    }
  });

  it("từ chối tham số không hợp lệ", () => {
    expect(() => planTiles(0, 10, opts)).toThrow();
    expect(() => planTiles(10.5, 10, opts)).toThrow();
    expect(() => planTiles(10, 10, { tileSize: 0, overlap: 0 })).toThrow();
    expect(() => planTiles(10, 10, { tileSize: 8, overlap: -1 })).toThrow();
  });
});
