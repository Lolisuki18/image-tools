"use client";

import { useRef, useState } from "react";
import { Download, Loader2, Redo2, RotateCcw, TriangleAlert, Undo2 } from "lucide-react";
import RectSelectOverlay from "@/components/censor-blur/RectSelectOverlay";
import type { RectPx } from "@/components/censor-blur/types";
import PdfPageImage from "@/components/pdf-viewer/PdfPageImage";
import PdfPageNav from "@/components/pdf-viewer/PdfPageNav";
import { Button } from "@/components/ui/Button";
import UploadZone from "@/components/upload/UploadZone";
import { useLocale } from "@/hooks/useLocale";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { useUndoableState } from "@/hooks/useUndoableState";
import { useUnsavedWarning } from "@/hooks/useUnsavedWarning";
import { readCarried, useCarry } from "@/lib/carriedState";
import { getPdfPageCount } from "@/lib/pdf/getPageCount";
import { getPdfPageSizes, redactPdf } from "@/lib/pdf/redactPdf";
import { saveBlob } from "@/lib/saveBlob";

const ACCEPTED_TYPES = ["application/pdf"];
// Khung được lưu theo trang rộng 1000 đơn vị, không phụ thuộc cỡ màn hình.
const PAGE_UNITS = 1000;

type Boxes = Record<number, RectPx[]>;
type OpenedPdf = {
  name: string;
  bytes: ArrayBuffer;
  pages: { width: number; height: number }[];
};

const T = {
  vi: {
    loading: "Đang mở PDF…",
    openFailed: "Không mở được file PDF này.",
    saveFailed: "Không che được file PDF này.",
    another: "Chọn file khác",
    hint: "Kéo chuột trên trang để bôi đen chỗ cần che. Bấm × để bỏ một khung.",
    note: "Để nội dung bị che không thể khôi phục, cả file được chuyển thành ảnh: chữ trong file mới không chọn hay tìm được nữa. Nếu cần, hãy chạy lại OCR PDF.",
    undo: "Hoàn tác",
    redo: "Làm lại",
    count: (boxes: number, pages: number) => `${boxes} chỗ che trên ${pages} trang`,
    save: "Che & tải PDF",
    saving: (done: number, total: number) => `Đang xử lý trang ${done}/${total}…`,
  },
  en: {
    loading: "Opening PDF…",
    openFailed: "Couldn't open this PDF.",
    saveFailed: "Couldn't redact this PDF.",
    another: "Choose another file",
    hint: "Drag on the page to black out an area. Click × to remove a box.",
    note: "So that hidden content can't be recovered, the whole file is converted to images: text in the new file can no longer be selected or searched. Run OCR PDF on it if you need that.",
    undo: "Undo",
    redo: "Redo",
    count: (boxes: number, pages: number) =>
      `${boxes} box${boxes === 1 ? "" : "es"} on ${pages} page${pages === 1 ? "" : "s"}`,
    save: "Redact & download PDF",
    saving: (done: number, total: number) => `Processing page ${done}/${total}…`,
  },
} as const;

export default function RedactPdfTool() {
  const locale = useLocale();
  const t = T[locale];
  const [pdf, setPdf] = useState<OpenedPdf | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pageIndex, setPageIndex] = useState(0);
  const history = useUndoableState<Boxes>({});
  const boxes = history.state;
  const [savedBoxes, setSavedBoxes] = useState<Boxes | null>(null);

  const carried = useRef(readCarried<Boxes | null>("redact.boxes", null));
  useCarry("redact.boxes", pdf ? boxes : undefined);

  const used = Object.values(boxes).filter((list) => list.length > 0);
  const boxCount = used.reduce((sum, list) => sum + list.length, 0);
  useUnsavedWarning(pdf !== null && boxCount > 0 && boxes !== savedBoxes);
  useKeyboardShortcut("z", history.undo, { ctrlOrCmd: true });
  useKeyboardShortcut("y", history.redo, { ctrlOrCmd: true });

  const openFile = async ([file]: File[]) => {
    if (!file) return;
    setError(null);
    setLoading(true);
    try {
      const bytes = await file.arrayBuffer();
      await getPdfPageCount(bytes, file.name, locale); // báo lỗi rõ nếu file có mật khẩu
      const pages = await getPdfPageSizes(bytes);
      history.reset(carried.current ?? {});
      carried.current = null;
      setPageIndex(0);
      setPdf({ name: file.name, bytes, pages });
    } catch (err) {
      setError(err instanceof Error ? err.message : t.openFailed);
    } finally {
      setLoading(false);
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
        {loading && (
          <p className="flex items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 size={15} className="animate-spin" />
            {t.loading}
          </p>
        )}
        {errorBox}
      </div>
    );
  }

  const heightUnits = (index: number) =>
    (PAGE_UNITS * pdf.pages[index].height) / pdf.pages[index].width;

  const save = async () => {
    setError(null);
    setProgress({ done: 0, total: pdf.pages.length });
    try {
      const areas = Object.fromEntries(
        Object.entries(boxes).map(([index, list]) => {
          const pageHeight = heightUnits(Number(index));
          return [
            index,
            list.map((box) => ({
              x: box.x / PAGE_UNITS,
              y: box.y / pageHeight,
              width: box.width / PAGE_UNITS,
              height: box.height / pageHeight,
            })),
          ];
        })
      );
      const blob = await redactPdf(
        pdf.bytes,
        pdf.name,
        areas,
        (done, total) => setProgress({ done, total }),
        locale
      );
      await saveBlob(blob, `${pdf.name.replace(/\.pdf$/i, "")}-redacted.pdf`);
      setSavedBoxes(boxes);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.saveFailed);
    } finally {
      setProgress(null);
    }
  };

  const page = pdf.pages[pageIndex];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-[#111726]">
        <span className="min-w-0 flex-1 truncate text-sm text-slate-600 dark:text-slate-300">
          {pdf.name}
        </span>
        <Button
          variant="ghost"
          size="sm"
          aria-label={t.undo}
          title={`${t.undo} (Ctrl+Z)`}
          disabled={!history.canUndo || progress !== null}
          onClick={history.undo}
        >
          <Undo2 size={15} />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          aria-label={t.redo}
          title={`${t.redo} (Ctrl+Y)`}
          disabled={!history.canRedo || progress !== null}
          onClick={history.redo}
        >
          <Redo2 size={15} />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={progress !== null}
          onClick={() => setPdf(null)}
        >
          <RotateCcw size={14} />
          {t.another}
        </Button>
      </div>

      <p className="text-sm text-slate-600 dark:text-slate-300">{t.hint}</p>
      {errorBox}

      <div
        data-pdf-page
        className="relative w-full rounded-xl border border-slate-200 bg-white shadow-sm"
        style={{ aspectRatio: `${page.width} / ${page.height}` }}
      >
        <PdfPageImage bytes={pdf.bytes} name={pdf.name} pageIndex={pageIndex} />
        <RectSelectOverlay
          key={pageIndex}
          rects={boxes[pageIndex] ?? []}
          onRectsChange={(rects) =>
            history.setState((prev) => ({ ...prev, [pageIndex]: rects }))
          }
          containerWidth={PAGE_UNITS}
          containerHeight={heightUnits(pageIndex)}
          disabled={progress !== null}
          rectClassName="bg-black"
        />
      </div>

      <PdfPageNav
        pageIndex={pageIndex}
        pageCount={pdf.pages.length}
        onChange={setPageIndex}
      />

      <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
        {t.note}
      </p>
      {boxCount > 0 && (
        <p className="text-center text-xs font-medium text-slate-500 dark:text-slate-400">
          {t.count(boxCount, used.length)}
        </p>
      )}
      <Button
        size="lg"
        className="w-full"
        disabled={boxCount === 0 || progress !== null}
        onClick={save}
      >
        {progress ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <Download size={16} />
        )}
        {progress ? t.saving(progress.done, progress.total) : t.save}
      </Button>
    </div>
  );
}
