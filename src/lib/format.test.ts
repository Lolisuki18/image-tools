import { describe, expect, it } from "vitest";
import { formatBytes } from "./format";

describe("formatBytes", () => {
  it("giá trị không dương trả về '0 KB'", () => {
    expect(formatBytes(0)).toBe("0 KB");
    expect(formatBytes(-5)).toBe("0 KB");
  });

  it("byte không có phần thập phân", () => {
    expect(formatBytes(512)).toBe("512 B");
  });

  it("đổi đơn vị theo bội 1024 với 1 chữ số thập phân", () => {
    expect(formatBytes(1024)).toBe("1.0 KB");
    expect(formatBytes(1536)).toBe("1.5 KB");
    expect(formatBytes(5 * 1024 * 1024)).toBe("5.0 MB");
  });

  it("không vượt quá GB", () => {
    expect(formatBytes(5 * 1024 ** 4)).toBe("5120.0 GB");
  });
});
