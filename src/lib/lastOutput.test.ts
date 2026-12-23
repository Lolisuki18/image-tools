import { describe, expect, it } from "vitest";
import { nextToolSlugs, toHandoffFile } from "./lastOutput";
import { getAvailableTools } from "./tools";

describe("lastOutput", () => {
  it("chỉ chuyển tiếp ảnh và PDF, kiểu lấy theo đuôi file", () => {
    const blob = new Blob(["x"]);
    expect(toHandoffFile(blob, "a.JPG")?.type).toBe("image/jpeg");
    expect(toHandoffFile(blob, "a.b.pdf")?.type).toBe("application/pdf");
    expect(toHandoffFile(blob, "a.zip")).toBeNull();
    expect(toHandoffFile(blob, "noext")).toBeNull();
  });

  it("gợi ý đúng loại, bỏ tool đang mở, mọi slug đều tồn tại", () => {
    const image = toHandoffFile(new Blob(), "a.png")!;
    const pdf = toHandoffFile(new Blob(), "a.pdf")!;
    expect(nextToolSlugs(image, "compress-image")).not.toContain("compress-image");
    expect(nextToolSlugs(pdf, "")).toContain("compress-pdf");
    const slugs = getAvailableTools().map((t) => t.slug);
    for (const s of [...nextToolSlugs(image, ""), ...nextToolSlugs(pdf, "")]) {
      expect(slugs).toContain(s);
    }
  });
});
