import { expect, test } from "./test";

test("/en/<tool>: HTML từ server đã là tiếng Anh, có canonical và hreflang", async ({
  request,
}) => {
  const html = await (await request.get("/en/compress-image")).text();
  expect(html).toContain("Free Online Image Compression");
  expect(html).toMatch(/<title>[^<]*Free Online Tool[^<]*<\/title>/);
  expect(html).toMatch(/rel="canonical" href="[^"]*\/en\/compress-image"/);
  expect(html).toMatch(/hrefLang="vi" href="[^"]*\/compress-image"/i);
});

test("nút đổi ngôn ngữ giữ nguyên trang và được nhớ cho lần sau", async ({ page }) => {
  await page.goto("/merge-pdf");
  await page
    .getByRole("button", { name: /^EN — / })
    .first()
    .click();
  await expect(page).toHaveURL(/\/en\/merge-pdf$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  // Link nội bộ ở bản tiếng Anh phải ở lại /en.
  const hrefs = await page
    .locator('main a[href^="/"]')
    .evaluateAll((links) => links.map((a) => a.getAttribute("href")!));
  expect(hrefs.length).toBeGreaterThan(0);
  expect(hrefs.filter((href) => !/^\/en(\/|#|$)/.test(href))).toEqual([]);

  await page.goto("/split-pdf?x=1");
  await expect(page).toHaveURL(/\/en\/split-pdf\?x=1$/);

  await page
    .getByRole("button", { name: /^VI — / })
    .first()
    .click();
  await expect(page).toHaveURL(/\/split-pdf$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");
});

test("/en/<lạ>: 404 bằng tiếng Anh, không lỗi hydrate", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const response = await page.goto("/en/khong-ton-tai");
  expect(response?.status()).toBe(404);
  await expect(page.locator("h1").first()).toHaveText("Page not found");
  expect(errors).toEqual([]);
});

test("HTML gốc khai báo đúng ngôn ngữ khi chưa chạy script", async ({ request }) => {
  for (const [path, lang] of [
    ["/", "vi"],
    ["/merge-pdf", "vi"],
    ["/en", "en"],
    ["/en/merge-pdf", "en"],
  ])
    expect(await (await request.get(path)).text()).toContain(`<html lang="${lang}"`);
});

test("chân trang dẫn tới giấy phép nguồn mở", async ({ page, request }) => {
  await page.goto("/about");
  await expect(page.getByRole("link", { name: "Giấy phép nguồn mở" })).toHaveAttribute(
    "href",
    "/third-party-licenses.txt"
  );
  const text = await (await request.get("/third-party-licenses.txt")).text();
  for (const name of ["MI-GAN", "Real-ESRGAN", "@imgly/background-removal", "heic-to"])
    expect(text).toContain(name);
});
