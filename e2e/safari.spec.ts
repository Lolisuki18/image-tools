import { readFile } from "node:fs/promises";
import { type Page } from "@playwright/test";
import { expect, test } from "./test";
import { makePng } from "./fixtures";

// Safari không mã hoá được WebP từ canvas và bản cũ bỏ qua ctx.filter, đều không báo lỗi.
// Giả lập hai điểm đó để kiểm tra được ở mọi trình duyệt; CI chạy thêm bằng WebKit thật.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(CanvasRenderingContext2D.prototype, "filter", {
      get: () => "none",
      set: () => {},
    });
    // WebKit thu nhỏ ảnh bằng vài điểm mẫu, không lấy trung bình; mức "low" của Chromium cũng vậy.
    Object.defineProperty(CanvasRenderingContext2D.prototype, "imageSmoothingQuality", {
      get: () => "low",
      set: () => {},
    });
    const toBlob = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (callback, type, quality) {
      toBlob.call(this, callback, type === "image/webp" ? "image/png" : type, quality);
    };
  });
});

async function upload(page: Page, name: string, mimeType: string, buffer: Buffer) {
  await page
    .locator('input[type="file"]')
    .first()
    .setInputFiles([{ name, mimeType, buffer }]);
}

test("che ảnh bằng blur vẫn che thật khi không có ctx.filter", async ({ page }) => {
  await page.goto("/blur-censor-image");
  // Sọc đen trắng 4px: nếu blur không chạy, vùng che vẫn còn nguyên sọc.
  const stripes = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 400;
    canvas.height = 300;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, 400, 300);
    ctx.fillStyle = "#000";
    for (let x = 0; x < 400; x += 8) ctx.fillRect(x, 0, 4, 300);
    return canvas.toDataURL("image/png").split(",")[1];
  });
  await upload(page, "a.png", "image/png", Buffer.from(stripes, "base64"));

  const canvas = page.locator("main canvas").first();
  await expect(canvas).toBeVisible();
  await canvas.scrollIntoViewIfNeeded();
  const box = (await canvas.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.25);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.75, box.y + box.height * 0.75, {
    steps: 5,
  });
  await page.mouse.up();
  await page.getByRole("button", { name: "Áp dụng & Xuất ảnh" }).click();
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Tải về" }).click(),
  ]);

  const bytes = [...(await readFile(await file.path()))];
  const contrast = await page.evaluate(async (data) => {
    const bitmap = await createImageBitmap(new Blob([new Uint8Array(data)]));
    const out = document.createElement("canvas");
    out.width = bitmap.width;
    out.height = bitmap.height;
    const ctx = out.getContext("2d")!;
    ctx.drawImage(bitmap, 0, 0);
    const spread = (x: number, y: number) => {
      const row = ctx.getImageData(x, y, 40, 1).data.filter((_, i) => i % 4 === 0);
      return Math.max(...row) - Math.min(...row);
    };
    return { censored: spread(180, 150), outside: spread(20, 20) };
  }, bytes);
  expect(contrast.outside).toBeGreaterThan(200);
  expect(contrast.censored).toBeLessThan(60);
});

test("chọn WebP khi trình duyệt không tạo được: báo lỗi rõ ràng", async ({ page }) => {
  await page.goto("/convert-image-format");
  await upload(page, "a.png", "image/png", makePng());
  await page
    .getByRole("button", { name: /^WebP / })
    .first()
    .click();
  await expect(page.getByText(/không tạo được ảnh WebP/).first()).toBeVisible();
});
