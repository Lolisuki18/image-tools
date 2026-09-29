import type { PDFPageProxy } from "pdfjs-dist";
import type { Locale } from "@/hooks/useLocale";

export type OcrPdfWord = { text: string; x0: number; y0: number; x1: number; y1: number };

export type PageOcrResult = { pageIndex: number; scale: number; words: OcrPdfWord[] };

const OCR_RASTER_MAX_DIMENSION = 1800;

const FONT_URL = "/fonts/NotoSans-Regular.ttf";

export async function rasterPdfPageForOcr(
  page: PDFPageProxy,
  maxDimension: number = OCR_RASTER_MAX_DIMENSION
): Promise<{ canvas: HTMLCanvasElement; scale: number }> {
  const unscaledViewport = page.getViewport({ scale: 1, rotation: 0 });
  const scale = maxDimension / Math.max(unscaledViewport.width, unscaledViewport.height);
  const viewport = page.getViewport({ scale, rotation: 0 });

  const canvas = new OffscreenCanvas(viewport.width, viewport.height);
  const renderTask = page.render({
    canvas: canvas as unknown as HTMLCanvasElement,
    viewport,
    intent: "print",
  });
  await renderTask.promise;

  return { canvas: canvas as unknown as HTMLCanvasElement, scale };
}

export async function buildSearchablePdf(
  fileBytes: ArrayBuffer,
  pagesWords: PageOcrResult[],
  locale: Locale = "vi"
): Promise<Blob> {
  const [{ PDFDocument }, fontkitModule, fontBytes] = await Promise.all([
    import("pdf-lib"),
    import("@pdf-lib/fontkit"),
    fetch(`${window.location.origin}${FONT_URL}`).then((res) => {
      if (!res.ok) {
        throw new Error(
          locale === "en"
            ? "Couldn't load the font needed to embed the text layer"
            : "Không thể tải font cần thiết để nhúng lớp văn bản"
        );
      }
      return res.arrayBuffer();
    }),
  ]);

  const doc = await PDFDocument.load(fileBytes);
  doc.registerFontkit(fontkitModule.default);
  const font = await doc.embedFont(fontBytes, { subset: true });
  const pages = doc.getPages();

  for (const { pageIndex, scale, words } of pagesWords) {
    const page = pages[pageIndex];
    if (!page) continue;
    const { height } = page.getSize();

    for (const word of words) {
      const text = word.text.trim();
      if (!text) continue;
      const widthPx = word.x1 - word.x0;
      const heightPx = word.y1 - word.y0;
      if (widthPx <= 0 || heightPx <= 0) continue;

      const fontSize = heightPx / scale;
      const x = word.x0 / scale;
      const y = height - word.y1 / scale; // PDF gốc dưới-trái, bbox tesseract gốc trên-trái

      try {
        page.drawText(text, { x, y, size: fontSize, font, opacity: 0 });
      } catch {}
    }
  }

  const bytes = await doc.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}
