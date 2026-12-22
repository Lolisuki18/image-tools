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
