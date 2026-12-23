import { expect, it } from "vitest";
import { guides } from "./guides";
import { getTool } from "./tools";

it("mỗi bài hướng dẫn có slug riêng, tool tồn tại và đủ hai ngôn ngữ", () => {
  expect(new Set(guides.map((guide) => guide.slug)).size).toBe(guides.length);
  for (const guide of guides) {
    expect(guide.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    for (const slug of guide.toolSlugs) expect(getTool(slug).available).toBe(true);
    expect(guide.vi.steps).toHaveLength(guide.en.steps.length);
    expect(guide.vi.faqs).toHaveLength(guide.en.faqs.length);
  }
});
