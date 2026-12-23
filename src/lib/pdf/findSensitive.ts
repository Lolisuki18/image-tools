import type { PDFPageProxy } from "pdfjs-dist";
import type { Locale } from "@/lib/localePath";
import { orAbort } from "@/lib/async";
import { normalizeVietnamese } from "@/lib/textSearch";
import { rasterPdfPageForOcr } from "./ocrPdf";
import { createOcrReader } from "./ocrReader";
import type { RedactBox } from "./redactPdf";
import { loadPdfDocument } from "./thumbnail";

const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;
// OCR hay đọc "@" thành "(@", "(@)", "(9", "(Đ" hoặc chỉ "(".
const MISREAD_EMAIL = /[\w.+-]+\(\S{0,3}?[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}/gi;
// Sau nhãn "Email:" thì che cả khi "@" sai hẳn hoặc dấu "_" bị đọc thành khoảng trắng.
const LABELLED_EMAIL = /mail[^\S\n]*:[^\S\n]*(\S+(?: \S+)?\.[a-z]{2,})/gi;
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
  for (const match of text.matchAll(LABELLED_EMAIL)) {
    add(match.index + match[0].length - match[1].length, match[1]);
  }
  for (const match of text.matchAll(EMAIL)) add(match.index, match[0]);
  for (const match of text.matchAll(MISREAD_EMAIL)) add(match.index, match[0]);
  for (const match of text.matchAll(LONG_NUMBER)) {
    if (!MONEY.test(match[0])) add(match.index, match[0]);
  }
  for (const match of text.matchAll(LABELLED_NUMBER)) {
    add(match.index + match[0].length - match[1].length, match[1]);
  }
  return ranges.sort((a, b) => a.start - b.start);
}

/** Chỉ giữ chữ và số, bỏ dấu; `at` là vị trí gốc của từng ký tự còn lại. */
function lettersOf(text: string) {
  let letters = "";
  const at: number[] = [];
  let index = 0;
  for (const char of text) {
    for (const letter of normalizeVietnamese(char).match(/[\p{L}\p{N}]/gu) ?? []) {
      letters += letter;
      for (let i = 0; i < letter.length; i++) at.push(index);
    }
    index += char.length;
  }
  return { letters, at };
}

export const isSearchable = (keyword: string) => lettersOf(keyword).letters.length > 1;

/**
 * Mọi chỗ có `keyword`, tính theo cả từ. Bỏ qua hoa thường, dấu, dấu câu và chỗ xuống dòng,
 * vì OCR hay đọc sai dấu và địa chỉ thường bị ngắt thành hai dòng.
 */
export function findKeywordRanges(text: string, keyword: string): TextRange[] {
  const wanted = lettersOf(keyword).letters;
  if (!wanted) return [];
  const { letters, at } = lettersOf(text);
  const ranges: TextRange[] = [];
  let found = letters.indexOf(wanted);
  while (found >= 0) {
    const start = at[found];
    const last = at[found + wanted.length - 1];
    const end = last + /^[^]\p{M}*/u.exec(text.slice(last))![0].length;
    const wholeWord =
      !/[\p{L}\p{N}\p{M}]$/u.test(text.slice(Math.max(0, start - 2), start)) &&
      !/^[\p{L}\p{N}]/u.test(text.slice(end, end + 2));
    if (wholeWord) ranges.push({ start, end });
    found = letters.indexOf(wanted, found + (wholeWord ? wanted.length : 1));
  }
  return ranges;
}

/** Gộp kết quả của nhiều cụm; cụm nào có mặt thì được thêm vào `seen`. */
export function findKeywordsRanges(
  text: string,
  keywords: string[],
  seen: Set<string>
): TextRange[] {
  const ranges = keywords.flatMap((keyword) => {
    const found = findKeywordRanges(text, keyword);
    if (found.length > 0) seen.add(keyword);
    return found;
  });
  ranges.sort((a, b) => a.start - b.start);
  const merged: TextRange[] = [];
  for (const range of ranges) {
    const last = merged.at(-1);
    if (last && range.start < last.end) last.end = Math.max(last.end, range.end);
    else merged.push({ ...range });
  }
  return merged;
}

/** Một mẩu chữ trên trang; `box` trả về vùng của các ký tự [from, to), theo tỉ lệ trang. */
type Run = { text: string; box: (from: number, to: number) => RedactBox };

/** Vùng của các đoạn tìm thấy; đoạn nằm trên nhiều dòng thì mỗi dòng một vùng. */
export function boxesForLines(
  lines: Run[][],
  find: (text: string) => TextRange[]
): RedactBox[] {
  const ranges = find(
    lines.map((runs) => runs.map((run) => run.text).join("")).join("\n")
  );
  const boxes: RedactBox[] = [];
  let lineStart = 0;
  for (const runs of lines) {
    for (const range of ranges) {
      const parts: RedactBox[] = [];
      let offset = lineStart;
      for (const run of runs) {
        const from = Math.max(0, range.start - offset);
        const to = Math.min(run.text.length, range.end - offset);
        if (run.text.slice(from, Math.max(from, to)).trim())
          parts.push(run.box(from, to));
        offset += run.text.length;
      }
      if (parts.length === 0) continue;
      const x = Math.min(...parts.map((part) => part.x));
      const y = Math.min(...parts.map((part) => part.y));
      boxes.push({
        x,
        y,
        width: Math.max(...parts.map((part) => part.x + part.width)) - x,
        height: Math.max(...parts.map((part) => part.y + part.height)) - y,
      });
    }
    lineStart += runs.reduce((sum, run) => sum + run.text.length, 0) + 1;
  }
  return boxes;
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

    const font = `100px ${styles[item.fontName]?.fontFamily ?? "sans-serif"}`;
    lines[lines.length - 1].push({
      text: item.str,
      box: (from, to) => {
        ctx.font = font;
        const total = ctx.measureText(item.str).width || 1;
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

const MIN_TEXT_LENGTH = 20;
// Chữ trên ảnh giấy tờ nhỏ hơn chữ của trang nên cần dựng trang nét hơn.
const IMAGE_RASTER_SIZE = 3000;
// Bỏ qua biểu tượng, con dấu nhỏ: ảnh CCCD cỡ thật chiếm khoảng 7% trang A4.
const MIN_IMAGE_AREA = 0.015;

type OcrReader = Awaited<ReturnType<typeof createOcrReader>>;
/** `images` là chữ trong các ảnh chèn trên trang; null khi chưa đọc. */
type PageText = { lines: Run[][]; images: Run[][] | null };

/** Đọc chữ trong một phần của trang đã dựng thành ảnh. */
async function readRegion(ocr: OcrReader, canvas: HTMLCanvasElement, region: RedactBox) {
  const left = Math.floor(region.x * canvas.width);
  const top = Math.floor(region.y * canvas.height);
  const width = Math.ceil(region.width * canvas.width);
  const height = Math.ceil(region.height * canvas.height);
  const part = new OffscreenCanvas(width, height);
  part.getContext("2d")!.drawImage(canvas, -left, -top);

  const lines = await ocr.readLines(part as unknown as HTMLCanvasElement);
  return lines.map((words) =>
    words.flatMap((word): Run[] => {
      const pad = (word.y1 - word.y0) * 0.15;
      const box = toBox(
        [word.x0 - pad, word.x1 + pad].map((x) => (left + x) / canvas.width),
        [word.y0 - pad, word.y1 + pad].map((y) => (top + y) / canvas.height)
      );
      return [
        { text: word.text, box: () => box },
        { text: " ", box: () => box },
      ];
    })
  );
}

async function readPage(
  page: PDFPageProxy,
  getOcr: () => Promise<OcrReader>
): Promise<PageText> {
  const lines = await readTextLines(page);
  const length = lines.flat().reduce((sum, run) => sum + run.text.trim().length, 0);
  if (length >= MIN_TEXT_LENGTH) return { lines, images: null };

  // Trang scan (không có lớp chữ) được đọc cả trang bằng OCR.
  const ocr = await getOcr();
  const { canvas } = await rasterPdfPageForOcr(page);
  const scanned = await readRegion(ocr, canvas, { x: 0, y: 0, width: 1, height: 1 });
  return { lines: [...lines, ...scanned], images: [] };
}

async function readPageImages(
  page: PDFPageProxy,
  textLines: Run[][],
  getOcr: () => Promise<OcrReader>
): Promise<Run[][]> {
  const { canvas } = await rasterPdfPageForOcr(page, IMAGE_RASTER_SIZE, true);
  // Mỗi ảnh là 3 góc (x, y) theo tỉ lệ trang; góc thứ tư suy ra từ hình bình hành.
  const corners: ArrayLike<number> = page.imageCoordinates ?? [];
  const textBoxes = textLines
    .flat()
    .filter((run) => run.text.trim())
    .map((run) => run.box(0, run.text.length));
  const isTextLayer = ({ x, y, width, height }: RedactBox) => {
    const [cx, cy] = [x + width / 2, y + height / 2];
    return textBoxes.some(
      (box) =>
        cx > box.x && cx < box.x + box.width && cy > box.y && cy < box.y + box.height
    );
  };

  const result: Run[][] = [];
  for (let i = 0; i + 5 < corners.length; i += 6) {
    const [x1, y1, x2, y2, x3, y3] = Array.from({ length: 6 }, (_, k) => corners[i + k]);
    const region = toBox([x1, x2, x3, x2 + x3 - x1], [y1, y2, y3, y2 + y3 - y1]);
    if (region.width * region.height < MIN_IMAGE_AREA) continue;
    const lines = await readRegion(await getOcr(), canvas, region);
    // Chữ đã có trong lớp chữ thì bỏ, để không đánh dấu hai lần.
    result.push(
      ...lines.map((runs) => runs.filter((run) => !isTextLayer(run.box(0, 1))))
    );
  }
  return result;
}

// Chữ đã đọc của từng file, để tìm lần nữa không phải OCR lại.
const readPages = new WeakMap<ArrayBuffer, Map<number, PageText>>();

/**
 * Đề xuất vùng cần che trên mọi trang. Dừng giữa chừng qua `signal` thì vẫn trả về phần đã
 * tìm được, kèm các trang chưa đọc. `withImages`: đọc cả ảnh chèn trên trang có chữ.
 */
export async function findTextBoxes(
  file: { bytes: ArrayBuffer; name: string },
  find: (text: string) => TextRange[],
  withImages: boolean,
  onProgress: (done: number, total: number) => void,
  signal: AbortSignal,
  locale: Locale
): Promise<{ boxes: Record<number, RedactBox[]>; unread: number[] }> {
  const cache = readPages.get(file.bytes) ?? new Map<number, PageText>();
  readPages.set(file.bytes, cache);
  const loaded = await loadPdfDocument(file.bytes, file.name, locale);
  let ocr: Promise<OcrReader> | null = null;
  const getOcr = () => (ocr ??= createOcrReader());
  const read = async (index: number) => {
    const page = await loaded.doc.getPage(index + 1);
    const text = cache.get(index) ?? (await readPage(page, getOcr));
    if (withImages) text.images ??= await readPageImages(page, text.lines, getOcr);
    return text;
  };
  const total = loaded.doc.numPages;
  const boxes: Record<number, RedactBox[]> = {};
  try {
    for (let index = 0; index < total && !signal.aborted; index++) {
      // Không đợi trang đang OCR xong mới dừng, vì một trang có thể mất nhiều giây.
      const text = await orAbort(read(index), signal);
      cache.set(index, text);
      const lines = withImages ? [...text.lines, ...(text.images ?? [])] : text.lines;
      boxes[index] = boxesForLines(lines, find);
      onProgress(index + 1, total);
    }
  } catch (error) {
    if (!signal.aborted) throw error;
  } finally {
    // Đóng cả khi bộ đọc còn đang tải dở lúc bấm dừng.
    (ocr as Promise<OcrReader> | null)?.then(
      (reader) => reader.close(),
      () => {}
    );
    await loaded.destroy();
  }
  return {
    boxes,
    unread: Array.from({ length: total }, (_, i) => i).filter((i) => !(i in boxes)),
  };
}
