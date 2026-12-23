import { readFile } from "node:fs/promises";
import { afterEach, describe, expect, it, vi } from "vitest";
import { degrees, PDFDocument, StandardFonts } from "pdf-lib";
import { mergePdfPages } from "./merge";
import { addPageNumbers } from "./pageNumbers";
import { signPdfPages } from "./signPdf";
import { getVisualPage } from "./visualPage";
import { compositeWatermarkToPdf } from "./watermarkPdf";
import { extractPdfPages, splitPdfIntoSinglePages } from "./split";

// PNG 1x1 trong suốt, dùng làm "chữ ký" mẫu.
const PNG_1X1 = Uint8Array.from(
  atob(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="
  ),
  (c) => c.charCodeAt(0)
).buffer;

async function makePdf(pageCount: number, size: [number, number] = [200, 300]) {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pageCount; i++) doc.addPage(size);
  const bytes = await doc.save();
  return bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength
  ) as ArrayBuffer;
}

async function load(blob: Blob) {
  return PDFDocument.load(await blob.arrayBuffer());
}

describe("extractPdfPages / splitPdfIntoSinglePages", () => {
  it("trích đúng các trang được chọn", async () => {
    const out = await load(await extractPdfPages(await makePdf(5), [0, 2, 4]));
    expect(out.getPageCount()).toBe(3);
  });

  it("tách mỗi trang thành một PDF riêng, đánh số từ 1", async () => {
    const parts = await splitPdfIntoSinglePages(await makePdf(4), [1, 3]);
    expect(parts.map((p) => p.pageNumber)).toEqual([2, 4]);
    for (const part of parts) {
      expect((await load(part.blob)).getPageCount()).toBe(1);
    }
  });

  it("ném lỗi khi chỉ số trang không tồn tại", async () => {
    await expect(extractPdfPages(await makePdf(2), [5])).rejects.toThrow();
  });
});

describe("mergePdfPages", () => {
  it("ghép trang từ nhiều file theo thứ tự và áp dụng xoay", async () => {
    const a = await makePdf(2, [100, 100]);
    const b = await makePdf(1, [300, 400]);
    const blob = await mergePdfPages(
      [
        { sourceId: "a", fileBytes: a },
        { sourceId: "b", fileBytes: b },
      ],
      [
        { sourceId: "b", sourcePageIndex: 0, rotation: 90 },
        { sourceId: "a", sourcePageIndex: 1, rotation: 0 },
        { sourceId: "missing", sourcePageIndex: 0, rotation: 0 },
      ]
    );
    const out = await load(blob);
    expect(out.getPageCount()).toBe(2);
    expect(out.getPage(0).getRotation().angle).toBe(90);
    expect(out.getPage(0).getSize()).toEqual({ width: 300, height: 400 });
    expect(out.getPage(1).getSize()).toEqual({ width: 100, height: 100 });
  });
});

describe("mergePdfPages: tài nguyên dùng chung", () => {
  it("không nhân bản font/ảnh dùng chung và xoay riêng được trang lặp lại", async () => {
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    // Tệp đính vào từng trang giả làm ảnh lớn dùng chung.
    const shared = doc.context.register(doc.context.stream(new Uint8Array(50_000)));
    for (let i = 0; i < 10; i++) {
      const page = doc.addPage([200, 300]);
      page.drawText("x", { font });
      page.node.set(doc.context.obj("Shared") as never, shared);
    }
    const source = await doc.save();
    const pages = Array.from({ length: 10 }, (_, i) => ({
      sourceId: "a",
      sourcePageIndex: i,
      rotation: 0,
    }));
    const blob = await mergePdfPages(
      [{ sourceId: "a", fileBytes: new Uint8Array(source).buffer }],
      [...pages, { ...pages[0], rotation: 90 }]
    );
    expect(blob.size).toBeLessThan(source.byteLength * 1.5);
    const out = await load(blob);
    expect(out.getPage(0).getRotation().angle).toBe(0);
    expect(out.getPage(10).getRotation().angle).toBe(90);
  });
});

describe("getVisualPage", () => {
  // Trang 200x300 đặt CropBox lệch gốc (10, 20) cỡ 100x200; góc dưới-trái mà người dùng nhìn thấy
  // ứng với các góc khác nhau của trang gốc tuỳ góc xoay.
  it.each([
    [0, 100, 200, { x: 10, y: 20 }],
    [90, 200, 100, { x: 110, y: 20 }],
    [180, 100, 200, { x: 110, y: 220 }],
    [270, 200, 100, { x: 10, y: 220 }],
    [-90, 200, 100, { x: 10, y: 220 }],
  ])("xoay %i độ", async (angle, width, height, origin) => {
    const page = (await PDFDocument.create()).addPage([200, 300]);
    page.setCropBox(10, 20, 100, 200);
    page.setRotation(degrees(angle));
    const visual = getVisualPage(page);
    expect([visual.width, visual.height]).toEqual([width, height]);
    expect(visual.toPdf(0, 0)).toEqual(origin);
  });
});

describe("compositeWatermarkToPdf", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("đóng dấu được chữ tiếng Việt có dấu", async () => {
    const font = await readFile("public/fonts/NotoSans-Regular.ttf");
    vi.stubGlobal("window", { location: { origin: "http://localhost" } });
    const fetchFont = vi.fn(async () => new Response(new Uint8Array(font)));
    vi.stubGlobal("fetch", fetchFont);
    const config = {
      mode: "text",
      position: "center",
      opacity: 50,
      color: "#ff0000",
      fontSizePercent: 5,
    } as const;

    const plain = await compositeWatermarkToPdf(
      await makePdf(1),
      { ...config, text: "DRAFT" },
      null
    );
    expect((await load(plain)).getPageCount()).toBe(1);
    expect(fetchFont).not.toHaveBeenCalled();

    const vietnamese = await compositeWatermarkToPdf(
      await makePdf(1),
      { ...config, text: "BẢN NHÁP — Bảo mật" },
      null
    );
    expect((await load(vietnamese)).getPageCount()).toBe(1);
    expect(fetchFont).toHaveBeenCalledOnce();
  });
});

describe("addPageNumbers", () => {
  it("giữ nguyên số trang và kích thước", async () => {
    const blob = await addPageNumbers(await makePdf(3), {
      position: "bottom-center",
      startAt: 5,
      format: "page-of-total",
    });
    const out = await load(blob);
    expect(out.getPageCount()).toBe(3);
    expect(out.getPage(0).getSize()).toEqual({ width: 200, height: 300 });
  });
});

describe("signPdfPages", () => {
  const config = {
    position: "bottom-right" as const,
    scalePercent: 20,
    pageIndices: [0],
  };

  it("chèn chữ ký PNG vào trang được chọn", async () => {
    const blob = await signPdfPages(
      await makePdf(2),
      { bytes: PNG_1X1, mimeType: "image/png" },
      config
    );
    expect((await load(blob)).getPageCount()).toBe(2);
  });

  it("báo lỗi khi không chọn trang nào", async () => {
    await expect(
      signPdfPages(
        await makePdf(1),
        { bytes: PNG_1X1, mimeType: "image/png" },
        { ...config, pageIndices: [] }
      )
    ).rejects.toThrow("ít nhất 1 trang");
  });

  it("báo lỗi khi định dạng chữ ký không được hỗ trợ", async () => {
    await expect(
      signPdfPages(await makePdf(1), { bytes: PNG_1X1, mimeType: "image/webp" }, config)
    ).rejects.toThrow("PNG hoặc JPEG");
  });

  it("báo lỗi khi trang không tồn tại (tiếng Anh theo locale)", async () => {
    await expect(
      signPdfPages(
        await makePdf(1),
        { bytes: PNG_1X1, mimeType: "image/png" },
        { ...config, pageIndices: [3] },
        "en"
      )
    ).rejects.toThrow("Page 4 doesn't exist");
  });
});

describe("cropPdfPages", () => {
  it("trang xoay 90 độ: cắt đúng vùng người dùng nhìn thấy", async () => {
    const { cropPdfPages } = await import("./crop");
    const doc = await PDFDocument.create();
    doc.addPage([200, 400]).setRotation(degrees(90));
    // Nửa trái của trang đang nằm ngang (400x200) = nửa dưới của trang gốc.
    const out = await load(
      await cropPdfPages(new Uint8Array(await doc.save()).buffer, {
        xFrac: 0,
        yFracFromTop: 0,
        widthFrac: 0.5,
        heightFrac: 1,
      })
    );
    expect(out.getPage(0).getCropBox()).toEqual({ x: 0, y: 0, width: 200, height: 200 });
  });

  it("đặt CropBox theo tỉ lệ, gốc toạ độ tính từ phía trên", async () => {
    const { cropPdfPages } = await import("./crop");
    const out = await load(
      await cropPdfPages(await makePdf(2, [200, 400]), {
        xFrac: 0.1,
        yFracFromTop: 0.25,
        widthFrac: 0.5,
        heightFrac: 0.5,
      })
    );
    for (const page of out.getPages()) {
      const box = page.getCropBox();
      expect(box.x).toBeCloseTo(20);
      expect(box.width).toBeCloseTo(100);
      expect(box.height).toBeCloseTo(200);
      // 25% từ trên xuống, cao 50% → đáy cách đáy trang 400 - 100 - 200 = 100
      expect(box.y).toBeCloseTo(100);
    }
  });
});

describe("compositeWatermarkToPdf", () => {
  it("watermark chữ giữ nguyên số trang và làm file lớn hơn", async () => {
    const { compositeWatermarkToPdf } = await import("./watermarkPdf");
    const source = await makePdf(3);
    const out = await compositeWatermarkToPdf(
      source,
      {
        mode: "text",
        position: "bottom-right",
        opacity: 50,
        text: "CONFIDENTIAL",
        color: "#ff0000",
        fontSizePercent: 5,
      },
      null
    );
    expect((await load(out)).getPageCount()).toBe(3);
    expect(out.size).toBeGreaterThan(source.byteLength);
  });

  it("watermark logo nhúng ảnh PNG vào từng trang", async () => {
    const { compositeWatermarkToPdf } = await import("./watermarkPdf");
    const out = await compositeWatermarkToPdf(
      await makePdf(2),
      { mode: "logo", position: "center", opacity: 40, scalePercent: 20 },
      { bytes: PNG_1X1, mimeType: "image/png" }
    );
    expect((await load(out)).getPageCount()).toBe(2);
  });
});
