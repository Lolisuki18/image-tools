import { readFile } from "node:fs/promises";
import JSZip from "jszip";
import { PDFDocument } from "pdf-lib";
import type { Download, Page } from "@playwright/test";
import { makePdf, makePng } from "./fixtures";
import { expect, test } from "./test";

const png = (name = "anh.png", width = 1400, height = 1000) => ({
  name,
  mimeType: "image/png",
  buffer: makePng(width, height),
});
const pdf = async (name = "don.pdf", pages = 1) => ({
  name,
  mimeType: "application/pdf",
  buffer: await makePdf(pages),
});

const upload = (page: Page, files: Awaited<ReturnType<typeof pdf>>[]) =>
  page.locator('input[type="file"]').first().setInputFiles(files);

async function bytesOf(download: Download) {
  return readFile(await download.path());
}

test("nén ảnh theo dung lượng: file tải về không vượt mức đã chọn", async ({ page }) => {
  await page.goto("/compress-image");
  await upload(page, [png()]);
  await page.getByRole("button", { name: "Theo dung lượng" }).click();
  await page.getByRole("button", { name: "100 KB", exact: true }).click();
  await expect(async () => {
    const pending = page.waitForEvent("download", { timeout: 3000 });
    await page.getByRole("button", { name: "Tải về", exact: true }).first().click();
    const download = await pending;
    expect(download.suggestedFilename()).toMatch(/\.jpg$/);
    const { length } = await bytesOf(download);
    expect(length).toBeLessThanOrEqual(100 * 1024);
    expect(length).toBeGreaterThan(40 * 1024);
  }).toPass();
});

test("ký PDF: kéo chữ ký trên bản xem trước, vị trí không bị lưới giữ lại", async ({
  page,
}) => {
  await page.goto("/sign-pdf");
  await upload(page, [await pdf()]);
  await page.getByRole("button", { name: /Tải ảnh/ }).click();
  await page
    .locator('input[type="file"][accept*="image"]')
    .setInputFiles(png("ky.png", 200, 80));
  const signature = page.getByRole("group", { name: /^Chữ ký:/ });
  await expect(signature).toBeVisible();
  const before = (await signature.boundingBox())!;

  await signature.scrollIntoViewIfNeeded();
  const start = (await signature.boundingBox())!;
  await page.mouse.move(start.x + 10, start.y + 10);
  await page.mouse.down();
  await page.mouse.move(start.x - 90, start.y - 50, { steps: 5 });
  await page.mouse.up();
  const after = (await signature.boundingBox())!;
  expect(after.x).toBeLessThan(start.x - 60);
  expect(after.y).toBeLessThan(start.y - 30);
  expect(after.width).toBeCloseTo(before.width, 0);

  const handle = (await page.locator("[data-resize-handle]").boundingBox())!;
  await page.mouse.move(handle.x + 8, handle.y + 8);
  await page.mouse.down();
  await page.mouse.move(handle.x + 58, handle.y + 8, { steps: 5 });
  await page.mouse.up();
  const resized = (await signature.boundingBox())!;
  expect(resized.width).toBeGreaterThan(after.width + 30);
  expect(resized.x).toBeCloseTo(after.x, 0);
});

test("quy trình: mẫu sẵn chạy nhiều ảnh ra .zip và được nhớ sau khi tải lại", async ({
  page,
}) => {
  await page.goto("/image-pipeline-builder");
  await upload(page, [png("a.png"), png("a.png")]);
  await page.getByRole("button", { name: "Gửi ảnh nhẹ và riêng tư" }).click();
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: /Chạy quy trình/ }).click();
  const zip = await JSZip.loadAsync(await bytesOf(await pending));
  expect(Object.keys(zip.files)).toEqual(["a-processed.png", "a-processed-1.png"]);

  await page.reload();
  await upload(page, [png("b.png")]);
  await expect(page.getByRole("button", { name: "Xóa hết bước" })).toBeVisible();
});

test("đổi ngôn ngữ giữ file đang mở", async ({ page }) => {
  await page.goto("/compress-image");
  await upload(page, [png("giu-lai.png", 200, 150)]);
  await expect(page.getByText("giu-lai.png").first()).toBeVisible();
  await page
    .getByRole("button", { name: /^EN — / })
    .first()
    .click();
  await expect(page).toHaveURL(/\/en\/compress-image/);
  await expect(page.getByText("giu-lai.png").first()).toBeVisible();
});

test("điền PDF: điền ô form và gõ chữ tiếng Việt lên trang", async ({ page }) => {
  const doc = await PDFDocument.create();
  const sheet = doc.addPage([595, 842]);
  doc.getForm().createTextField("ho-ten").addToPage(sheet, {
    x: 72,
    y: 700,
    width: 250,
    height: 22,
  });
  await page.goto("/edit-pdf");
  await upload(page, [
    {
      name: "don.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(await doc.save()),
    },
  ]);
  await page.getByRole("textbox", { name: "ho-ten" }).fill("Trần Thị Bưởi");
  await page.locator("[data-pdf-page] img").click({ position: { x: 200, y: 300 } });
  await page.getByRole("textbox", { name: "Nội dung ô chữ" }).fill("Hà Nội, ngày 1");

  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "Tải PDF đã điền" }).click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe("don-filled.pdf");
  const result = await PDFDocument.load(await bytesOf(download));
  expect(result.getForm().getTextField("ho-ten").getText()).toBe("Trần Thị Bưởi");
});

test("mật khẩu PDF: đặt, gỡ sai báo lỗi, gỡ đúng tải về được", async ({ page }) => {
  await page.goto("/protect-pdf");
  await upload(page, [await pdf()]);
  await page.getByLabel("Mật khẩu", { exact: true }).fill("bi-mat");
  await page.getByLabel("Nhập lại mật khẩu").fill("bi-mat");
  let pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "Đặt mật khẩu & tải về" }).click();
  const locked = await bytesOf(await pending);
  await expect(PDFDocument.load(locked)).rejects.toThrow(/encrypted/);

  await page.getByRole("button", { name: "Chọn file khác" }).click();
  await upload(page, [{ name: "khoa.pdf", mimeType: "application/pdf", buffer: locked }]);
  const unlock = page.getByRole("button", { name: "Gỡ mật khẩu & tải về" });
  await page.getByLabel("Mật khẩu", { exact: true }).fill("sai");
  await unlock.click();
  await expect(page.getByText(/Mật khẩu không đúng/)).toBeVisible();
  await page.getByLabel("Mật khẩu", { exact: true }).fill("bi-mat");
  pending = page.waitForEvent("download");
  await unlock.click();
  const opened = await PDFDocument.load(await bytesOf(await pending));
  expect(opened.getPageCount()).toBe(1);
});

test("ảnh thẻ: AI không tải được vẫn cắt đúng khổ với nền gốc và xuất tờ in", async ({
  page,
}) => {
  await page.route(/staticimgly/, (route) => route.abort());
  await page.goto("/id-photo-maker");
  await upload(page, [png("chan-dung.png", 600, 800)]);
  await expect(page.getByRole("button", { name: "Tách nền lại" })).toBeVisible();
  await page.getByRole("button", { name: "Giữ nền gốc" }).click();
  await page.getByRole("button", { name: "4×6 cm", exact: true }).click();

  let pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "Tải ảnh thẻ (JPG)" }).click();
  const jpeg = await bytesOf(await pending);
  const sheetDoc = await PDFDocument.create();
  const { width, height } = await sheetDoc.embedJpg(jpeg);
  expect([width, height]).toEqual([945, 1417]);
  expect(jpeg.readUInt16BE(14)).toBe(600);

  pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "Tải tờ in 4 ảnh (PDF)" }).click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe("chan-dung-4x6-10x15.pdf");
  expect((await PDFDocument.load(await bytesOf(download))).getPageCount()).toBe(1);
});

/** Kéo một khung trên trang PDF, toạ độ theo tỉ lệ trang. */
async function dragOnPage(page: Page, from: [number, number], to: [number, number]) {
  const sheet = page.locator("[data-pdf-page]");
  await sheet.locator("img").waitFor();
  await sheet.evaluate((el) => el.scrollIntoView({ block: "start" }));
  const box = (await sheet.boundingBox())!;
  await page.mouse.move(box.x + from[0] * box.width, box.y + from[1] * box.height);
  await page.mouse.down();
  await page.mouse.move(box.x + to[0] * box.width, box.y + to[1] * box.height, {
    steps: 4,
  });
  await page.mouse.up();
}

test("che PDF: chữ bị che không còn trong file, đổi ngôn ngữ vẫn giữ khung", async ({
  page,
}) => {
  await page.goto("/redact-pdf");
  await upload(page, [await pdf("mat.pdf", 2)]);
  // Chữ "Page 1" nằm ở khoảng 12–25% bề ngang, 7–10% chiều cao (dưới thanh menu dính).
  await dragOnPage(page, [0.7, 0.3], [0.1, 0.45]);
  await expect(page.getByText("1 chỗ che trên 1 trang")).toBeVisible();
  await page.keyboard.press("Control+z");
  await expect(page.getByText(/chỗ che trên/)).toHaveCount(0);
  await page.keyboard.press("Control+y");
  await expect(page.getByText("1 chỗ che trên 1 trang")).toBeVisible();

  await page
    .getByRole("button", { name: /^EN — / })
    .first()
    .click();
  await expect(page.getByText("1 box on 1 page")).toBeVisible();
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "Redact & download PDF" }).click();
  const bytes = await bytesOf(await pending);

  const { getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const doc = await getDocument({ data: new Uint8Array(bytes) }).promise;
  expect(doc.numPages).toBe(2);
  for (const number of [1, 2]) {
    const { items } = await (await doc.getPage(number)).getTextContent();
    expect(items).toEqual([]);
  }

  // Điểm giữa khung che phải là màu đen khi mở lại bằng công cụ PDF → ảnh.
  const color = await page.evaluate(async (data) => {
    const raw = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
    const start = raw.findIndex(
      (byte, i) => byte === 0xff && raw[i + 1] === 0xd8 && raw[i + 2] === 0xff
    );
    const image = await createImageBitmap(
      new Blob([raw.slice(start)], { type: "image/jpeg" })
    );
    const canvas = new OffscreenCanvas(image.width, image.height);
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(image, 0, 0);
    const at = (x: number, y: number) => [
      ...ctx.getImageData(x * image.width, y * image.height, 1, 1).data,
    ];
    return { inside: at(0.4, 0.38), outside: at(0.4, 0.6) };
  }, Buffer.from(bytes).toString("base64"));
  expect(Math.max(...color.inside.slice(0, 3))).toBeLessThan(8);
  expect(Math.min(...color.outside.slice(0, 3))).toBeGreaterThan(247);
});

test("ghi chữ PDF: hoàn tác, cảnh báo khi rời trang, giữ chữ khi đổi ngôn ngữ", async ({
  page,
}) => {
  await page.goto("/edit-pdf");
  await upload(page, [await pdf()]);
  await page.locator("[data-pdf-page] img").click({ position: { x: 200, y: 300 } });
  const box = page.getByRole("textbox", { name: "Nội dung ô chữ" });
  await box.pressSequentially("Hà Nội");
  await page.waitForTimeout(1100); // quá khoảng gộp nên lần gõ sau là một bước riêng
  await box.pressSequentially(" 2026");
  await page.keyboard.press("Control+z");
  await expect(box).toHaveValue("Hà Nội");
  await page.keyboard.press("Control+y");
  await expect(box).toHaveValue("Hà Nội 2026");

  const messages: string[] = [];
  page.on("dialog", (dialog) => {
    messages.push(dialog.type());
    void dialog.dismiss();
  });
  await page.locator('header a[href="/"]').first().click();
  await expect.poll(() => messages).toContain("confirm");
  await expect(page).toHaveURL(/\/edit-pdf$/);

  await page
    .getByRole("button", { name: /^EN — / })
    .first()
    .click();
  await expect(page.getByRole("textbox", { name: "Text box content" })).toHaveValue(
    "Hà Nội 2026"
  );

  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download filled PDF" }).click();
  await pending;
  messages.length = 0;
  await page.locator('header a[href="/en"]').first().click();
  await expect(page).toHaveURL(/\/en$/);
  expect(messages).toEqual([]);
});

test("ký PDF: lưu chữ ký, tải lại trang dùng lại được rồi xóa", async ({ page }) => {
  page.on("dialog", (dialog) => void dialog.accept());
  await page.goto("/sign-pdf");
  await upload(page, [await pdf()]);
  await page.getByRole("button", { name: /Tải ảnh/ }).click();
  await page
    .locator('input[type="file"][accept*="image"]')
    .setInputFiles(png("ky.png", 200, 80));
  await page.getByRole("button", { name: "Lưu chữ ký này để dùng lại" }).click();
  await expect(page.getByRole("button", { name: "Dùng chữ ký đã lưu" })).toBeVisible();

  await page.reload();
  await upload(page, [await pdf()]);
  await page.getByRole("button", { name: "Dùng chữ ký đã lưu" }).click();
  await expect(page.getByRole("group", { name: /^Chữ ký:/ })).toBeVisible();
  await page.getByRole("button", { name: "Xóa chữ ký đã lưu" }).click();
  await expect(page.getByRole("button", { name: "Dùng chữ ký đã lưu" })).toHaveCount(0);
});

test("đổi ngôn ngữ giữ tùy chỉnh, mở lại tool thì về mặc định", async ({ page }) => {
  await page.goto("/compress-image");
  await upload(page, [png("a.png", 200, 150)]);
  await page.getByRole("button", { name: "Theo dung lượng" }).click();
  await page.getByRole("button", { name: "500 KB", exact: true }).click();
  const toEnglish = page.getByRole("button", { name: /^EN — / }).first();
  await toEnglish.click();
  await expect(page.getByLabel("Maximum size per image (KB)")).toHaveValue("500");

  // Quay lại tool sau đó thì bắt đầu với thiết lập mặc định, không dính bản cũ.
  await page.locator('header a[href="/en"]').first().click();
  await expect(page).toHaveURL(/\/en$/);
  await page.locator('main a[href="/en/compress-image"]').first().click();
  await expect(page).toHaveURL(/\/en\/compress-image$/);
  await upload(page, [png("b.png", 200, 150)]);
  await expect(page.getByRole("button", { name: "By quality" })).toHaveAttribute(
    "aria-pressed",
    "true"
  );
});

test("đổi ngôn ngữ giữ nội dung mã QR đang nhập", async ({ page }) => {
  await page.goto("/qr-code-generator");
  await page
    .getByPlaceholder(/Nhập số tài khoản/)
    .first()
    .fill("0123456789");
  await page
    .getByRole("button", { name: /^EN — / })
    .first()
    .click();
  await expect(page).toHaveURL(/\/en\/qr-code-generator$/);
  await expect(page.getByPlaceholder(/Enter the bank account number/)).toHaveValue(
    "0123456789"
  );
});

test("xóa nền nhiều ảnh: ảnh lỗi không chặn ảnh sau, thử lại được từng ảnh", async ({
  page,
}) => {
  await page.route(/staticimgly/, (route) => route.abort());
  await page.goto("/remove-background");
  await upload(page, [png("a.png", 60, 40), png("b.png", 60, 40)]);
  await expect(page.getByText("Đã xóa nền 0/2 ảnh")).toBeVisible();
  const retry = page.getByRole("button", { name: /^Thử lại: / });
  await expect(retry).toHaveCount(2);
  await expect(page.getByRole("button", { name: "Tải tất cả (.zip)" })).toBeDisabled();

  await retry.first().click();
  await expect(retry).toHaveCount(2);
});
