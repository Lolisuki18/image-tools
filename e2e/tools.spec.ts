import { type Page } from "@playwright/test";
import { expect, test } from "./test";
import { makePdf, makePng } from "./fixtures";

// Các luồng chính của từng nhóm tool: tải file mẫu lên → có kết quả → tải về được.
// Giao diện mặc định là tiếng Việt.

async function upload(
  page: Page,
  files: { name: string; mimeType: string; buffer: Buffer }[]
) {
  await page.locator('input[type="file"]').first().setInputFiles(files);
}

test("nén ảnh: ra kết quả và tải về được", async ({ page }) => {
  await page.goto("/compress-image");
  await upload(page, [{ name: "a.png", mimeType: "image/png", buffer: makePng() }]);

  const download = page.getByRole("button", { name: "Tải về" }).first();
  await expect(download).toBeVisible();
  const [file] = await Promise.all([page.waitForEvent("download"), download.click()]);
  expect(file.suggestedFilename()).toMatch(/\.(png|jpe?g|webp)$/i);
});

test("đổi định dạng ảnh: PNG → JPG", async ({ page }) => {
  await page.goto("/convert-image-format");
  await upload(page, [{ name: "a.png", mimeType: "image/png", buffer: makePng() }]);

  const download = page.getByRole("button", { name: "Tải về" }).first();
  await expect(download).toBeVisible();
  const [file] = await Promise.all([page.waitForEvent("download"), download.click()]);
  expect(file.suggestedFilename()).toMatch(/\.jpg$/i);
});

test("đổi định dạng ảnh: file .heic hỏng báo lỗi rõ ràng", async ({ page }) => {
  await page.goto("/convert-image-format");
  await upload(page, [
    { name: "photo.HEIC", mimeType: "", buffer: Buffer.from("không phải heic thật") },
  ]);
  await expect(page.getByText(/Không đọc được file HEIC/)).toBeVisible();
});

test("nén PDF: ra bản nén và tải về được", async ({ page }) => {
  await page.goto("/compress-pdf");
  await upload(page, [
    { name: "doc.pdf", mimeType: "application/pdf", buffer: await makePdf(2) },
  ]);

  await page.getByRole("button", { name: "Nén PDF", exact: true }).click();
  // PDF chữ thuần thường không nhỏ hơn → hiện dòng "A → B" kèm (giảm x%) hoặc (+x%).
  await expect(page.getByText(/[\d.]+ (B|KB|MB) → [\d.]+ (B|KB|MB)/)).toBeVisible();

  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Tải về" }).click(),
  ]);
  expect(file.suggestedFilename()).toBe("doc-compressed.pdf");
});

test("ghép PDF: tải file ghép về được", async ({ page }) => {
  await page.goto("/merge-pdf");
  await upload(page, [
    { name: "a.pdf", mimeType: "application/pdf", buffer: await makePdf(2) },
    { name: "b.pdf", mimeType: "application/pdf", buffer: await makePdf(1) },
  ]);

  const button = page.getByRole("button", { name: "Tải PDF đã ghép" });
  await expect(button).toBeEnabled();
  const [file] = await Promise.all([page.waitForEvent("download"), button.click()]);
  expect(file.suggestedFilename()).toMatch(/\.pdf$/i);
});

test("tạo QR: hiện mã QR sau khi nhập nội dung", async ({ page }) => {
  await page.goto("/qr-code-generator");
  await page.getByRole("textbox").first().fill("https://example.com");
  await expect(
    page.locator("canvas, svg[role='img'], img[alt*='QR' i]").first()
  ).toBeVisible();
});

// Suy luận ONNX chạy trong Web Worker — chỉ lỗi ở production mới lộ ra, nên cần test.
test("làm nét ảnh (AI): worker xử lý xong, giao diện không bị đơ", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/upscale-image");

  // Đo độ trễ vòng lặp sự kiện của main thread trong lúc xử lý.
  await page.evaluate(() => {
    const w = window as unknown as { __maxGap: number };
    w.__maxGap = 0;
    let last = performance.now();
    setInterval(() => {
      const now = performance.now();
      w.__maxGap = Math.max(w.__maxGap, now - last);
      last = now;
    }, 50);
  });

  await upload(page, [
    { name: "small.png", mimeType: "image/png", buffer: makePng(256, 192) },
  ]);
  await page.getByRole("button", { name: /Làm nét & tăng 4 lần/ }).click();
  await expect(page.getByRole("button", { name: "Tải về" })).toBeVisible({
    timeout: 90_000,
  });

  const maxGap = await page.evaluate(
    () => (window as unknown as { __maxGap: number }).__maxGap
  );
  // Nếu chạy trên main thread, suy luận WASM sẽ chặn hàng giây.
  expect(maxGap).toBeLessThan(1500);
});

test("tạo favicon: ra đủ kích thước và tải được gói .zip", async ({ page }) => {
  await page.goto("/favicon-generator");
  await upload(page, [{ name: "logo.png", mimeType: "image/png", buffer: makePng() }]);

  await expect(page.getByRole("img", { name: "512×512" })).toBeVisible();
  await expect(page.getByRole("img", { name: "16×16" })).toBeVisible();

  // Đổi tuỳ chọn → bản xem trước được vẽ lại, không lỗi.
  await page.getByLabel("Bo góc").fill("50");
  await page.getByRole("button", { name: "Giữ nguyên toàn ảnh" }).click();
  await expect(page.getByRole("img", { name: "180×180" })).toBeVisible();

  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: /Tải gói favicon/ }).click(),
  ]);
  expect(file.suggestedFilename()).toBe("favicons.zip");
});
