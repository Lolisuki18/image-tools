import type { PDFDocument, PDFFont, PDFPage } from "pdf-lib";
import type { Locale } from "@/lib/localePath";
import { embedNotoSans } from "./font";
import { getVisualPage } from "./visualPage";

export type TextItem = {
  id: string;
  pageIndex: number;
  /** Góc trên-trái, tỉ lệ 0–1 của trang như người dùng nhìn thấy. */
  x: number;
  y: number;
  text: string;
  /** Cỡ chữ theo point. */
  size: number;
  color: string;
};

export type FormValue = string | boolean;

type FieldBox = {
  pageIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
};

export type FormField = {
  name: string;
  kind: "text" | "checkbox" | "select" | "radio";
  value: FormValue;
  multiline: boolean;
  maxLength?: number;
  options: string[];
  /** Mỗi field có thể hiện ở nhiều chỗ; với radio, ô thứ i ứng với `options[i]`. */
  boxes: FieldBox[];
};

export type PdfFormInfo = {
  pages: { width: number; height: number }[];
  fields: FormField[];
};

// Khoảng cách từ mép trên của dòng chữ tới đường chân chữ, theo cỡ chữ (khớp ô nhập trên web).
const BASELINE = 0.97;
export const LINE_HEIGHT = 1.2;

export async function readPdfForm(bytes: ArrayBuffer): Promise<PdfFormInfo> {
  const { PDFCheckBox, PDFDict, PDFDocument, PDFDropdown, PDFRadioGroup, PDFTextField } =
    await import("pdf-lib");
  const doc = await PDFDocument.load(bytes);
  const pages = doc.getPages();
  const visuals = pages.map(getVisualPage);

  // Widget không phải lúc nào cũng ghi trang của nó → tìm ngược từ danh sách chú thích của trang.
  const pageOfWidget = new Map<unknown, number>();
  pages.forEach((page, pageIndex) => {
    const annots = page.node.Annots();
    for (let i = 0; i < (annots?.size() ?? 0); i++) {
      const dict = annots?.lookup(i);
      if (dict instanceof PDFDict) pageOfWidget.set(dict, pageIndex);
    }
  });

  const fields: FormField[] = [];
  for (const field of doc.getForm().getFields()) {
    if (field.isReadOnly()) continue;
    const widgets = field.acroField.getWidgets();
    const boxes = widgets.flatMap((widget) => {
      const pageIndex = pageOfWidget.get(widget.dict);
      if (pageIndex === undefined) return [];
      const rect = widget.getRectangle();
      const { width, height, toVisual } = visuals[pageIndex];
      const a = toVisual(rect.x, rect.y);
      const b = toVisual(rect.x + rect.width, rect.y + rect.height);
      return [
        {
          pageIndex,
          x: Math.min(a.x, b.x) / width,
          y: 1 - Math.max(a.y, b.y) / height,
          width: Math.abs(a.x - b.x) / width,
          height: Math.abs(a.y - b.y) / height,
        },
      ];
    });
    if (boxes.length === 0) continue;

    const base = { name: field.getName(), multiline: false, options: [], boxes };
    if (field instanceof PDFTextField) {
      // getText() ném lỗi với field rich text, loại đó để nguyên không cho sửa.
      if (field.isRichFormatted()) continue;
      fields.push({
        ...base,
        kind: "text",
        value: field.getText() ?? "",
        multiline: field.isMultiline(),
        maxLength: field.getMaxLength(),
      });
    } else if (field instanceof PDFCheckBox) {
      fields.push({ ...base, kind: "checkbox", value: field.isChecked() });
    } else if (field instanceof PDFDropdown) {
      fields.push({
        ...base,
        kind: "select",
        value: field.getSelected()[0] ?? "",
        options: field.getOptions(),
      });
    } else if (field instanceof PDFRadioGroup) {
      const options = field.getOptions();
      if (options.length !== boxes.length) continue;
      fields.push({
        ...base,
        kind: "radio",
        value: field.getSelected() ?? "",
        options,
      });
    }
  }

  return { pages: visuals.map(({ width, height }) => ({ width, height })), fields };
}

/** Helvetica có sẵn trong mọi trình đọc PDF; chỉ nhúng Noto Sans khi có chữ nó không viết được. */
async function pickFont(
  doc: PDFDocument,
  texts: string[],
  locale: Locale,
  subset: boolean
): Promise<PDFFont> {
  const { StandardFonts } = await import("pdf-lib");
  const helvetica = await doc.embedFont(StandardFonts.Helvetica);
  try {
    for (const text of texts) {
      for (const line of text.split(/\r?\n/)) helvetica.encodeText(line);
    }
    return helvetica;
  } catch {
    return embedNotoSans(doc, locale, subset);
  }
}

function hexToRgb(hex: string): [number, number, number] {
  const value = parseInt(hex.slice(1), 16);
  return [(value >> 16) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

/** `values` chỉ gồm các field người dùng đã đổi; field khác giữ nguyên. */
export async function editPdf(
  bytes: ArrayBuffer,
  { texts, values }: { texts: TextItem[]; values: Record<string, FormValue> },
  locale: Locale = "vi"
): Promise<Blob> {
  const {
    PDFCheckBox,
    PDFDocument,
    PDFDropdown,
    PDFRadioGroup,
    PDFTextField,
    degrees,
    rgb,
  } = await import("pdf-lib");
  const doc = await PDFDocument.load(bytes);

  const changed = Object.entries(values);
  if (changed.length > 0) {
    const form = doc.getForm();
    for (const [name, value] of changed) {
      const field = form.getField(name);
      if (field instanceof PDFCheckBox) {
        if (value) field.check();
        else field.uncheck();
      } else if (field instanceof PDFTextField) {
        field.setText(String(value).normalize("NFC"));
      } else if (field instanceof PDFDropdown || field instanceof PDFRadioGroup) {
        if (value) field.select(String(value));
        else field.clear();
      }
    }
    const filled = changed.flatMap(([, value]) =>
      typeof value === "string" ? [value.normalize("NFC")] : []
    );
    // Không cắt gọn font: người nhận có thể sửa tiếp field bằng chữ khác.
    const font = await pickFont(doc, filled, locale, false);
    for (const [name] of changed) {
      const field = form.getField(name);
      if (field.needsAppearancesUpdate()) field.defaultUpdateAppearances(font);
    }
  }

  // Chữ dán từ macOS có thể ở dạng dấu rời (NFD), gộp lại để font vẽ đúng.
  const visible = texts
    .filter((item) => item.text.trim())
    .map((item) => ({ ...item, text: item.text.normalize("NFC") }));
  if (visible.length > 0) {
    const font = await pickFont(
      doc,
      visible.map((item) => item.text),
      locale,
      true
    );
    const pages: PDFPage[] = doc.getPages();
    for (const item of visible) {
      const page = pages[item.pageIndex];
      const { width, height, rotation, toPdf } = getVisualPage(page);
      page.drawText(item.text, {
        ...toPdf(item.x * width, (1 - item.y) * height - item.size * BASELINE),
        size: item.size,
        lineHeight: item.size * LINE_HEIGHT,
        font,
        color: rgb(...hexToRgb(item.color)),
        rotate: degrees(rotation),
      });
    }
  }

  return new Blob(
    [
      // Không vẽ lại field khác: Helvetica mặc định sẽ báo lỗi nếu chúng chứa tiếng Việt.
      new Uint8Array(await doc.save({ updateFieldAppearances: false })),
    ],
    { type: "application/pdf" }
  );
}
