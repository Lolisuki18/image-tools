import { loadPdfDocument } from "./thumbnail";
import type { PDFPageProxy } from "pdfjs-dist";
import type { Locale } from "@/hooks/useLocale";

type Line = { text: string; fontSize: number };

const BULLET_RE = /^([•\-*]|\d+[.)])\s+/;

function isBulletLine(text: string): boolean {
  return BULLET_RE.test(text.trim());
}

function stripBulletPrefix(text: string): string {
  return text.trim().replace(BULLET_RE, "");
}

async function extractPageLines(page: PDFPageProxy): Promise<Line[]> {
  const content = await page.getTextContent();
  const lines: Line[] = [];
  let buffer = "";
  let maxHeight = 0;

  for (const item of content.items) {
    // TextMarkedContent (không có `str`) không mang nội dung văn bản — bỏ qua.
    if (!("str" in item)) continue;
    if (item.str.length > 0) {
      buffer += item.str;
      maxHeight = Math.max(maxHeight, item.height);
    }
    if (item.hasEOL) {
      if (buffer.trim()) lines.push({ text: buffer.trim(), fontSize: maxHeight });
      buffer = "";
      maxHeight = 0;
    }
  }
  if (buffer.trim()) lines.push({ text: buffer.trim(), fontSize: maxHeight });

  return lines;
}

/**
 * Trích văn bản PDF ra Markdown bằng heuristic (cỡ chữ tương đối để đoán
 * heading, tiền tố "•"/"-"/"1." để đoán danh sách) — KHÔNG phải parser layout
 * thật, nên độ chính xác phụ thuộc nhiều vào cấu trúc file gốc. Bảng biểu,
 * layout nhiều cột, hoặc PDF dạng ảnh scan (không có text layer) đều là điểm
 * yếu đã biết — xem banner cảnh báo ở PdfToMarkdownTool.
 */
export async function pdfToMarkdown(
  fileBytes: ArrayBuffer,
  fileName: string,
  locale: Locale = "vi"
): Promise<string> {
  const { doc, destroy } = await loadPdfDocument(fileBytes, fileName, locale);
  try {
    const allLines: Line[] = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const lines = await extractPageLines(page);
      allLines.push(...lines);
    }

    if (allLines.length === 0) {
      return locale === "en"
        ? "_No extractable text was found in this PDF — it may be a scanned image. Try the OCR PDF tool instead._"
        : "_Không tìm thấy văn bản có thể trích xuất trong file PDF này — có thể đây là bản scan dạng ảnh. Hãy thử công cụ OCR PDF thay thế._";
    }

    const sizes = allLines.map((l) => l.fontSize).filter((s) => s > 0).sort((a, b) => a - b);
    const median = sizes.length > 0 ? sizes[Math.floor(sizes.length / 2)] : 10;

    const blocks: string[] = [];
    let paragraph = "";
    const flushParagraph = () => {
      if (paragraph.trim()) blocks.push(paragraph.trim());
      paragraph = "";
    };

    for (const line of allLines) {
      if (isBulletLine(line.text)) {
        flushParagraph();
        blocks.push(`- ${stripBulletPrefix(line.text)}`);
      } else if (line.fontSize >= median * 1.6) {
        flushParagraph();
        blocks.push(`# ${line.text}`);
      } else if (line.fontSize >= median * 1.25) {
        flushParagraph();
        blocks.push(`## ${line.text}`);
      } else {
        paragraph += (paragraph ? " " : "") + line.text;
      }
    }
    flushParagraph();

    return blocks.join("\n\n");
  } finally {
    await destroy();
  }
}
