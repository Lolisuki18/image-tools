import { type Page } from "@playwright/test";
import { expect, test } from "./test";
import { readFile } from "node:fs/promises";
import { degrees, PDFDocument, rgb } from "pdf-lib";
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

test("nén ảnh: worker lấy thư viện từ chính site, không gọi ra ngoài", async ({
  page,
  baseURL,
}) => {
  const urls: string[] = [];
  page.context().on("request", (request) => urls.push(request.url()));
  await page.goto("/compress-image");
  await upload(page, [{ name: "a.png", mimeType: "image/png", buffer: makePng() }]);
  await expect(page.getByRole("button", { name: "Tải về" }).first()).toBeVisible();
  const external = urls.filter(
    (url) => /^https?:/.test(url) && !url.startsWith(baseURL!)
  );
  expect(external).toEqual([]);
  expect((await page.request.get("/vendor/browser-image-compression.js")).ok()).toBe(
    true
  );
});

test("PDF → ảnh: trang xoay 90 độ xuất ra đúng chiều", async ({ page }) => {
  const doc = await PDFDocument.create();
  doc.addPage([400, 600]).setRotation(degrees(90));
  await page.goto("/pdf-to-images");
  await upload(page, [
    {
      name: "rot.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(await doc.save()),
    },
  ]);
  const button = page.getByRole("button", { name: "Xuất ảnh", exact: true });
  await expect(button).toBeEnabled();
  const [file] = await Promise.all([page.waitForEvent("download"), button.click()]);
  const bytes = [...(await readFile(await file.path()))];
  const size = await page.evaluate(async (data) => {
    const bitmap = await createImageBitmap(new Blob([new Uint8Array(data)]));
    return { width: bitmap.width, height: bitmap.height };
  }, bytes);
  expect(size.width / size.height).toBeCloseTo(1.5, 1);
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

test("nén PDF (giữ chữ): nén lại ảnh JPEG nhúng, chữ vẫn còn", async ({ page }) => {
  await page.goto("/compress-pdf");

  // Tạo JPEG nhiễu chất lượng cao bằng canvas của trình duyệt rồi nhúng vào PDF bằng pdf-lib.
  const jpegBase64 = await page.evaluate(async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1600;
    canvas.height = 1200;
    const ctx = canvas.getContext("2d")!;
    const data = ctx.createImageData(1600, 1200);
    for (let i = 0; i < data.data.length; i += 4) {
      data.data[i] = (i * 7) % 256;
      data.data[i + 1] = (i * 13) % 256;
      data.data[i + 2] = Math.floor(Math.random() * 256);
      data.data[i + 3] = 255;
    }
    ctx.putImageData(data, 0, 0);
    const blob: Blob = await new Promise((resolve) =>
      canvas.toBlob((b) => resolve(b!), "image/jpeg", 1)
    );
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let binary = "";
    for (const b of bytes) binary += String.fromCharCode(b);
    return btoa(binary);
  });

  const doc = await PDFDocument.create();
  const image = await doc.embedJpg(new Uint8Array(Buffer.from(jpegBase64, "base64")));
  const pdfPage = doc.addPage([600, 450]);
  pdfPage.drawImage(image, { x: 0, y: 0, width: 600, height: 450 });
  const pdfBytes = Buffer.from(await doc.save());

  await upload(page, [
    { name: "scan.pdf", mimeType: "application/pdf", buffer: pdfBytes },
  ]);
  // Chế độ mặc định là "Giữ chữ".
  await expect(page.getByRole("button", { name: /Giữ chữ/ })).toHaveAttribute(
    "aria-pressed",
    "true"
  );
  await page.getByRole("button", { name: "Nén PDF", exact: true }).click();

  await expect(page.getByText(/Đã nén lại 1\/1 ảnh JPEG nhúng/)).toBeVisible();
  await expect(page.getByText(/giảm \d+%/)).toBeVisible();

  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Tải về" }).click(),
  ]);
  expect(file.suggestedFilename()).toBe("scan-compressed.pdf");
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
  // Ngưỡng rộng vì CI/máy đang chạy song song nhiều test cũng làm main thread khựng.
  expect(maxGap).toBeLessThan(3000);
});

test("làm nét ảnh (AI): ảnh lớn được chia ô, ghép đúng kích thước 4×", async ({
  page,
}) => {
  test.setTimeout(240_000);
  await page.goto("/upscale-image");
  // 600×450 → lưới 3×2 ô (mỗi ô lõi ≤ 256).
  await upload(page, [
    { name: "tiles.png", mimeType: "image/png", buffer: makePng(600, 450) },
  ]);
  await page.getByRole("button", { name: /Làm nét & tăng 4 lần/ }).click();

  // Thanh nút hiện tiến độ theo ô khi có nhiều hơn một ô.
  await expect(page.getByText(/phần \d+\/6/)).toBeVisible({ timeout: 60_000 });
  await expect(page.getByText(/600×450\s*→\s*2400×1800/)).toBeVisible({
    timeout: 200_000,
  });
});

test("xóa trang trống PDF: phát hiện đúng trang trắng và xuất file đã dọn", async ({
  page,
}) => {
  await page.goto("/remove-blank-pdf-pages");

  // 3 trang: có nội dung / trống / có nội dung.
  const doc = await PDFDocument.create();
  for (const hasContent of [true, false, true]) {
    const p = doc.addPage([300, 400]);
    if (hasContent) {
      p.drawRectangle({
        x: 30,
        y: 60,
        width: 240,
        height: 280,
        color: rgb(0.1, 0.1, 0.1),
      });
    }
  }
  await upload(page, [
    {
      name: "mixed.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(await doc.save()),
    },
  ]);

  await expect(page.getByText(/Sẽ xóa 1 trang, giữ lại 2 trang/)).toBeVisible();
  await expect(page.getByRole("button", { name: /Trang 2, sẽ bị xóa/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Trang 1, giữ lại/ })).toBeVisible();

  // Bỏ chọn thủ công trang 2 → không còn gì để xóa, nút tải bị khóa.
  await page.getByRole("button", { name: /Trang 2, sẽ bị xóa/ }).click();
  await expect(page.getByText(/Không phát hiện trang trống nào/)).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Xóa trang trống & tải về/ })
  ).toBeDisabled();
  await page.getByRole("button", { name: /Trang 2, giữ lại/ }).click();

  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: /Xóa trang trống & tải về/ }).click(),
  ]);
  expect(file.suggestedFilename()).toBe("mixed-cleaned.pdf");
  const saved = await PDFDocument.load(await readFile((await file.path())!));
  expect(saved.getPageCount()).toBe(2);
});

test("trích ảnh từ PDF: lấy lại đúng ảnh JPEG nhúng và tải được .zip", async ({
  page,
}) => {
  await page.goto("/extract-pdf-images");

  const jpegBase64 = await page.evaluate(async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 320;
    canvas.height = 240;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#3366cc";
    ctx.fillRect(0, 0, 320, 240);
    ctx.fillStyle = "#ffcc00";
    ctx.fillRect(40, 40, 120, 80);
    const blob: Blob = await new Promise((resolve) =>
      canvas.toBlob((b) => resolve(b!), "image/jpeg", 0.9)
    );
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let binary = "";
    for (const b of bytes) binary += String.fromCharCode(b);
    return btoa(binary);
  });
  const jpeg = Buffer.from(jpegBase64, "base64");

  const doc = await PDFDocument.create();
  // Copy sang Uint8Array riêng: pdf-lib đọc `.buffer` và Buffer nhỏ của Node nằm trong pool dùng chung.
  const image = await doc.embedJpg(new Uint8Array(jpeg));
  doc.addPage([320, 240]).drawImage(image, { x: 0, y: 0, width: 320, height: 240 });
  await upload(page, [
    {
      name: "photos.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(await doc.save()),
    },
  ]);

  await expect(page.getByText(/Tìm thấy 1 ảnh JPEG/)).toBeVisible();
  await expect(page.getByText(/320×240/)).toBeVisible();

  const [single] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Tải ảnh" }).click(),
  ]);
  expect(single.suggestedFilename()).toBe("image-01.jpg");
  // Nguyên bản: file tải về giống từng byte với JPEG đã nhúng.
  const saved = await readFile((await single.path())!);
  expect(saved.equals(jpeg)).toBe(true);

  const [zip] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: /Tải tất cả/ }).click(),
  ]);
  expect(zip.suggestedFilename()).toBe("photos-images.zip");
});

test("ghép ảnh: xem trước, đổi thứ tự và xuất đúng kích thước", async ({ page }) => {
  await page.goto("/photo-collage");
  await upload(page, [
    { name: "a.png", mimeType: "image/png", buffer: makePng(120, 90) },
    { name: "b.png", mimeType: "image/png", buffer: makePng(90, 120) },
    { name: "c.png", mimeType: "image/png", buffer: makePng(100, 100) },
  ]);

  await expect(page.getByText("3/12 ảnh")).toBeVisible();
  await expect(page.getByRole("img", { name: "Xem trước ảnh ghép" })).toBeVisible();

  // Đổi thứ tự: đưa ảnh 2 lên trước → ảnh 1 trong danh sách giờ là b.png.
  await page.getByRole("button", { name: "Chuyển ảnh 2 lên trước" }).click();
  await expect(page.getByRole("listitem").first()).toContainText("b.png");

  // Xóa một ảnh rồi kiểm tra bộ đếm.
  await page.getByRole("button", { name: "Xóa ảnh 3" }).click();
  await expect(page.getByText("2/12 ảnh")).toBeVisible();
  await upload(page, [
    { name: "d.png", mimeType: "image/png", buffer: makePng(100, 100) },
  ]);
  await expect(page.getByText("3/12 ảnh")).toBeVisible();

  await page.locator("button[aria-pressed]").filter({ hasText: /^PNG$/ }).click();
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Tải ảnh ghép" }).click(),
  ]);
  expect(file.suggestedFilename()).toBe("collage.png");

  // 3 ảnh, 2 cột, ô 1:1, khoảng cách 2% của 2400px → 2400×2400. Đọc kích thước từ IHDR của PNG.
  const png = await readFile((await file.path())!);
  expect(png.readUInt32BE(16)).toBe(2400);
  expect(png.readUInt32BE(20)).toBe(2400);
});

test("OCR: nhận ra chữ in rõ trong ảnh", async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto("/extract-text-ocr");

  // Vẽ chữ to, đậm, đen trên nền trắng bằng canvas của trình duyệt → PNG.
  const pngBase64 = await page.evaluate(async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 260;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, 900, 260);
    ctx.fillStyle = "#000";
    ctx.font = "bold 110px Arial, Helvetica, sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText("HELLO WORLD", 40, 130);
    const blob: Blob = await new Promise((resolve) =>
      canvas.toBlob((b) => resolve(b!), "image/png")
    );
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let binary = "";
    for (const b of bytes) binary += String.fromCharCode(b);
    return btoa(binary);
  });

  await upload(page, [
    { name: "text.png", mimeType: "image/png", buffer: Buffer.from(pngBase64, "base64") },
  ]);
  await page.locator("#ocr-lang").selectOption({ index: 0 });
  await page.getByRole("button", { name: "Quét chữ" }).click();

  const result = page.getByRole("textbox", { name: "Chữ nhận dạng được" });
  await expect(result).toBeVisible({ timeout: 150_000 });
  await expect(result).toHaveValue(/HELLO/i);
  await expect(result).toHaveValue(/WORLD/i);
});

test("tách PDF: chọn một trang rồi xuất đúng số trang", async ({ page }) => {
  await page.goto("/split-pdf");
  await upload(page, [
    { name: "three.pdf", mimeType: "application/pdf", buffer: await makePdf(3) },
  ]);

  await expect(page.getByText("trang được chọn")).toBeVisible();
  await page.getByRole("button", { name: "Bỏ chọn hết" }).click();
  await expect(
    page.getByRole("button", { name: "Gộp các trang đã chọn thành 1 file" })
  ).toBeDisabled();

  // Chọn riêng trang 2 (nút ô trang có huy hiệu số thứ tự "2").
  await page.getByRole("button").filter({ hasText: /^2$/ }).click();
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Gộp các trang đã chọn thành 1 file" }).click(),
  ]);
  expect(file.suggestedFilename()).toBe("three-selected-pages.pdf");
  const saved = await PDFDocument.load(await readFile((await file.path())!));
  expect(saved.getPageCount()).toBe(1);
});

test("trang chủ: thả ảnh ở hero rồi chuyển sang tool đã chọn", async ({ page }) => {
  await page.goto("/");
  await page
    .locator('input[type="file"][accept^="image"]')
    .first()
    .setInputFiles({ name: "hero.png", mimeType: "image/png", buffer: makePng(120, 90) });
  await expect(page.getByText("Bạn muốn làm gì với ảnh này?")).toBeVisible();
  await page.getByRole("button", { name: "Xóa nền ảnh", exact: true }).click();
  await expect(page).toHaveURL(/\/remove-background$/);
  await expect(page.getByText("hero.png").first()).toBeVisible({ timeout: 15_000 });
});

test("yêu thích: ghim tool và hiện ở trang chủ", async ({ page }) => {
  await page.goto("/");
  const pin = page.getByRole("button", { name: /^Yêu thích: Nén ảnh/ }).first();
  await pin.scrollIntoViewIfNeeded();
  await pin.click();
  await expect(page.getByRole("heading", { name: "Công cụ yêu thích" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Công cụ yêu thích" })).toBeVisible();
  await page
    .getByRole("button", { name: /^Bỏ yêu thích: Nén ảnh/ })
    .first()
    .click();
  await expect(page.getByRole("heading", { name: "Công cụ yêu thích" })).toHaveCount(0);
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

test("làm tiếp với kết quả: nén xong chuyển thẳng sang đổi định dạng", async ({
  page,
}) => {
  await page.goto("/compress-image");
  await upload(page, [
    { name: "chain.png", mimeType: "image/png", buffer: makePng(600, 400) },
  ]);
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: /^Tải/ }).first().click(),
  ]);
  const bar = page.getByRole("region", { name: "Làm tiếp với kết quả" });
  await expect(bar).toBeVisible();
  await expect(bar.getByRole("button", { name: "Nén ảnh" })).toHaveCount(0);
  await bar.getByRole("button", { name: "Đổi định dạng ảnh" }).click();
  await expect(page).toHaveURL(/\/convert-image-format$/);
  await expect(bar).toHaveCount(0);
  await expect(page.getByRole("img", { name: file.suggestedFilename() })).toBeVisible();
});

test("HEIC hỏng ở tool không tự đọc HEIC: báo tên file, ảnh còn lại vẫn xử lý", async ({
  page,
}) => {
  await page.goto("/compress-image");
  await upload(page, [
    { name: "broken.HEIC", mimeType: "", buffer: Buffer.from("không phải heic thật") },
    { name: "good.png", mimeType: "image/png", buffer: makePng(200, 100) },
  ]);
  await expect(page.getByText(/Không đọc được ảnh HEIC.*broken\.HEIC/)).toBeVisible();
  await expect(page.getByText("good.png").first()).toBeVisible();
});

test("liên hệ: dùng Telegram, không còn email", async ({ page }) => {
  for (const path of ["/contact", "/about", "/privacy-policy", "/terms-of-use"]) {
    await page.goto(path);
    await expect(
      page.getByRole("link", { name: /Telegram @LOLISUKI18/ })
    ).toHaveAttribute("href", "https://t.me/LOLISUKI18");
    await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
  }
});
