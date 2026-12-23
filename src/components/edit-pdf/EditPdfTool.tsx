"use client";

import { useRef, useState } from "react";
import {
  Download,
  GripVertical,
  Loader2,
  Redo2,
  RotateCcw,
  Trash2,
  TriangleAlert,
  Type,
  Undo2,
} from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/hooks/useLocale";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { useUndoableState } from "@/hooks/useUndoableState";
import { useUnsavedWarning } from "@/hooks/useUnsavedWarning";
import PdfPageImage from "@/components/pdf-viewer/PdfPageImage";
import PdfPageNav from "@/components/pdf-viewer/PdfPageNav";
import { readCarried, useCarry } from "@/lib/carriedState";
import { createId } from "@/lib/async";
import { dragWithin } from "@/lib/dragWithin";
import {
  editPdf,
  LINE_HEIGHT,
  readPdfForm,
  type FormField,
  type FormValue,
  type PdfFormInfo,
  type TextItem,
} from "@/lib/pdf/editPdf";
import { getPdfPageCount } from "@/lib/pdf/getPageCount";
import { saveBlob } from "@/lib/saveBlob";

const ACCEPTED_TYPES = ["application/pdf"];
const FONT_SIZES = [8, 9, 10, 11, 12, 14, 16, 18, 24, 32, 48];
const MAX_FIELD_FONT_SIZE = 12;

type OpenedPdf = { name: string; bytes: ArrayBuffer; info: PdfFormInfo };

const T = {
  vi: {
    loading: "Đang mở PDF…",
    openFailed: "Không mở được file PDF này.",
    saveFailed: "Không lưu được file PDF này.",
    another: "Chọn file khác",
    addText: "Thêm ô chữ",
    size: "Cỡ chữ",
    color: "Màu chữ",
    remove: "Xóa ô chữ",
    hintForm: "File này có form: điền thẳng vào các ô màu xanh trên trang.",
    hintText: "Bấm vào chỗ trống trên trang để gõ chữ; kéo tay cầm để di chuyển.",
    textLabel: "Nội dung ô chữ",
    move: "Di chuyển ô chữ (kéo hoặc phím mũi tên)",
    undo: "Hoàn tác",
    redo: "Làm lại",
    save: "Tải PDF đã điền",
  },
  en: {
    loading: "Opening PDF…",
    openFailed: "Couldn't open this PDF.",
    saveFailed: "Couldn't save this PDF.",
    another: "Choose another file",
    addText: "Add text box",
    size: "Font size",
    color: "Text color",
    remove: "Delete text box",
    hintForm: "This file has a form: fill in the blue fields right on the page.",
    hintText: "Click an empty spot on the page to type; drag the handle to move.",
    textLabel: "Text box content",
    move: "Move text box (drag or arrow keys)",
    undo: "Undo",
    redo: "Redo",
    save: "Download filled PDF",
  },
} as const;

type Edits = { texts: TextItem[]; values: Record<string, FormValue> };
const NO_EDITS: Edits = { texts: [], values: {} };

const clamp01 = (value: number) => Math.max(0, Math.min(0.99, value));

export default function EditPdfTool() {
  const locale = useLocale();
  const t = T[locale];
  const [pdf, setPdf] = useState<OpenedPdf | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "saving">("idle");
  const [error, setError] = useState<string | null>(null);
  const [pageIndex, setPageIndex] = useState(0);
  const history = useUndoableState<Edits>(NO_EDITS);
  const edits = history.state;
  const { texts, values } = edits;
  const [savedEdits, setSavedEdits] = useState<Edits>(NO_EDITS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [textStyle, setTextStyle] = useState({ size: 12, color: "#111827" });
  const pageRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const carried = useRef(readCarried<Edits | null>("edit-pdf.edits", null));
  useCarry("edit-pdf.edits", pdf ? edits : undefined);

  const hasEdits =
    Object.keys(values).length > 0 || texts.some((item) => item.text.trim());
  useUnsavedWarning(pdf !== null && hasEdits && edits !== savedEdits);

  // Thay hoàn tác riêng của từng ô nhập, để Ctrl+Z đi đúng thứ tự mọi thao tác trên trang.
  const onShortcut = (e: KeyboardEvent, action: () => void) => {
    const target = e.target as HTMLElement;
    if (target !== document.body && !rootRef.current?.contains(target)) return;
    e.preventDefault();
    action();
  };
  const shortcut = { ctrlOrCmd: true, allowInInputs: true };
  useKeyboardShortcut("z", (e) => onShortcut(e, history.undo), shortcut);
  useKeyboardShortcut("y", (e) => onShortcut(e, history.redo), shortcut);

  const openFile = async ([file]: File[]) => {
    if (!file) return;
    setError(null);
    setStatus("loading");
    try {
      const bytes = await file.arrayBuffer();
      await getPdfPageCount(bytes, file.name, locale); // báo lỗi rõ nếu file có mật khẩu
      setPdf({ name: file.name, bytes, info: await readPdfForm(bytes) });
      setPageIndex(0);
      history.reset(carried.current ?? NO_EDITS);
      carried.current = null;
      setSelectedId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.openFailed);
    } finally {
      setStatus("idle");
    }
  };

  const setTexts = (update: (texts: TextItem[]) => TextItem[], mergeKey?: string) =>
    history.setState((prev) => ({ ...prev, texts: update(prev.texts) }), mergeKey);

  // Gõ, kéo hay chỉnh liên tục trên cùng một ô chữ chỉ tính là một bước hoàn tác.
  const updateText = (id: string, patch: Partial<TextItem>) =>
    setTexts(
      (prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
      `${id}:${Object.keys(patch)}`
    );

  const addText = (x: number, y: number) => {
    const id = createId();
    setTexts((prev) => [
      // Ô trống bỏ dở thì dọn luôn, tránh rải ô rỗng sau mỗi lần bấm nhầm.
      ...prev.filter((item) => item.text.trim()),
      { id, pageIndex, x, y, text: "", ...textStyle },
    ]);
    setSelectedId(id);
  };

  const changeStyle = (patch: Partial<typeof textStyle>) => {
    setTextStyle((prev) => ({ ...prev, ...patch }));
    if (selectedId) updateText(selectedId, patch);
  };

  const removeText = (id: string) => {
    setTexts((prev) => prev.filter((item) => item.id !== id));
    setSelectedId(null);
  };

  const save = async () => {
    if (!pdf) return;
    setError(null);
    setStatus("saving");
    try {
      const blob = await editPdf(pdf.bytes, { texts, values }, locale);
      await saveBlob(blob, `${pdf.name.replace(/\.pdf$/i, "")}-filled.pdf`);
      setSavedEdits(edits);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.saveFailed);
    } finally {
      setStatus("idle");
    }
  };

  const errorBox = error && (
    <div
      role="alert"
      className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
    >
      <TriangleAlert size={15} className="shrink-0" />
      {error}
    </div>
  );

  if (!pdf) {
    return (
      <div className="space-y-4">
        <UploadZone
          onFilesSelected={openFile}
          acceptedTypes={ACCEPTED_TYPES}
          acceptedLabel="PDF"
        />
        {status === "loading" && (
          <p className="flex items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 size={15} className="animate-spin" />
            {t.loading}
          </p>
        )}
        {errorBox}
      </div>
    );
  }

  const { info } = pdf;
  const pageCount = info.pages.length;
  const page = info.pages[pageIndex];
  const selected = texts.find((item) => item.id === selectedId);

  return (
    <div ref={rootRef} className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-[#111726]">
        <span className="min-w-0 flex-1 truncate text-sm text-slate-600 dark:text-slate-300">
          {pdf.name}
        </span>
        <Button
          variant="ghost"
          size="sm"
          disabled={status === "saving"}
          onClick={() => setPdf(null)}
        >
          <RotateCcw size={14} />
          {t.another}
        </Button>
      </div>

      <div className="sticky top-16 z-20 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white/95 px-4 py-2.5 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-[#111726]/95">
        <Button variant="secondary" size="sm" onClick={() => addText(0.4, 0.45)}>
          <Type size={14} />
          {t.addText}
        </Button>
        <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
          {t.size}
          <select
            value={selected?.size ?? textStyle.size}
            onChange={(e) => changeStyle({ size: Number(e.target.value) })}
            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            {FONT_SIZES.map((size) => (
              <option key={size}>{size}</option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
          {t.color}
          <input
            type="color"
            value={selected?.color ?? textStyle.color}
            onChange={(e) => changeStyle({ color: e.target.value })}
            className="h-7 w-9 cursor-pointer rounded border border-slate-200 p-0.5 dark:border-slate-700"
          />
        </label>
        <span className="flex">
          <Button
            variant="ghost"
            size="sm"
            aria-label={t.undo}
            title={`${t.undo} (Ctrl+Z)`}
            disabled={!history.canUndo}
            onClick={history.undo}
          >
            <Undo2 size={15} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label={t.redo}
            title={`${t.redo} (Ctrl+Y)`}
            disabled={!history.canRedo}
            onClick={history.redo}
          >
            <Redo2 size={15} />
          </Button>
        </span>
        {selected && (
          <Button variant="danger" size="sm" onClick={() => removeText(selected.id)}>
            <Trash2 size={14} />
            {t.remove}
          </Button>
        )}
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        {info.fields.length > 0 && <>{t.hintForm} </>}
        {t.hintText}
      </p>

      {errorBox}

      {/* @container: cỡ chữ bên trong tính theo bề rộng trang (cqw) nên khớp ở mọi màn hình. */}
      <div
        ref={pageRef}
        data-pdf-page
        className="@container relative w-full overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-sm"
        style={{ aspectRatio: `${page.width} / ${page.height}` }}
      >
        {/* Bấm chuột là lối tắt; bàn phím dùng nút "Thêm ô chữ" phía trên. */}
        <div
          className="absolute inset-0 cursor-text"
          onClick={(e) => {
            const box = e.currentTarget.getBoundingClientRect();
            const y = (e.clientY - box.top) / box.height;
            addText(
              (e.clientX - box.left) / box.width,
              // Đặt con trỏ vào giữa dòng chữ thay vì mép trên.
              clamp01(y - (textStyle.size * LINE_HEIGHT) / 2 / page.height)
            );
          }}
        >
          <PdfPageImage bytes={pdf.bytes} name={pdf.name} pageIndex={pageIndex} />
        </div>
        {info.fields.map((field) => (
          <FieldInputs
            key={field.name}
            field={field}
            pageIndex={pageIndex}
            page={page}
            value={values[field.name] ?? field.value}
            onChange={(value) =>
              history.setState(
                (prev) => ({ ...prev, values: { ...prev.values, [field.name]: value } }),
                `field:${field.name}`
              )
            }
          />
        ))}
        {texts
          .filter((item) => item.pageIndex === pageIndex)
          .map((item) => {
            const lines = item.text.split("\n");
            const move = (x: number, y: number) =>
              updateText(item.id, { x: clamp01(x), y: clamp01(y) });
            return (
              <div
                key={item.id}
                className="absolute z-10"
                style={{
                  left: `${item.x * 100}%`,
                  top: `${item.y * 100}%`,
                  fontSize: `${(item.size / page.width) * 100}cqw`,
                  lineHeight: LINE_HEIGHT,
                }}
              >
                <button
                  type="button"
                  aria-label={t.move}
                  title={t.move}
                  onFocus={() => setSelectedId(item.id)}
                  onPointerDown={(e) => {
                    if (!pageRef.current) return;
                    dragWithin(e, pageRef.current, (dx, dy) =>
                      move(item.x + dx, item.y + dy)
                    );
                  }}
                  onKeyDown={(e) => {
                    const step = e.shiftKey ? 0.02 : 0.004;
                    if (e.key === "ArrowLeft") move(item.x - step, item.y);
                    else if (e.key === "ArrowRight") move(item.x + step, item.y);
                    else if (e.key === "ArrowUp") move(item.x, item.y - step);
                    else if (e.key === "ArrowDown") move(item.x, item.y + step);
                    else return;
                    e.preventDefault();
                  }}
                  className={`absolute right-full top-1/2 mr-0.5 flex h-6 w-5 -translate-y-1/2 cursor-move touch-none items-center justify-center rounded bg-primary text-white ${
                    item.id === selectedId ? "" : "opacity-40 hover:opacity-100"
                  }`}
                >
                  <GripVertical size={12} />
                </button>
                <textarea
                  autoFocus={item.id === selectedId && item.text === ""}
                  aria-label={t.textLabel}
                  value={item.text}
                  rows={lines.length}
                  cols={Math.max(4, ...lines.map((line) => line.length + 2))}
                  wrap="off"
                  spellCheck={false}
                  onFocus={() => setSelectedId(item.id)}
                  onChange={(e) => updateText(item.id, { text: e.target.value })}
                  className={`block resize-none overflow-hidden rounded-xs border-0 !bg-transparent p-0 outline-1 outline-dashed ${
                    item.id === selectedId ? "outline-primary" : "outline-transparent"
                  }`}
                  style={{ font: "inherit", color: item.color }}
                />
              </div>
            );
          })}
      </div>

      <PdfPageNav pageIndex={pageIndex} pageCount={pageCount} onChange={setPageIndex} />

      <Button
        size="lg"
        className="w-full"
        disabled={!hasEdits || status === "saving"}
        onClick={save}
      >
        {status === "saving" ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <Download size={16} />
        )}
        {t.save}
      </Button>
    </div>
  );
}

function FieldInputs({
  field,
  pageIndex,
  page,
  value,
  onChange,
}: {
  field: FormField;
  pageIndex: number;
  page: { width: number; height: number };
  value: FormValue;
  onChange: (value: FormValue) => void;
}) {
  return field.boxes.map((box, i) => {
    if (box.pageIndex !== pageIndex) return null;
    const fontSize = Math.min(MAX_FIELD_FONT_SIZE, box.height * page.height * 0.7);
    const common = {
      "aria-label": field.name,
      className:
        "absolute z-10 rounded-xs border border-blue-300 !bg-blue-50 px-0.5 py-0 !text-slate-900 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary",
      style: {
        left: `${box.x * 100}%`,
        top: `${box.y * 100}%`,
        width: `${box.width * 100}%`,
        height: `${box.height * 100}%`,
        fontSize: `${(fontSize / page.width) * 100}cqw`,
      },
    };
    const key = `${field.name}-${i}`;
    if (field.kind === "checkbox") {
      return (
        <input
          key={key}
          {...common}
          type="checkbox"
          checked={value === true}
          onChange={(e) => onChange(e.target.checked)}
        />
      );
    }
    if (field.kind === "radio") {
      return (
        <input
          key={key}
          {...common}
          aria-label={`${field.name}: ${field.options[i]}`}
          type="radio"
          name={field.name}
          checked={value === field.options[i]}
          onChange={() => onChange(field.options[i])}
        />
      );
    }
    if (field.kind === "select") {
      return (
        <select
          key={key}
          {...common}
          value={String(value)}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="" />
          {field.options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      );
    }
    const textProps = {
      ...common,
      value: String(value),
      maxLength: field.maxLength,
      spellCheck: false,
      onChange: (e: { target: { value: string } }) => onChange(e.target.value),
    };
    return field.multiline ? (
      <textarea
        key={key}
        {...textProps}
        className={`${common.className} resize-none leading-tight`}
      />
    ) : (
      <input key={key} {...textProps} type="text" />
    );
  });
}
