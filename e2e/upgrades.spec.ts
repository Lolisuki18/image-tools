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
  await sheet.evaluate((el) =>
    el.scrollIntoView({ block: "start", behavior: "instant" })
  );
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

/** Chữ trên từng trang của file PDF. */
async function textOfPages(bytes: Buffer) {
  const { getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const doc = await getDocument({ data: new Uint8Array(bytes) }).promise;
  const pages: string[] = [];
  for (let number = 1; number <= doc.numPages; number++) {
    const { items } = await (await doc.getPage(number)).getTextContent();
    pages.push(items.map((item) => ("str" in item ? item.str : "")).join(""));
  }
  return pages;
}

test("ảnh thẻ: tự căn khung theo khuôn mặt, đổi khổ vẫn bám theo mặt", async ({
  page,
}) => {
  await page.route(/staticimgly/, (route) => route.abort());
  await page.goto("/id-photo-maker");
  // Ảnh mẫu đi kèm thư viện nhận diện khuôn mặt, chỉ dùng khi chạy test.
  await upload(page, [
    {
      name: "mat.jpg",
      mimeType: "image/jpeg",
      buffer: await readFile("node_modules/@vladmandic/face-api/demo/sample1.jpg"),
    },
  ]);
  await expect(page.getByText("Đã tự căn theo khuôn mặt")).toBeVisible();
  const frame = page.locator(".ReactCrop__crop-selection");
  const ratio = async () => {
    const box = (await frame.boundingBox())!;
    return box.width / box.height;
  };
  expect(await ratio()).toBeCloseTo(3 / 4, 1);
  // Ảnh có ba người: chọn người khác thì khung chuyển sang, đổi khổ vẫn giữ người đó.
  const people = page.getByRole("button", { name: /^Người thứ \d từ trái sang$/ });
  await expect(people).toHaveCount(3);
  const photo = (await page.getByAltText("Ảnh chân dung cần cắt").boundingBox())!;
  const center = async () => {
    const box = (await frame.boundingBox())!;
    return (box.x + box.width / 2 - photo.x) / photo.width;
  };
  await people.first().click();
  await expect(people.first()).toHaveAttribute("aria-pressed", "true");
  await expect.poll(center).toBeLessThan(0.35);
  await people.last().click();
  await expect.poll(center).toBeGreaterThan(0.75);
  await page.getByRole("button", { name: "2×2 inch (5,1 cm)" }).click();
  await expect.poll(ratio).toBeCloseTo(1, 1);
  expect(await center()).toBeGreaterThan(0.75);
});

test("ảnh thẻ: không thấy khuôn mặt thì báo để tự kéo khung", async ({ page }) => {
  await page.route(/staticimgly/, (route) => route.abort());
  await page.goto("/id-photo-maker");
  await upload(page, [png("khong-mat.png", 600, 800)]);
  await expect(page.getByText("Không tự tìm thấy khuôn mặt")).toBeVisible();
});

test("che PDF: tự tìm số giấy tờ và email, kể cả trang scan", async ({ page }) => {
  const doc = await PDFDocument.create();
  const first = doc.addPage([595, 842]);
  first.drawText("Cong hoa xa hoi chu nghia Viet Nam", { x: 72, y: 760, size: 14 });
  first.drawText("CCCD: 001203004567 - Email: an@example.com", {
    x: 72,
    y: 700,
    size: 14,
  });
  first.drawText("Tong tien 1.250.000.000 dong", { x: 72, y: 640, size: 14 });
  // Trang 2 là ảnh chụp chữ, không có lớp chữ.
  await page.goto("/redact-pdf");
  const scan = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1190;
    canvas.height = 1684;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#000";
    ctx.font = "40px Arial";
    ctx.fillText("Dien thoai: 0912345678", 150, 300);
    return canvas.toDataURL("image/png");
  });
  const image = await doc.embedPng(scan);
  doc.addPage([595, 842]).drawImage(image, { x: 0, y: 0, width: 595, height: 842 });

  await upload(page, [
    {
      name: "ho-so.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(await doc.save()),
    },
  ]);
  await page.getByRole("button", { name: /^Tự tìm email/ }).click();
  await expect(page.getByText("Đã đánh dấu 3 chỗ ở trang 1–2.")).toBeVisible({
    timeout: 60_000,
  });
  await expect(page.getByText("3 chỗ che trên 2 trang")).toBeVisible();

  // Khung che trùng với chữ: dòng CCCD cách mép trên khoảng 16–17% trang.
  const sheet = (await page.locator("[data-pdf-page]").boundingBox())!;
  const box = (await page.locator("[data-pdf-page] .bg-black").first().boundingBox())!;
  expect((box.y - sheet.y) / sheet.height).toBeGreaterThan(0.14);
  expect((box.y + box.height - sheet.y) / sheet.height).toBeLessThan(0.19);
  expect((box.x - sheet.x) / sheet.width).toBeGreaterThan(0.17);
  expect((box.x - sheet.x) / sheet.width).toBeLessThan(0.225);

  // Chạy lại không đánh dấu trùng; hoàn tác bỏ cả lượt tự tìm.
  await page.getByRole("button", { name: /^Tự tìm email/ }).click();
  await expect(page.getByText("Không tìm thấy thêm chỗ nào")).toBeVisible({
    timeout: 60_000,
  });
  await page.getByRole("button", { name: "Hoàn tác" }).click();
  await expect(page.getByText(/chỗ che trên/)).toHaveCount(0);
});

test("bản nháp: đóng tab hay bấm Back đều mở lại được, tải về thì tự xóa", async ({
  page,
}) => {
  page.on("dialog", (dialog) => void dialog.accept());
  await page.goto("/");
  await page.goto("/edit-pdf");
  await upload(page, [await pdf("don-xin.pdf")]);
  await page.locator("[data-pdf-page] img").click({ position: { x: 200, y: 300 } });
  await page.getByRole("textbox", { name: "Nội dung ô chữ" }).fill("Đang làm dở");
  const drafts = () =>
    page.evaluate(
      () =>
        new Promise<string[]>((resolve) => {
          const open = indexedDB.open("image-tools-db", 1);
          open.onsuccess = () => {
            const keys = open.result
              .transaction("shared-uploads")
              .objectStore("shared-uploads")
              .getAllKeys();
            keys.onsuccess = () => {
              open.result.close();
              resolve(keys.result.map(String).filter((key) => key.startsWith("draft")));
            };
          };
        })
    );
  await expect.poll(async () => (await drafts()).length).toBe(2);
  await page.waitForTimeout(1200); // lần lưu cuối sau khi ngừng gõ

  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/edit-pdf");
  await expect(page.getByText("Việc đang làm dở: don-xin.pdf")).toBeVisible();
  await page.getByRole("button", { name: "Làm tiếp", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Nội dung ô chữ" })).toHaveValue(
    "Đang làm dở"
  );

  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "Tải PDF đã điền" }).click();
  await pending;
  await expect.poll(drafts).toEqual([]);
  await page.goto("/edit-pdf");
  await expect(page.locator('input[type="file"]').first()).toBeAttached();
  await expect(page.getByText("Việc đang làm dở")).toHaveCount(0);
});

test("ghép PDF: đổi ngôn ngữ giữ thứ tự, trang đã xóa và góc xoay", async ({ page }) => {
  await page.goto("/merge-pdf");
  await upload(page, [await pdf("mot.pdf", 3)]);
  const right = page.getByRole("button", { name: "Chuyển trang sang phải" });
  await expect(right).toHaveCount(3);
  await right.first().click(); // 2, 1, 3
  await page.getByRole("button", { name: "Xoay 90 độ" }).first().click();
  // Xóa rồi đổi ngôn ngữ ngay: lệnh xóa phải có hiệu lực tức thì, không chờ hiệu ứng nào.
  await page
    .getByRole("button", { name: "Xóa trang này" })
    .last()
    .evaluate((button: HTMLElement) => button.click()); // 2, 1
  await page
    .getByRole("button", { name: /^EN — / })
    .first()
    .evaluate((button: HTMLElement) => button.click());
  await expect(page.getByRole("button", { name: "Move page right" })).toHaveCount(2);
  const save = page.getByRole("button", { name: "Download merged PDF" });
  await expect(save).toBeEnabled();
  const pending = page.waitForEvent("download");
  await save.click();
  const bytes = await bytesOf(await pending);
  expect(await textOfPages(bytes)).toEqual(["Page 2", "Page 1"]);
  const merged = await PDFDocument.load(bytes);
  expect(merged.getPages().map((item) => item.getRotation().angle)).toEqual([90, 0]);
});

test("ảnh sang PDF: đổi ngôn ngữ giữ thứ tự ảnh", async ({ page }) => {
  await page.goto("/images-to-pdf");
  await upload(page, [png("ngang.png", 200, 100), png("doc.png", 100, 200)]);
  await page
    .getByRole("button", { name: /sang phải/ })
    .first()
    .click();
  await page
    .getByRole("button", { name: /^EN — / })
    .first()
    .click();
  await expect(page).toHaveURL(/\/en\/images-to-pdf$/);
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: /^(Create|Download|Export).*PDF/ }).click();
  const doc = await PDFDocument.load(await bytesOf(await pending));
  expect(doc.getPages().map((item) => item.getWidth() < item.getHeight())).toEqual([
    true,
    false,
  ]);
});

test("quét giấy tờ: tự tìm mép giấy, nắn thẳng và xuất PDF nhiều trang", async ({
  page,
}) => {
  await page.goto("/scan-document");
  const photo = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 1600;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#4a3a2c";
    ctx.fillRect(0, 0, 1200, 1600);
    ctx.fillStyle = "#d9d5cc";
    ctx.beginPath();
    ctx.moveTo(210, 180);
    ctx.lineTo(1010, 240);
    ctx.lineTo(1080, 1400);
    ctx.lineTo(130, 1330);
    ctx.fill();
    return canvas.toDataURL("image/jpeg", 0.9).split(",")[1];
  });
  const shot = {
    name: "giay.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from(photo, "base64"),
  };
  await upload(page, [shot, png("khong-ro.png", 300, 200)]);
  await expect(page.getByText("Đã tìm thấy tờ giấy")).toBeVisible();
  await expect(page.getByAltText("Kết quả")).toBeVisible();

  const editor = (await page.locator("[data-scan-editor]").boundingBox())!;
  const corner = (await page
    .getByRole("button", { name: "Góc trên trái" })
    .boundingBox())!;
  const x = (corner.x + corner.width / 2 - editor.x) / editor.width;
  const y = (corner.y + corner.height / 2 - editor.y) / editor.height;
  expect(x).toBeCloseTo(210 / 1200, 1);
  expect(y).toBeCloseTo(180 / 1600, 1);

  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "Tải PDF", exact: true }).click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe("giay-scan.pdf");
  const doc = await PDFDocument.load(await bytesOf(download));
  expect(doc.getPageCount()).toBe(2);
  expect(doc.getPage(0).getWidth()).toBeCloseTo(595.28, 1);
});

test("hướng dẫn: mở từ chân trang, đổi ngôn ngữ và dẫn vào đúng công cụ", async ({
  page,
}) => {
  await page.goto("/guides");
  await page.getByRole("link", { name: /nén ảnh dưới 200KB/ }).click();
  await expect(page.locator("h1")).toHaveText("Cách nén ảnh dưới 200KB để nộp hồ sơ");
  await page
    .getByRole("button", { name: /^EN — / })
    .first()
    .click();
  await expect(page.locator("h1")).toHaveText("How to compress an image under 200KB");
  await page.getByRole("link", { name: "Open Compress Image" }).click();
  await expect(page).toHaveURL(/\/en\/compress-image$/);
  expect((await page.request.get("/guides/khong-co")).status()).toBe(404);
});

test("quét giấy tờ: nút chụp ảnh chỉ hiện trên thiết bị cảm ứng", async ({
  page,
  browser,
}) => {
  await page.goto("/scan-document");
  await expect(page.getByText("Kéo-thả ảnh vào đây")).toBeVisible();
  await expect(page.getByRole("button", { name: "Chụp ảnh" })).toBeHidden();
  const phone = await browser.newContext({ isMobile: true, hasTouch: true });
  const phonePage = await phone.newPage();
  await phonePage.goto(page.url());
  await expect(phonePage.getByRole("button", { name: "Chụp ảnh" })).toBeVisible();
  await phone.close();
});

/** Ảnh trang giấy A4 trắng với các dòng chữ cho sẵn. */
const pageImage = (page: Page, lines: string[]) =>
  page.evaluate((lines) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1190;
    canvas.height = 1684;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#000";
    ctx.font = "40px Arial";
    lines.forEach((line, i) => ctx.fillText(line, 150, 300 + i * 90));
    return canvas.toDataURL("image/png");
  }, lines);

test("che PDF: gõ tên thì đánh dấu mọi chỗ, kể cả trang scan", async ({ page }) => {
  await page.goto("/redact-pdf");
  const doc = await PDFDocument.create();
  const first = doc.addPage([595, 842]);
  first.drawText("Nguyen Van An sinh nam 2004, que o Hue", { x: 72, y: 760, size: 14 });
  first.drawText("Nguoi lam don: NGUYEN VAN AN", { x: 72, y: 700, size: 14 });
  first.drawText("Nguyen Van Anh khong lien quan", { x: 72, y: 640, size: 14 });
  const scan = await doc.embedPng(await pageImage(page, ["Họ tên: Nguyễn Văn An"]));
  doc.addPage([595, 842]).drawImage(scan, { x: 0, y: 0, width: 595, height: 842 });
  await upload(page, [
    {
      name: "don.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(await doc.save()),
    },
  ]);
  const mark = page.getByRole("button", { name: "Đánh dấu", exact: true });
  await expect(mark).toBeDisabled();
  await page
    .getByLabel("Tên, địa chỉ hoặc cụm từ cần che")
    .fill("Nguyễn Văn An\n\nquê ở Huế\nTrần Thị Bình");
  await mark.click();
  await expect(
    page.getByText(/Đã đánh dấu 4 chỗ ở trang 1–2\..*Không thấy “Trần Thị Bình”/)
  ).toBeVisible({ timeout: 60_000 });
  await expect(page.getByText("4 chỗ che trên 2 trang")).toBeVisible();
});

test("che PDF: dừng giữa chừng giữ phần đã tìm và báo trang chưa đọc", async ({
  page,
}) => {
  await page.goto("/redact-pdf");
  const doc = await PDFDocument.create();
  doc
    .addPage([595, 842])
    .drawText("Lien he qua email: an@example.com", { x: 72, y: 700, size: 14 });
  const scan = await doc.embedPng(await pageImage(page, ["Điện thoại: 0912345678"]));
  for (let i = 0; i < 2; i++)
    doc.addPage([595, 842]).drawImage(scan, { x: 0, y: 0, width: 595, height: 842 });
  await upload(page, [
    {
      name: "dai.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(await doc.save()),
    },
  ]);
  // Giữ dữ liệu OCR chưa tải xong để chắc chắn bấm Dừng lúc đang đọc trang 2.
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.context().route(/traineddata/, async (route) => {
    await held;
    await route.continue().catch(() => {});
  });
  const find = page.getByRole("button", { name: /^Tự tìm email/ });
  await find.click();
  await expect(page.getByText("Đang tìm trang 2/3…")).toBeVisible();
  await page.getByRole("button", { name: "Dừng", exact: true }).click();
  await expect(
    page.getByText(/Đã đánh dấu 1 chỗ ở trang 1\..*chưa đọc trang 2–3/)
  ).toBeVisible();
  await expect(page.getByText("1 chỗ che trên 1 trang")).toBeVisible();

  release();
  await find.click();
  await expect(page.getByText("Đã đánh dấu 2 chỗ ở trang 2–3.")).toBeVisible({
    timeout: 60_000,
  });
});

test("quét giấy tờ: bật nhận dạng chữ thì PDF tìm được chữ", async ({ page }) => {
  await page.goto("/scan-document");
  const image = await pageImage(page, ["CỘNG HÒA XÃ HỘI", "Đơn xin xác nhận"]);
  await upload(page, [
    {
      name: "don.png",
      mimeType: "image/png",
      buffer: Buffer.from(image.split(",")[1], "base64"),
    },
  ]);
  await page.getByRole("checkbox", { name: /Nhận dạng chữ/ }).check();
  const pending = page.waitForEvent("download", { timeout: 60_000 });
  await page.getByRole("button", { name: "Tải PDF", exact: true }).click();
  const [text] = await textOfPages(await bytesOf(await pending));
  expect(text.normalize("NFC").replace(/\s/g, "")).toContain("Đơnxinxácnhận");
});

test("che PDF: đọc ảnh giấy tờ chèn giữa trang chữ khi được bật", async ({ page }) => {
  await page.goto("/redact-pdf");
  const doc = await PDFDocument.create();
  const sheet = doc.addPage([595, 842]);
  sheet.drawText("Kem theo anh chup giay to cua nguoi lam don", {
    x: 72,
    y: 760,
    size: 14,
  });
  const card = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1000;
    canvas.height = 630;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#d7ece4";
    ctx.fillRect(0, 0, 1000, 630);
    ctx.fillStyle = "#111";
    ctx.font = "44px Arial";
    ctx.fillText("CĂN CƯỚC CÔNG DÂN", 300, 120);
    ctx.fillText("Số: 001203004567", 300, 320);
    return canvas.toDataURL("image/png");
  });
  // Cỡ thẻ thật 85,6 × 54 mm, cách mép trái 200pt, mép dưới 400pt.
  const image = await doc.embedPng(card);
  sheet.drawImage(image, { x: 200, y: 400, width: 243, height: 153 });
  await upload(page, [
    {
      name: "kem-anh.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(await doc.save()),
    },
  ]);
  const find = page.getByRole("button", { name: /^Tự tìm email/ });
  await find.click();
  await expect(page.getByText(/Chưa đọc ảnh chèn giữa trang chữ/)).toBeVisible();
  await expect(page.getByText(/chỗ che trên/)).toHaveCount(0);

  await page.getByRole("checkbox", { name: /Đọc cả ảnh chèn/ }).check();
  await find.click();
  await expect(page.getByText("Đã đánh dấu 1 chỗ ở trang 1.")).toBeVisible({
    timeout: 60_000,
  });
  // Dãy số nằm ở nửa phải của thẻ, ngang khoảng giữa thẻ.
  const area = (await page.locator("[data-pdf-page]").boundingBox())!;
  const box = (await page.locator("[data-pdf-page] .bg-black").first().boundingBox())!;
  const middle = (box.y + box.height / 2 - area.y) / area.height;
  expect(middle).toBeGreaterThan((842 - 553 + 65) / 842);
  expect(middle).toBeLessThan((842 - 553 + 85) / 842);
  expect((box.x - area.x) / area.width).toBeGreaterThan((200 + 80) / 595);
  expect((box.x + box.width - area.x) / area.width).toBeLessThan((200 + 190) / 595);
});

test("dừng khi đang xuất: không tải file, làm lại được ngay", async ({ page }) => {
  const downloads: string[] = [];
  page.on("download", (item) => downloads.push(item.suggestedFilename()));
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.context().route(/traineddata/, async (route) => {
    await held;
    await route.continue().catch(() => {});
  });
  await page.goto("/scan-document");
  await upload(page, [png("giay.png", 600, 800)]);
  const text = page.getByRole("checkbox", { name: /Nhận dạng chữ/ });
  await text.check();
  const save = page.getByRole("button", { name: "Tải PDF", exact: true });
  const stop = page.getByRole("button", { name: "Dừng", exact: true });
  await save.click();
  await stop.click();
  await expect(save).toBeEnabled();
  await expect(stop).toHaveCount(0);
  await expect(page.getByRole("alert").filter({ hasText: /./ })).toHaveCount(0);
  release();
  await text.uncheck();
  await save.click();
  await expect.poll(() => downloads).toEqual(["giay-scan.pdf"]);

  // Che PDF: 40 trang đủ lâu để bấm Dừng giữa chừng.
  await page.goto("/redact-pdf");
  const long = await PDFDocument.create();
  for (let i = 0; i < 40; i++)
    long
      .addPage([595, 842])
      .drawText("Trang nay co ten Nguyen Van An", { x: 72, y: 760 });
  await upload(page, [
    {
      name: "dai.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(await long.save()),
    },
  ]);
  await page.getByLabel(/^Tên, địa chỉ/).fill("Nguyễn Văn An");
  await page.getByRole("button", { name: "Đánh dấu", exact: true }).click();
  await expect(page.getByText("40 chỗ che trên 40 trang")).toBeVisible();
  const redact = page.getByRole("button", { name: "Che & tải PDF" });
  await redact.click();
  await stop.click();
  await expect(redact).toBeEnabled();
  await expect(page.getByText("40 chỗ che trên 40 trang")).toBeVisible();
  expect(downloads).toEqual(["giay-scan.pdf"]);
});
