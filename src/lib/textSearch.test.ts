import { describe, expect, it } from "vitest";
import { normalizeVietnamese, toolMatchesQuery } from "./textSearch";

describe("normalizeVietnamese", () => {
  it("bỏ dấu, hạ chữ thường và đổi đ thành d", () => {
    expect(normalizeVietnamese("  Nén Ảnh Đẹp  ")).toBe("nen anh dep");
    expect(normalizeVietnamese("ĐÓNG DẤU")).toBe("dong dau");
  });
});

describe("toolMatchesQuery", () => {
  const tool = {
    name: "Nén ảnh",
    shortDescription: "Giảm dung lượng ảnh JPG, PNG, WebP.",
    slug: "compress-image",
  };

  it("query rỗng khớp mọi tool", () => {
    expect(toolMatchesQuery(tool, "")).toBe(true);
    expect(toolMatchesQuery(tool, "   ")).toBe(true);
  });

  it("khớp không phân biệt dấu ở tên, mô tả và slug", () => {
    expect(toolMatchesQuery(tool, "nen")).toBe(true);
    expect(toolMatchesQuery(tool, "dung luong")).toBe(true);
    expect(toolMatchesQuery(tool, "compress")).toBe(true);
  });

  it("không khớp khi không liên quan", () => {
    expect(toolMatchesQuery(tool, "pdf")).toBe(false);
  });
});
