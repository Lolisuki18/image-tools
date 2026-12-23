import { encodeCanvas } from "./imageCanvas";
import { closeDrawable, getDrawableSize, loadDrawable } from "./imageLoader";
import { orAbort } from "./async";
import { buildSearchablePdf, type PageOcrResult } from "./pdf/ocrPdf";
import { createOcrReader } from "./pdf/ocrReader";

/** Toạ độ theo tỉ lệ 0–1 của ảnh. */
export type Point = { x: number; y: number };
/** Bốn góc tờ giấy: trên-trái, trên-phải, dưới-phải, dưới-trái của kết quả. */
export type Corners = [Point, Point, Point, Point];
export type ScanMode = "clean" | "bw" | "color";
type Pixels = { data: Uint8ClampedArray; width: number; height: number };

export const FULL_FRAME: Corners = [
  { x: 0, y: 0 },
  { x: 1, y: 0 },
  { x: 1, y: 1 },
  { x: 0, y: 1 },
];

const DETECT_SIZE = 320;
const MAX_SOURCE_SIZE = 3200;
const EXPORT_SIZE = 2200;
const A4_RATIO = Math.SQRT2;
const A4_SHORT_PT = 595.28;
const A4_LONG_PT = 841.89;

const luminance = (data: Uint8ClampedArray, i: number) =>
  data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;

/** Ngưỡng tách sáng/tối tốt nhất (Otsu). */
function brightnessThreshold(gray: Uint8Array) {
  const histogram = new Array<number>(256).fill(0);
  for (const value of gray) histogram[value]++;
  const sumAll = histogram.reduce((sum, count, value) => sum + count * value, 0);
  let best = 127;
  let bestScore = -1;
  let count = 0;
  let sum = 0;
  for (let value = 0; value < 255; value++) {
    count += histogram[value];
    sum += histogram[value] * value;
    const rest = gray.length - count;
    if (count === 0 || rest === 0) continue;
    const score = count * rest * (sum / count - (sumAll - sum) / rest) ** 2;
    if (score > bestScore) {
      bestScore = score;
      best = value;
    }
  }
  return best;
}

/**
 * Tìm tờ giấy sáng trên nền tối hơn. Trả về null khi không chắc, để người dùng tự kéo góc.
 * shortcut: giấy trắng trên nền trắng không nhận ra được, thay bằng model khi cần.
 */
export function findDocumentCorners({ data, width, height }: Pixels): Corners | null {
  const gray = new Uint8Array(width * height);
  for (let i = 0; i < gray.length; i++) gray[i] = luminance(data, i * 4);
  const threshold = brightnessThreshold(gray);

  // Mảng sáng liền nhau lớn nhất.
  const seen = new Uint8Array(gray.length);
  let paper: number[] = [];
  for (let start = 0; start < gray.length; start++) {
    if (seen[start] || gray[start] <= threshold) continue;
    seen[start] = 1;
    const region = [start];
    for (let i = 0; i < region.length; i++) {
      const at = region[i];
      const x = at % width;
      const neighbours = [
        x > 0 ? at - 1 : -1,
        x < width - 1 ? at + 1 : -1,
        at - width,
        at + width,
      ];
      for (const next of neighbours) {
        if (next < 0 || next >= gray.length || seen[next] || gray[next] <= threshold)
          continue;
        seen[next] = 1;
        region.push(next);
      }
    }
    if (region.length > paper.length) paper = region;
  }
  if (paper.length < gray.length * 0.12) return null;

  const extreme = (score: (x: number, y: number) => number) => {
    let best = -Infinity;
    let point = { x: 0, y: 0 };
    for (const at of paper) {
      const x = at % width;
      const y = Math.floor(at / width);
      if (score(x, y) > best) {
        best = score(x, y);
        point = { x, y };
      }
    }
    return point;
  };
  const corners = [
    extreme((x, y) => -x - y),
    extreme((x, y) => x - y),
    extreme((x, y) => x + y),
    extreme((x, y) => y - x),
  ];

  // Tứ giác phải trùng khít với mảng sáng, nếu không đó không phải một tờ giấy.
  const area = Math.abs(
    corners.reduce((sum, point, i) => {
      const next = corners[(i + 1) % 4];
      return sum + point.x * next.y - next.x * point.y;
    }, 0) / 2
  );
  const rows = new Map<number, [number, number]>();
  for (const at of paper) {
    const x = at % width;
    const y = Math.floor(at / width);
    const row = rows.get(y);
    if (!row) rows.set(y, [x, x]);
    else if (x < row[0]) row[0] = x;
    else if (x > row[1]) row[1] = x;
  }
  let outline = 0;
  for (const [left, right] of rows.values()) outline += right - left + 1;
  if (area < gray.length * 0.12 || outline / area > 1.15 || outline / area < 0.85)
    return null;

  return corners.map(({ x, y }) => ({
    x: x / (width - 1),
    y: y / (height - 1),
  })) as Corners;
}

/** Hệ số phép chiếu đưa hình vuông đơn vị vào tứ giác `corners`. */
function projection([p0, p1, p2, p3]: Corners) {
  const dx1 = p1.x - p2.x;
  const dx2 = p3.x - p2.x;
  const dx3 = p0.x - p1.x + p2.x - p3.x;
  const dy1 = p1.y - p2.y;
  const dy2 = p3.y - p2.y;
  const dy3 = p0.y - p1.y + p2.y - p3.y;
  const det = dx1 * dy2 - dx2 * dy1 || 1e-9;
  const g = (dx3 * dy2 - dx2 * dy3) / det;
  const h = (dx1 * dy3 - dx3 * dy1) / det;
  return (u: number, v: number): Point => {
    const w = g * u + h * v + 1;
    return {
      x: ((p1.x - p0.x + g * p1.x) * u + (p3.x - p0.x + h * p3.x) * v + p0.x) / w,
      y: ((p1.y - p0.y + g * p1.y) * u + (p3.y - p0.y + h * p3.y) * v + p0.y) / w,
    };
  };
}

/** Nắn vùng trong bốn góc thành hình chữ nhật thẳng. */
export function straighten(source: Pixels, corners: Corners, maxSize: number): Pixels {
  const distance = (a: Point, b: Point) =>
    Math.hypot((a.x - b.x) * source.width, (a.y - b.y) * source.height);
  const [p0, p1, p2, p3] = corners;
  let w = Math.max(distance(p0, p1), distance(p3, p2), 1);
  let h = Math.max(distance(p0, p3), distance(p1, p2), 1);
  // Chụp nghiêng làm lệch tỉ lệ một chút: gần khổ A4 thì đưa về đúng A4.
  if (Math.abs(h / w / A4_RATIO - 1) < 0.1) h = w * A4_RATIO;
  else if (Math.abs(w / h / A4_RATIO - 1) < 0.1) w = h * A4_RATIO;
  const scale = Math.min(1, maxSize / Math.max(w, h));
  const width = Math.max(1, Math.round(w * scale));
  const height = Math.max(1, Math.round(h * scale));

  const project = projection(corners);
  const output = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const point = project((x + 0.5) / width, (y + 0.5) / height);
      const sx = Math.min(source.width - 1, Math.max(0, point.x * source.width - 0.5));
      const sy = Math.min(source.height - 1, Math.max(0, point.y * source.height - 0.5));
      const x0 = Math.floor(sx);
      const y0 = Math.floor(sy);
      const fx = sx - x0;
      const fy = sy - y0;
      const i00 = (y0 * source.width + x0) * 4;
      const i10 = x0 + 1 < source.width ? i00 + 4 : i00;
      const down = y0 + 1 < source.height ? source.width * 4 : 0;
      const to = (y * width + x) * 4;
      for (let channel = 0; channel < 3; channel++) {
        const top =
          source.data[i00 + channel] * (1 - fx) + source.data[i10 + channel] * fx;
        const bottom =
          source.data[i00 + down + channel] * (1 - fx) +
          source.data[i10 + down + channel] * fx;
        output[to + channel] = top * (1 - fy) + bottom * fy;
      }
      output[to + 3] = 255;
    }
  }
  return { data: output, width, height };
}

/** Khử bóng và nền xám để chữ rõ trên nền trắng. Sửa trực tiếp trên `pixels`. */
export function enhanceDocument({ data, width, height }: Pixels, mode: ScanMode) {
  if (mode === "color") return;
  const cell = Math.max(8, Math.round(Math.max(width, height) / 40));
  const cols = Math.ceil(width / cell);
  const rows = Math.ceil(height / cell);
  // Độ sáng của giấy ở từng ô: lấy mức sáng cao trong ô, bỏ qua nét chữ.
  const paper = new Float32Array(cols * rows);
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const values: number[] = [];
      for (let y = row * cell; y < Math.min(height, (row + 1) * cell); y += 2)
        for (let x = col * cell; x < Math.min(width, (col + 1) * cell); x += 2)
          values.push(luminance(data, (y * width + x) * 4));
      values.sort((a, b) => a - b);
      paper[row * cols + col] = values[Math.floor(values.length * 0.85)];
    }
  }
  // Ô nằm trọn trong mảng tối (ảnh, con dấu) mượn độ sáng của giấy xung quanh.
  const light = paper.map((_, i) => {
    let max = 0;
    let sum = 0;
    let count = 0;
    const col = i % cols;
    const row = Math.floor(i / cols);
    for (let y = Math.max(0, row - 1); y <= Math.min(rows - 1, row + 1); y++)
      for (let x = Math.max(0, col - 1); x <= Math.min(cols - 1, col + 1); x++) {
        max = Math.max(max, paper[y * cols + x]);
        sum += paper[y * cols + x];
        count++;
      }
    return Math.max(60, (max + sum / count) / 2);
  });

  const [black, white] = mode === "bw" ? [0.5, 0.78] : [0.12, 0.92];
  for (let y = 0; y < height; y++) {
    const gy = Math.min(rows - 1, Math.max(0, (y + 0.5) / cell - 0.5));
    const y0 = Math.floor(gy);
    const y1 = Math.min(rows - 1, y0 + 1);
    for (let x = 0; x < width; x++) {
      const gx = Math.min(cols - 1, Math.max(0, (x + 0.5) / cell - 0.5));
      const x0 = Math.floor(gx);
      const x1 = Math.min(cols - 1, x0 + 1);
      const top =
        light[y0 * cols + x0] * (x0 + 1 - gx) + light[y0 * cols + x1] * (gx - x0);
      const bottom =
        light[y1 * cols + x0] * (x0 + 1 - gx) + light[y1 * cols + x1] * (gx - x0);
      const base = top * (y0 + 1 - gy) + bottom * (gy - y0);
      const level = (value: number) => ((value / base - black) / (white - black)) * 255;
      const i = (y * width + x) * 4;
      if (mode === "bw") data[i] = data[i + 1] = data[i + 2] = level(luminance(data, i));
      else
        for (let channel = 0; channel < 3; channel++)
          data[i + channel] = level(data[i + channel]);
    }
  }
}

async function readPixels(file: File, maxSize: number): Promise<ImageData> {
  const drawable = await loadDrawable(file);
  try {
    const { width, height } = getDrawableSize(drawable);
    const scale = Math.min(1, maxSize / Math.max(width, height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(drawable, 0, 0, canvas.width, canvas.height);
    return ctx.getImageData(0, 0, canvas.width, canvas.height);
  } finally {
    closeDrawable(drawable);
  }
}

export async function detectDocument(file: File) {
  return findDocumentCorners(await readPixels(file, DETECT_SIZE));
}

export async function renderScan(
  file: File,
  corners: Corners,
  mode: ScanMode,
  maxSize = EXPORT_SIZE
) {
  const source = await readPixels(file, Math.min(MAX_SOURCE_SIZE, maxSize * 1.5));
  const page = straighten(source, corners, maxSize);
  enhanceDocument(page, mode);
  const canvas = document.createElement("canvas");
  canvas.width = page.width;
  canvas.height = page.height;
  canvas
    .getContext("2d")!
    .putImageData(
      new ImageData(new Uint8ClampedArray(page.data), page.width, page.height),
      0,
      0
    );
  return canvas;
}

/** Ghép các trang đã nắn thành PDF, bề ngang bằng khổ A4. */
export async function createScanPdf(
  pages: { file: File; corners: Corners }[],
  mode: ScanMode,
  searchable: boolean,
  onProgress: (done: number) => void,
  signal: AbortSignal
): Promise<Blob> {
  const { PDFDocument } = await import("pdf-lib");
  const doc = await PDFDocument.create();
  const opening = searchable ? createOcrReader() : null;
  const pagesWords: PageOcrResult[] = [];
  try {
    const reader = opening && (await orAbort(opening, signal));
    for (const [index, { file, corners }] of pages.entries()) {
      const canvas = await orAbort(renderScan(file, corners, mode), signal);
      const jpeg = await encodeCanvas(canvas, "jpeg", 85);
      const image = await doc.embedJpg(await jpeg.arrayBuffer());
      const width = canvas.width > canvas.height ? A4_LONG_PT : A4_SHORT_PT;
      const height = (width * canvas.height) / canvas.width;
      doc.addPage([width, height]).drawImage(image, { x: 0, y: 0, width, height });
      if (reader)
        pagesWords.push({
          pageIndex: index,
          scale: canvas.width / width,
          words: (await orAbort(reader.readLines(canvas), signal)).flat(),
        });
      onProgress(index + 1);
    }
  } finally {
    // Đóng cả khi bộ đọc còn đang tải dở lúc bấm dừng.
    opening?.then(
      (reader) => reader.close(),
      () => {}
    );
  }
  const bytes = new Uint8Array(await doc.save());
  return searchable
    ? buildSearchablePdf(bytes.buffer, pagesWords)
    : new Blob([bytes], { type: "application/pdf" });
}
