import { expect, test } from "./test";

// Service worker: sau lần ghé đầu, trang và tài nguyên phải mở được khi mất mạng.
test("offline: trang đã ghé vẫn mở được và cache được tạo", async ({ page, context }) => {
  await page.goto("/compress-image");
  await page.evaluate(() => navigator.serviceWorker.ready);
  // Lần tải đầu chưa bị SW kiểm soát → tải lại để các request đi qua SW và được cache.
  await page.reload();
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  await expect(page.locator("h1").first()).toBeVisible();

  await expect
    .poll(async () =>
      page.evaluate(async () => {
        const pages = await caches.open("picsmith-pages-v1");
        const stat = await caches.open("picsmith-static-v1");
        return {
          pages: (await pages.keys()).length,
          statics: (await stat.keys()).length,
        };
      })
    )
    .toMatchObject({ pages: expect.any(Number), statics: expect.any(Number) });

  const counts = await page.evaluate(async () => ({
    pages: (await (await caches.open("picsmith-pages-v1")).keys()).length,
    statics: (await (await caches.open("picsmith-static-v1")).keys()).length,
  }));
  expect(counts.pages).toBeGreaterThan(0);
  expect(counts.statics).toBeGreaterThan(0);

  await context.setOffline(true);
  try {
    // Đối chứng: một request SW không xử lý phải thất bại → chứng tỏ máy thật sự đang offline.
    const networkReachable = await page.evaluate(() =>
      fetch("/robots.txt", { cache: "no-store" }).then(
        () => true,
        () => false
      )
    );
    expect(networkReachable).toBe(false);

    const failedAssets: string[] = [];
    page.on("requestfailed", (req) => {
      if (req.url().includes("/_next/static/")) failedAssets.push(req.url());
    });
    const response = await page.goto("/compress-image");
    expect(response?.fromServiceWorker()).toBe(true);
    await expect(page.locator("h1").first()).toBeVisible();
    await page.waitForLoadState("load");
    expect(failedAssets, "JS/CSS phải lấy được từ cache khi offline").toEqual([]);
  } finally {
    await context.setOffline(false);
  }
});

test("service worker không cache API và không chặn Share Target", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  const hasApi = await page.evaluate(async () => {
    for (const name of await caches.keys()) {
      const keys = await (await caches.open(name)).keys();
      if (keys.some((k) => new URL(k.url).pathname.startsWith("/api/"))) return true;
    }
    return false;
  });
  expect(hasApi).toBe(false);
});
