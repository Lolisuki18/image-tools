import { describe, expect, it } from "vitest";
import { localeFromPath, localizedPath, stripLocale } from "./localePath";

describe("localePath", () => {
  it("nhận ngôn ngữ từ đường dẫn, không nhầm slug bắt đầu bằng 'en'", () => {
    expect(localeFromPath("/en")).toBe("en");
    expect(localeFromPath("/en/merge-pdf")).toBe("en");
    expect(localeFromPath("/english")).toBe("vi");
    expect(localeFromPath("/")).toBe("vi");
    expect(localeFromPath(null)).toBe("vi");
  });

  it("thêm tiền tố rồi bỏ đi trả về đúng đường dẫn gốc", () => {
    for (const path of ["/", "/merge-pdf"]) {
      expect(stripLocale(localizedPath(path, "en"))).toBe(path);
      expect(localizedPath(path, "vi")).toBe(path);
    }
    expect(localizedPath("/", "en")).toBe("/en");
    expect(localizedPath("/#tools-explorer", "en")).toBe("/en#tools-explorer");
  });
});
