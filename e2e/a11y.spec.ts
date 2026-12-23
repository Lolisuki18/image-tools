import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./test";

// Quét trợ năng (WCAG 2 A/AA) trên vài trang đại diện. Chỉ chặn lỗi mức
// critical/serious để test không quá nhạy; xem đầy đủ bằng cách bỏ lọc `impact`.
const PAGES = [
  "/",
  "/compress-image",
  "/merge-pdf",
  "/qr-code-generator",
  "/about",
  "/favicon-generator",
  "/photo-collage",
  "/remove-blank-pdf-pages",
  "/extract-pdf-images",
  "/compress-pdf",
  "/edit-pdf",
  "/protect-pdf",
  "/redact-pdf",
  "/id-photo-maker",
  "/scan-document",
  "/guides",
  "/guides/compress-image-under-200kb",
];

for (const path of PAGES) {
  test(`trợ năng: ${path} không có lỗi nghiêm trọng`, async ({ page }) => {
    // Tắt animation: tương phản đo giữa chừng khi phần tử đang mờ dần sẽ cho kết quả sai/dao động.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await expect(page.locator("h1").first()).toBeVisible();

    const results = await new AxeBuilder({ page })

      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    const blocking = results.violations.filter(
      (v) => v.impact === "critical" || v.impact === "serious"
    );
    expect(
      blocking.map(
        (v) =>
          `${v.id} (${v.impact}): ${v.nodes.length} phần tử, vd ${v.nodes[0]?.target.join(" ")} — ${v.help}`
      )
    ).toEqual([]);
  });
}

test("trợ năng: vùng chọn file đủ tương phản ở giao diện tối", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("theme", "dark"));
  await page.goto("/compress-image");
  await expect(page.locator("html")).toHaveClass(/dark/);
  const { violations } = await new AxeBuilder({ page })
    .withRules(["color-contrast"])
    .analyze();
  expect(violations.flatMap((v) => v.nodes.map((n) => n.target))).toEqual([]);
});
