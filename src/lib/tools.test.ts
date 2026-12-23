import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  CATEGORY_DISPLAY_NAME,
  CATEGORY_DISPLAY_NAME_EN,
  getAvailableTools,
  getPopularTools,
  getRelatedTools,
  POPULAR_TOOL_SLUGS,
  tools,
} from "./tools";

it("mỗi tool có cả trang tiếng Việt và /en", () => {
  for (const { slug, available } of tools) {
    if (!available) continue;
    expect(existsSync(`src/app/${slug}/page.tsx`), slug).toBe(true);
    expect(existsSync(`src/app/en/${slug}/page.tsx`), `en/${slug}`).toBe(true);
  }
});

describe("danh sách tool", () => {
  it("slug là duy nhất và đúng định dạng URL", () => {
    const slugs = tools.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("mỗi tool đang bật đều có trang tương ứng trong src/app", () => {
    for (const tool of getAvailableTools()) {
      const page = join(process.cwd(), "src", "app", tool.slug, "page.tsx");
      expect(existsSync(page), `thiếu ${page}`).toBe(true);
    }
  });

  it("có đủ tên/mô tả cả hai ngôn ngữ và danh mục hợp lệ", () => {
    for (const tool of tools) {
      expect(tool.name.trim(), tool.slug).not.toBe("");
      expect(tool.nameEn.trim(), tool.slug).not.toBe("");
      expect(tool.shortDescription.trim(), tool.slug).not.toBe("");
      expect(tool.shortDescriptionEn.trim(), tool.slug).not.toBe("");
      expect(CATEGORY_DISPLAY_NAME[tool.category], tool.slug).toBeTruthy();
      expect(CATEGORY_DISPLAY_NAME_EN[tool.category], tool.slug).toBeTruthy();
    }
  });

  it("mỗi tool có 3 tool liên quan khác nhau, không gồm chính nó", () => {
    for (const { slug } of getAvailableTools()) {
      const related = getRelatedTools(slug).map((t) => t.slug);
      expect(new Set(related).size, slug).toBe(3);
      expect(related, slug).not.toContain(slug);
    }
  });

  it("tool nổi bật đều tồn tại và đang bật", () => {
    expect(getPopularTools()).toHaveLength(POPULAR_TOOL_SLUGS.length);
    for (const tool of getPopularTools()) expect(tool.available).toBe(true);
  });
});
