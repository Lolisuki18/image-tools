import { readFile } from "node:fs/promises";
import { degrees, PDFDocument } from "pdf-lib";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { editPdf, readPdfForm, type TextItem } from "./editPdf";
import { protectPdf, unlockPdf } from "./password";
import { signatureBox } from "./signPdf";
import { getVisualPage } from "./visualPage";

const toBuffer = (bytes: Uint8Array) => new Uint8Array(bytes).buffer;

async function makeForm(rotation = 0) {
  const doc = await PDFDocument.create();
  const page = doc.addPage([400, 600]);
  page.setRotation(degrees(rotation));
  const form = doc.getForm();
  const rect = { x: 40, y: 540, width: 200, height: 20 };
  form.createTextField("name").addToPage(page, rect);
  form.createCheckBox("agree").addToPage(page, { ...rect, y: 500, width: 20 });
  const city = form.createDropdown("city");
  city.addOptions(["Hanoi", "Hue"]);
  city.addToPage(page, { ...rect, y: 460 });
  const sex = form.createRadioGroup("choice");
  sex.addOptionToPage("a", page, { x: 40, y: 420, width: 15, height: 15 });
  sex.addOptionToPage("b", page, { x: 80, y: 420, width: 15, height: 15 });
  return toBuffer(await doc.save());
}

async function readTexts(blob: Blob) {
  const { getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const doc = await getDocument({ data: new Uint8Array(await blob.arrayBuffer()) })
    .promise;
  const { items } = await (await doc.getPage(1)).getTextContent();
  return items.flatMap((item) =>
    "str" in item && item.str.trim()
      ? [{ text: item.str.normalize("NFC"), transform: item.transform as number[] }]
      : []
  );
}

const item: TextItem = {
  id: "1",
  pageIndex: 0,
  x: 0.25,
  y: 0.5,
  text: "Hello",
  size: 20,
  color: "#ff0000",
};

beforeEach(() => {
  vi.stubGlobal("window", { location: { origin: "http://test" } });
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(await readFile("public/fonts/NotoSans-Regular.ttf")))
  );
});
afterEach(() => vi.unstubAllGlobals());

describe("getVisualPage.toVisual", () => {
  it.each([0, 90, 180, 270])(
    "là phép ngược của toPdf khi trang xoay %i độ",
    async (r) => {
      const doc = await PDFDocument.create();
      const page = doc.addPage([400, 600]);
      page.setCropBox(10, 20, 300, 500);
      page.setRotation(degrees(r));
      const { toPdf, toVisual } = getVisualPage(page);
      const pdf = toPdf(30, 70);
      expect(toVisual(pdf.x, pdf.y)).toEqual({ x: 30, y: 70 });
    }
  );
});

describe("readPdfForm", () => {
  it("đọc đủ các loại field và vị trí trên trang", async () => {
    const { pages, fields } = await readPdfForm(await makeForm());
    expect(pages).toEqual([{ width: 400, height: 600 }]);
    expect(fields.map((f) => [f.name, f.kind])).toEqual([
      ["name", "text"],
      ["agree", "checkbox"],
      ["city", "select"],
      ["choice", "radio"],
    ]);
    const [box] = fields[0].boxes;
    expect(box.x).toBeCloseTo(0.1, 1);
    expect(box.y).toBeCloseTo(40 / 600, 1);
    expect(box.width).toBeCloseTo(0.5, 1);
    expect(fields[3].boxes).toHaveLength(2);
  });

  it("trang xoay 90 độ: ô nằm đúng chỗ người dùng nhìn thấy", async () => {
    const { pages, fields } = await readPdfForm(await makeForm(90));
    expect(pages).toEqual([{ width: 600, height: 400 }]);
    const [box] = fields[0].boxes;
    expect(box.height).toBeGreaterThan(box.width);
    expect(box.x).toBeCloseTo(0.9, 1);
    expect(box.y).toBeCloseTo(0.1, 1);
  });
});

describe("editPdf", () => {
  it("điền form tiếng Việt, field vẫn sửa tiếp được", async () => {
    const blob = await editPdf(await makeForm(), {
      texts: [],
      values: { name: "Nguyễn Văn Ấu", agree: true, city: "Hue", choice: "b" },
    });
    const form = (await PDFDocument.load(await blob.arrayBuffer())).getForm();
    expect(form.getTextField("name").getText()).toBe("Nguyễn Văn Ấu");
    expect(form.getCheckBox("agree").isChecked()).toBe(true);
    expect(form.getDropdown("city").getSelected()).toEqual(["Hue"]);
    expect(form.getRadioGroup("choice").getSelected()).toBe("b");
  });

  it("không vỡ khi field khác có sẵn tiếng Việt mà thiếu phần hiển thị", async () => {
    const doc = await PDFDocument.load(await makeForm());
    doc.getForm().getTextField("name").setText("Đặng Ấu");
    const bytes = toBuffer(await doc.save({ updateFieldAppearances: false }));
    const blob = await editPdf(bytes, { texts: [item], values: { city: "Hue" } });
    const form = (await PDFDocument.load(await blob.arrayBuffer())).getForm();
    expect(form.getTextField("name").getText()).toBe("Đặng Ấu");
    expect(form.getDropdown("city").getSelected()).toEqual(["Hue"]);
  });

  it("vẽ sẵn nội dung field để trình đọc nào cũng thấy", async () => {
    const values = { name: "Nguyễn Thị Ngọc" };
    const blob = await editPdf(await makeForm(), { texts: [], values });
    const form = (await PDFDocument.load(await blob.arrayBuffer())).getForm();
    expect(form.getTextField("name").needsAppearancesUpdate()).toBe(false);
    expect(fetch).toHaveBeenCalledOnce();
  });

  it("ghi chữ đúng vị trí; chỉ tải Noto Sans khi có dấu tiếng Việt", async () => {
    const bytes = await makeForm();
    const [plain] = await readTexts(await editPdf(bytes, { texts: [item], values: {} }));
    expect(plain.text).toBe("Hello");
    expect(plain.transform[4]).toBeCloseTo(100);
    expect(plain.transform[5]).toBeCloseTo(300 - 20 * 0.97);
    expect(fetch).not.toHaveBeenCalled();

    const texts = [{ ...item, text: "Đặng Thị Ngọc\nHà Nội" }];
    const lines = await readTexts(await editPdf(bytes, { texts, values: {} }));
    expect(lines.map((line) => line.text)).toEqual(["Đặng Thị Ngọc", "Hà Nội"]);
    expect(fetch).toHaveBeenCalledOnce();
  });

  it("trang xoay: chữ xoay theo để đọc xuôi", async () => {
    const [line] = await readTexts(
      await editPdf(await makeForm(90), { texts: [item], values: {} })
    );
    expect(line.transform[0]).toBeCloseTo(0);
    expect(Math.abs(line.transform[1])).toBeCloseTo(20);
  });
});

describe("mật khẩu PDF", () => {
  it("đặt rồi gỡ được; sai mật khẩu thì báo lỗi", async () => {
    const locked = await (await protectPdf(await makeForm(), "mật khẩu 1")).arrayBuffer();
    await expect(PDFDocument.load(locked)).rejects.toThrow(/encrypted/);
    await expect(unlockPdf(locked, "sai")).rejects.toThrow();

    const unlocked = await (await unlockPdf(locked, "mật khẩu 1")).arrayBuffer();
    expect((await PDFDocument.load(unlocked)).getPageCount()).toBe(1);
  });
});

describe("signatureBox", () => {
  const page = { width: 400, height: 800 };
  const image = { width: 200, height: 100 };

  it("theo lưới 9 vị trí", () => {
    const box = signatureBox(page, image, {
      position: "bottom-right",
      scalePercent: 20,
    });
    expect(box.x).toBeCloseTo(0.76);
    expect(box.height).toBeCloseTo(0.05);
    expect(box.y).toBeCloseTo(0.91);
  });

  it("vị trí tự kéo được giữ trong trang", () => {
    const box = signatureBox(page, image, {
      position: "bottom-right",
      customPosition: { x: 5, y: -1 },
      scalePercent: 20,
    });
    expect(box).toMatchObject({ x: 0.8, y: 0 });
  });
});
