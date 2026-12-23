import type { PDFPageProxy } from "pdfjs-dist";
import type { Locale } from "@/lib/localePath";
import { rasterPdfPageForOcr } from "./ocrPdf";
import type { RedactBox } from "./redactPdf";
import { loadPdfDocument } from "./thumbnail";

const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;
// 9–19 chữ số (CCCD, điện thoại, tài khoản, thẻ), cho phép ngăn cách từng nhóm.
const LONG_NUMBER = /(?<![\d.,])\+?\d(?:[ .-]?\d){8,18}(?!\d)/g;
const MONEY = /^[1-9]\d{0,2}(?:[.,]\d{3})+$/;
// Số ngắn hơn, hoặc có chữ cái đầu như hộ chiếu, chỉ tính khi đứng sau từ khoá.
const LABELLED_NUMBER =
  /(?:stk|tài khoản|account|a\/c|cccd|cmnd|cmt|căn cước|hộ chiếu|passport)[^\d\n]{0,20}?([A-Z]?\d(?:[ .-]?\d){5,18})(?!\d)/giu;

export type TextRange = { start: number; end: number };

/** Vị trí email, số giấy tờ, điện thoại, tài khoản trong một đoạn chữ. */
export function findSensitiveRanges(text: string): TextRange[] {
  const ranges: TextRange[] = [];
  const add = (start: number, value: string) => {
    const end = start + value.length;
    if (!ranges.some((range) => start < range.end && end > range.start))
      ranges.push({ start, end });
  };
  for (const match of text.matchAll(EMAIL)) add(match.index, match[0]);
  for (const match of text.matchAll(LONG_NUMBER)) {
    if (!MONEY.test(match[0])) add(match.index, match[0]);
  }
  for (const match of text.matchAll(LABELLED_NUMBER)) {
    add(match.index + match[0].length - match[1].length, match[1]);
  }
  return ranges.sort((a, b) => a.start - b.start);
}

/** Một mẩu chữ trên trang; `box` trả về vùng của các ký tự [from, to), theo tỉ lệ trang. */
type Run = { text: string; box: (from: number, to: number) => RedactBox };

export function boxesForRuns(runs: Run[]): RedactBox[] {
  return findSensitiveRanges(runs.map((run) => run.text).join("")).map((range) => {
    const parts: RedactBox[] = [];
    let offset = 0;
    for (const run of runs) {
      const from = Math.max(0, range.start - offset);
      const to = Math.min(run.text.length, range.end - offset);
      if (from < to) parts.push(run.box(from, to));
      offset += run.text.length;
    }
    const x = Math.min(...parts.map((part) => part.x));
    const y = Math.min(...parts.map((part) => part.y));
    return {
      x,
      y,
      width: Math.max(...parts.map((part) => part.x + part.width)) - x,
      height: Math.max(...parts.map((part) => part.y + part.height)) - y,
    };
  });
}

async function readTextLines(page: PDFPageProxy): Promise<Run[][]> {
  const { items, styles } = await page.getTextContent();
  const viewport = page.getViewport({ scale: 1 });
  const ctx = new OffscreenCanvas(1, 1).getContext("2d")!;
  const lines: Run[][] = [[]];
  let baseline: { y: number; x: number } | null = null;

  for (const item of items) {
    if (!("str" in item)) continue;
    const [a, b, c, d, e, f] = item.transform as number[];
    const size = Math.hypot(c, d) || item.height || 1;
    const length = Math.hypot(a, b) || 1;
    const along = [a / length, b / length];
    const up = [c / size, d / size];
    // Khoảng cách vuông góc với dòng chữ: lệch nhiều nghĩa là đã sang dòng khác.
    if (
      baseline &&
      Math.abs((e - baseline.x) * up[0] + (f - baseline.y) * up[1]) > size / 2
    )
      lines.push([]);
    baseline = { x: e, y: f };

    ctx.font = `100px ${styles[item.fontName]?.fontFamily ?? "sans-serif"}`;
    const total = ctx.measureText(item.str).width || 1;
    lines[lines.length - 1].push({
      text: item.str,
      box: (from, to) => {
        // Vị trí ký tự được ước lượng theo font gần giống nên nới thêm hai đầu.
        const ratio = (end: number) =>
          (ctx.measureText(item.str.slice(0, end)).width / total) * item.width;
        const left = (from === 0 ? 0 : ratio(from)) - size * 0.3;
        const right = (to === item.str.length ? item.width : ratio(to)) + size * 0.3;
        const corners = [left, right].flatMap((x) =>
          [-0.3, 1].map((y) =>
            viewport.convertToViewportPoint(
              e + along[0] * x + up[0] * y * size,
              f + along[1] * x + up[1] * y * size
            )
          )
        );
        return toBox(
          corners.map(([x]) => x / viewport.width),
          corners.map(([, y]) => y / viewport.height)
        );
      },
    });
    if (item.hasEOL) lines.push([]);
  }
  return lines;
}

function toBox(xs: number[], ys: number[]): RedactBox {
  const clamp = (value: number) => Math.min(1, Math.max(0, value));
  const x = clamp(Math.min(...xs));
  const y = clamp(Math.min(...ys));
  return {
    x,
    y,
    width: clamp(Math.max(...xs)) - x,
    height: clamp(Math.max(...ys)) - y,
  };
}

type OcrWord = { text: string; bbox: { x0: number; y0: number; x1: number; y1: number } };

async function createOcrReader() {
  const { createWorker } = await import("tesseract.js");
  const asset = (path: string) => `${window.location.origin}/tesseract/${path}`;
  const worker = await createWorker("vie", undefined, {
    workerPath: asset("worker.min.js"),
    corePath: asset("core"),
    langPath: asset("lang-data"),
  });
  return {
    close: () => worker.terminate(),
    read: async (page: PDFPageProxy): Promise<Run[][]> => {
      const { canvas } = await rasterPdfPageForOcr(page);
      const { data } = await worker.recognize(canvas, {}, { blocks: true });
      const lines = (data.blocks ?? []).flatMap((block) =>
        block.paragraphs.flatMap((paragraph) => paragraph.lines)
      );
      return lines.map((line) =>
        (line.words as OcrWord[]).flatMap(({ text, bbox }) => {
          const pad = (bbox.y1 - bbox.y0) * 0.15;
          const box = toBox(
            [(bbox.x0 - pad) / canvas.width, (bbox.x1 + pad) / canvas.width],
            [(bbox.y0 - pad) / canvas.height, (bbox.y1 + pad) / canvas.height]
          );
          return [
            { text, box: () => box },
            { text: " ", box: () => box },
          ];
        })
      );
    },
  };
}

const MIN_TEXT_LENGTH = 20;

/** Đề xuất vùng cần che trên mọi trang. Trang scan (không có lớp chữ) được đọc bằng OCR. */
export async function findSensitiveBoxes(
  bytes: ArrayBuffer,
  fileName: string,
  onProgress: (done: number, total: number) => void,
  locale: Locale
): Promise<Record<number, RedactBox[]>> {
  const loaded = await loadPdfDocument(bytes, fileName, locale);
  let ocr: Awaited<ReturnType<typeof createOcrReader>> | null = null;
  try {
    const result: Record<number, RedactBox[]> = {};
    const total = loaded.doc.numPages;
    for (let index = 0; index < total; index++) {
      const page = await loaded.doc.getPage(index + 1);
      let lines = await readTextLines(page);
      const length = lines.flat().reduce((sum, run) => sum + run.text.trim().length, 0);
      if (length < MIN_TEXT_LENGTH) {
        ocr ??= await createOcrReader();
        lines = [...lines, ...(await ocr.read(page))];
      }
      result[index] = lines.flatMap(boxesForRuns);
      onProgress(index + 1, total);
    }
    return result;
  } finally {
    await ocr?.close();
    await loaded.destroy();
  }
}
