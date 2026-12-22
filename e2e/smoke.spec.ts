import { expect, test } from "./test";

// Mọi trang trong sitemap (cả /en) phải mở được, có <h1>, không lỗi JS/console.
// Chia phần để chạy song song: phần nhận trang theo số dư nên không trang nào bị bỏ sót.
const PARTS = 4;
for (let part = 0; part < PARTS; part++)
  test(`mọi trang trong sitemap tải được không lỗi (${part + 1}/${PARTS})`, async ({
    page,
    request,
    baseURL,
  }) => {
    test.setTimeout(300_000);
    const sitemap = await (await request.get("/sitemap.xml")).text();
    const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => {
      // Sitemap dùng NEXT_PUBLIC_SITE_URL; thay về baseURL của server test.
      return new URL(m[1]).pathname;
    });
    expect(paths.length).toBeGreaterThan(70);

    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
    page.on("console", (message) => {
      if (message.type() !== "error") return;
      // Lỗi mạng chung chung (vd ERR_QUIC_PROTOCOL_ERROR của CDN bên ngoài) không mang URL
      // và hay chập chờn; lỗi tài nguyên của chính app được bắt riêng ở "response" bên dưới.
      if (/^Failed to load resource: net::ERR_/.test(message.text())) return;
      problems.push(`console: ${message.text()}`);
    });
    page.on("response", (response) => {
      const url = new URL(response.url());
      if (
        url.origin === new URL(baseURL ?? "http://localhost").origin &&
        response.status() >= 400
      ) {
        problems.push(`${response.status()} ${url.pathname}`);
      }
    });

    for (const path of paths.filter((_, i) => i % PARTS === part)) {
      const response = await page.goto(path);
      expect(response?.status(), `${path} status`).toBe(200);
      await expect(page.locator("h1").first(), `${path} h1`).toBeVisible();
      const lang = /^\/en(\/|$)/.test(path) ? "en" : "vi";
      await expect(page.locator("html"), `${path} lang`).toHaveAttribute("lang", lang);
    }

    expect(problems, `${baseURL}: lỗi trong lúc duyệt`).toEqual([]);
  });

test("trang không tồn tại trả về 404", async ({ page }) => {
  const response = await page.goto("/khong-ton-tai");
  expect(response?.status()).toBe(404);
});

test("robots, sitemap, manifest và route share-target hoạt động", async ({ request }) => {
  expect((await request.get("/robots.txt")).ok()).toBe(true);
  expect((await request.get("/manifest.webmanifest")).ok()).toBe(true);

  const share = await request.post("/api/share-target", { maxRedirects: 0 });
  expect(share.status()).toBe(303);
  expect(share.headers()["location"]).toBe("/");
});

test("header cache và bảo mật được áp dụng", async ({ request }) => {
  const model = await request.head("/models/upscale.onnx");
  expect(model.headers()["cache-control"]).toContain("max-age=604800");
  expect(model.headers()["x-content-type-options"]).toBe("nosniff");
});
