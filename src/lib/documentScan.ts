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

const DETECT_SIZE = 480;
const MAX_SOURCE_SIZE = 3200;
const EXPORT_SIZE = 2200;
const A4_RATIO = Math.SQRT2;
const A4_SHORT_PT = 595.28;
const A4_LONG_PT = 841.89;

const luminance = (data: Uint8ClampedArray, i: number) =>
  data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;

type Line = { angle: number; offset: number };
const DEGREE = Math.PI / 180;
// Đủ nhiều để các dòng chữ sát nhau không chiếm hết chỗ của mép giấy.
const MAX_LINES = 20;
const MIN_PAPER_AREA = 0.12;
// Mỗi cạnh phải thấy mép giấy trên ít nhất từng này chiều dài.
const MIN_EDGE_SUPPORT = 0.6;
const EDGE_SAMPLES = 48;

/** Độ dốc sáng/tối tại từng điểm ảnh, sau khi làm mờ nhẹ để bớt hạt. */
function gradients({ data, width, height }: Pixels) {
  const gray = new Float32Array(width * height);
  for (let i = 0; i < gray.length; i++) gray[i] = luminance(data, i * 4);
  const smooth = gray.slice();
  const gx = new Float32Array(gray.length);
  const gy = new Float32Array(gray.length);
  const each = (margin: number, run: (at: number) => void) => {
    for (let y = margin; y < height - margin; y++)
      for (let x = margin; x < width - margin; x++) run(y * width + x);
  };
  each(1, (at) => {
    let sum = 0;
    for (const row of [at - width, at, at + width])
      sum += gray[row - 1] + gray[row] + gray[row + 1];
    smooth[at] = sum / 9;
  });
  each(2, (at) => {
    gx[at] = (smooth[at + 1] - smooth[at - 1]) / 2;
    gy[at] = (smooth[at + width] - smooth[at - width]) / 2;
  });
  return { gx, gy };
}

/** Các đường thẳng rõ nhất (biến đổi Hough), chia theo hướng gần dọc và gần ngang. */
function strongLines(
  gx: Float32Array,
  gy: Float32Array,
  width: number,
  height: number,
  threshold: number
) {
  const reach = Math.ceil(Math.hypot(width, height));
  const span = reach * 2 + 1;
  const votes = new Float32Array(180 * span);
  const cos = Array.from({ length: 180 }, (_, angle) => Math.cos(angle * DEGREE));
  const sin = Array.from({ length: 180 }, (_, angle) => Math.sin(angle * DEGREE));
  for (let at = 0; at < gx.length; at++) {
    if (Math.hypot(gx[at], gy[at]) < threshold) continue;
    const x = at % width;
    const y = Math.floor(at / width);
    const direction = Math.round(Math.atan2(gy[at], gx[at]) / DEGREE);
    for (let turn = -3; turn <= 3; turn++) {
      const angle = (direction + turn + 360) % 180;
      votes[angle * span + Math.round(x * cos[angle] + y * sin[angle]) + reach]++;
    }
  }

  const pick = (matches: (angle: number) => boolean) => {
    const lines: Line[] = [];
    while (lines.length < MAX_LINES) {
      let best = 0;
      for (let angle = 0; angle < 180; angle++) {
        if (!matches(angle)) continue;
        for (let i = angle * span; i < (angle + 1) * span; i++)
          if (votes[i] > votes[best]) best = i;
      }
      if (votes[best] < Math.min(width, height) * 0.15) break;
      const angle = Math.floor(best / span);
      const offset = (best % span) - reach;
      lines.push({ angle: angle * DEGREE, offset });
      // Bỏ các đường gần trùng: cùng hướng và cắt ngang ảnh ở gần như cùng chỗ.
      for (let near = angle - 6; near <= angle + 6; near++) {
        const a = (near + 180) % 180;
        // Vòng qua 0°/180° thì khoảng cách đổi dấu.
        const sign = near < 0 || near >= 180 ? -1 : 1;
        const middle =
          sign *
          (offset +
            (width / 2) * (cos[a] * sign - cos[angle]) +
            (height / 2) * (sin[a] * sign - sin[angle]));
        const from = Math.max(0, Math.round(middle) + reach - 7);
        votes.fill(0, a * span + from, a * span + Math.min(span, from + 15));
      }
    }
    return lines;
  };
  return {
    upright: pick((angle) => angle < 45 || angle >= 135),
    level: pick((angle) => angle >= 45 && angle < 135),
  };
}

function intersect(a: Line, b: Line): Point {
  const det = Math.sin(b.angle - a.angle);
  return {
    x: (a.offset * Math.sin(b.angle) - b.offset * Math.sin(a.angle)) / det,
    y: (b.offset * Math.cos(a.angle) - a.offset * Math.cos(b.angle)) / det,
  };
}

/** Đường thẳng khớp nhất với các điểm (bình phương tối thiểu). */
function fitLine(points: Point[]): Line {
  const cx = points.reduce((sum, point) => sum + point.x, 0) / points.length;
  const cy = points.reduce((sum, point) => sum + point.y, 0) / points.length;
  let xx = 0;
  let xy = 0;
  let yy = 0;
  for (const { x, y } of points) {
    xx += (x - cx) ** 2;
    xy += (x - cx) * (y - cy);
    yy += (y - cy) ** 2;
  }
  const angle = Math.atan2(2 * xy, xx - yy) / 2 + Math.PI / 2;
  return { angle, offset: cx * Math.cos(angle) + cy * Math.sin(angle) };
}

/**
 * Tìm tờ giấy bằng bốn đường mép: bên trong sáng hơn bên ngoài dọc theo cả bốn cạnh. Không so
 * độ sáng chung nên chịu được bóng đổ và nền sáng màu. Trả về null khi không chắc.
 * shortcut: mép giấy nằm ngoài ảnh hoặc bị che nhiều thì không nhận ra, thay bằng model khi cần.
 */
export function findDocumentCorners(pixels: Pixels): Corners | null {
  const { width, height } = pixels;
  const { gx, gy } = gradients(pixels);
  const strengths = gx.map((value, at) => Math.hypot(value, gy[at])).sort();
  const strength = (part: number) => strengths[Math.floor(strengths.length * part)];
  // Chữ đậm trong giấy không được làm mất mép giấy mờ trên nền sáng, nên ngưỡng có trần; ảnh rối
  // khắp nơi (trung vị cao) thì trần cũng cao theo.
  const threshold = Math.max(
    1.5,
    Math.min(strength(0.88), Math.max(5, strength(0.5) * 2))
  );
  const { upright, level } = strongLines(gx, gy, width, height, threshold);

  /** Các điểm thấy mép giấy dọc theo cạnh from→to (phần trong tờ giấy nằm bên phải). */
  const edgePoints = (
    from: Point,
    to: Point,
    start = 0.04,
    end = 0.96,
    count = EDGE_SAMPLES
  ) => {
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    const inX = -(to.y - from.y) / length;
    const inY = (to.x - from.x) / length;
    const points: Point[] = [];
    for (let i = 0; i < count; i++) {
      const t = start + ((end - start) * i) / (count - 1);
      let best = threshold * 0.6;
      let point: Point | null = null;
      for (let shift = -2; shift <= 2; shift++) {
        const x = Math.round(from.x + (to.x - from.x) * t + inX * shift);
        const y = Math.round(from.y + (to.y - from.y) * t + inY * shift);
        if (x < 0 || y < 0 || x >= width || y >= height) continue;
        const rise = gx[y * width + x] * inX + gy[y * width + x] * inY;
        if (rise > best) {
          best = rise;
          point = { x, y };
        }
      }
      if (point) points.push(point);
    }
    return points;
  };

  const inFrame = ({ x, y }: Point) =>
    x > -0.02 * width && y > -0.02 * height && x < 1.02 * width && y < 1.02 * height;
  const middleX = (line: Line) =>
    (line.offset - (height / 2) * Math.sin(line.angle)) / Math.cos(line.angle);
  const middleY = (line: Line) =>
    (line.offset - (width / 2) * Math.cos(line.angle)) / Math.sin(line.angle);
  upright.sort((a, b) => middleX(a) - middleX(b));
  level.sort((a, b) => middleY(a) - middleY(b));

  let best: { score: number; sides: Point[][] } | null = null;
  for (const [i, left] of upright.entries())
    for (const right of upright.slice(i + 1))
      for (const [j, top] of level.entries())
        for (const bottom of level.slice(j + 1)) {
          const quad = [
            intersect(top, left),
            intersect(top, right),
            intersect(bottom, right),
            intersect(bottom, left),
          ];
          if (!quad.every(inFrame)) continue;
          // Diện tích có dấu: âm hoặc quá nhỏ nghĩa là các đường cắt chéo nhau.
          const area =
            quad.reduce((sum, point, k) => {
              const next = quad[(k + 1) % 4];
              return sum + point.x * next.y - next.x * point.y;
            }, 0) /
            2 /
            (width * height);
          if (area < MIN_PAPER_AREA) continue;
          const sides = quad.map((point, k) => edgePoints(point, quad[(k + 1) % 4]));
          const support = sides.map((points) => points.length / EDGE_SAMPLES);
          if (Math.min(...support) < MIN_EDGE_SUPPORT) continue;
          // Hai cạnh kề còn chạy tiếp ra ngoài cạnh k thì cạnh k chỉ là dòng chữ trong giấy.
          const cutShort = quad.some((point, k) => {
            const next = quad[(k + 1) % 4];
            const before = edgePoints(quad[(k + 3) % 4], point, 1.04, 1.16, 8);
            const after = edgePoints(next, quad[(k + 2) % 4], -0.16, -0.04, 8);
            return before.length >= 6 && after.length >= 6;
          });
          if (cutShort) continue;
          // Mép phải thấy được tới sát góc, nếu không cạnh đó là vân bàn nằm ngoài tờ giấy.
          const ends = quad.reduce((sum, point, k) => {
            const next = quad[(k + 1) % 4];
            return (
              sum +
              edgePoints(point, next, 0.01, 0.08, 6).length +
              edgePoints(point, next, 0.92, 0.99, 6).length
            );
          }, 0);
          // Cùng độ rõ thì chọn khung lớn, vì bảng và khung in nằm bên trong tờ giấy.
          const score =
            (support.reduce((sum, value) => sum + value, 0) / 4) ** 2 *
            Math.sqrt(area) *
            (ends / 48);
          if (!best || score > best.score) best = { score, sides };
        }
  if (!best) return null;

  const [top, right, bottom, left] = best.sides.map(fitLine);
  const clamp = (value: number) => Math.min(1, Math.max(0, value));
  return [
    intersect(top, left),
    intersect(top, right),
    intersect(bottom, right),
    intersect(bottom, left),
  ].map(({ x, y }) => ({
    x: clamp(x / (width - 1)),
    y: clamp(y / (height - 1)),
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
    ctx.imageSmoothingQuality = "high";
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
