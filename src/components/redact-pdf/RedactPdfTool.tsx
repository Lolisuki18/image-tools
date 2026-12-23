"use client";

import { useEffect, useRef, useState } from "react";
import {
  Download,
  Loader2,
  Redo2,
  RotateCcw,
  ScanSearch,
  Search,
  Square,
  TriangleAlert,
  Undo2,
} from "lucide-react";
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
import { readCarried, useCarriedState, useCarry } from "@/lib/carriedState";
import { createId } from "@/lib/async";
import {
  findKeywordsRanges,
  findSensitiveRanges,
  findTextBoxes,
  isSearchable,
} from "@/lib/pdf/findSensitive";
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

const covers = (outer: RectPx, inner: Omit<RectPx, "id">) =>
  outer.x <= inner.x &&
  outer.y <= inner.y &&
  outer.x + outer.width >= inner.x + inner.width &&
  outer.y + outer.height >= inner.y + inner.height;

/** [0, 1, 2, 4] → "1–3, 5" */
const pageList = (indexes: number[]) =>
  indexes
    .filter((index) => !indexes.includes(index - 1))
    .map((first) => {
      let last = first;
      while (indexes.includes(last + 1)) last++;
      return first === last ? `${first + 1}` : `${first + 1}–${last + 1}`;
    })
    .join(", ");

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
    find: "Tự tìm email, số giấy tờ, số tài khoản",
    finding: (done: number, total: number) => `Đang tìm trang ${done}/${total}…`,
    found: (count: number, pages: string) =>
      `Đã đánh dấu ${count} chỗ ở trang ${pages}. Hãy xem lại từng trang vì máy có thể sót.`,
    autoLimit: "Nút tự tìm không nhận ra tên và địa chỉ, bạn hãy nhập vào ô bên trên.",
    imageLimit: "Chưa đọc ảnh chèn giữa trang chữ.",
    withImages: "Đọc cả ảnh chèn trong trang (chậm hơn)",
    withImagesHint: "Bật khi file có ảnh CCCD hoặc ảnh giấy tờ dán giữa trang chữ.",
    notFound: "Không tìm thấy thêm chỗ nào. Máy có thể sót, bạn hãy tự xem lại.",
    keyword: "Tên, địa chỉ hoặc cụm từ cần che (mỗi dòng một cụm)",
    keywordPlaceholder: "Nguyễn Văn A\n12 Lê Lợi, Quận 1",
    findKeyword: "Đánh dấu",
    missing: (keywords: string) =>
      `Không thấy ${keywords} trong file. Hãy thử một phần ngắn hơn.`,
    stop: "Dừng",
    stopped: (pages: string) =>
      `Đã dừng, chưa đọc trang ${pages}. Tìm lại sẽ chạy tiếp từ đó.`,
    findFailed: "Không quét được file PDF này.",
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
    find: "Find emails, ID and account numbers",
    finding: (done: number, total: number) => `Searching page ${done}/${total}…`,
    found: (count: number, pages: string) =>
      `Marked ${count} spot${count === 1 ? "" : "s"} on page ${pages}. Check every page, because it can miss things.`,
    autoLimit:
      "This search doesn't recognize names or addresses, so type them in the box above.",
    imageLimit: "Pictures placed on text pages weren't read.",
    withImages: "Also read pictures placed on pages (slower)",
    withImagesHint: "Turn on when photos of ID cards or documents sit among the text.",
    notFound: "Nothing else found. It can miss things, so please check yourself.",
    keyword: "Names, addresses, or phrases to hide (one per line)",
    keywordPlaceholder: "Jane Smith\n12 Main Street",
    findKeyword: "Mark",
    missing: (keywords: string) =>
      `Couldn't find ${keywords} in the file. Try a shorter part.`,
    stop: "Stop",
    stopped: (pages: string) =>
      `Stopped before reading page ${pages}. Searching again continues from there.`,
    findFailed: "Couldn't search this PDF.",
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
  const [finding, setFinding] = useState<{ done: number; total: number } | null>(null);
  const [findResult, setFindResult] = useState<string | null>(null);
  const [keywordText, setKeywordText] = useState("");
  const keywords = [
    ...new Set(keywordText.split("\n").map((line) => line.trim())),
  ].filter(isSearchable);
  const [withImages, setWithImages] = useCarriedState("redact.images", false);
  // Việc đang chạy (tìm hoặc xuất file), để nút Dừng và lúc rời trang ngắt được.
  const running = useRef<AbortController | null>(null);
  useEffect(() => () => running.current?.abort(), []);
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
      setFindResult(null);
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
    const controller = new AbortController();
    running.current = controller;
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
        locale,
        controller.signal
      );
      if (controller.signal.aborted) return;
      await saveBlob(blob, `${pdf.name.replace(/\.pdf$/i, "")}-redacted.pdf`);
      setSavedBoxes(boxes);
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(err instanceof Error ? err.message : t.saveFailed);
    } finally {
      setProgress(null);
    }
  };

  /** Có `phrases` thì tìm đúng các cụm đó, không thì tự tìm email và các loại số. */
  const find = async (phrases?: string[]) => {
    const controller = new AbortController();
    running.current = controller;
    const seen = new Set<string>();
    setError(null);
    setFindResult(null);
    setFinding({ done: 0, total: pdf.pages.length });
    try {
      const { boxes: found, unread } = await findTextBoxes(
        pdf,
        phrases ? (text) => findKeywordsRanges(text, phrases, seen) : findSensitiveRanges,
        withImages,
        (done, total) => setFinding({ done, total }),
        controller.signal,
        locale
      );
      const added: Boxes = {};
      for (const [key, areas] of Object.entries(found)) {
        const index = Number(key);
        const pageHeight = heightUnits(index);
        const fresh = areas
          .map((area) => ({
            id: createId(),
            x: area.x * PAGE_UNITS,
            y: area.y * pageHeight,
            width: area.width * PAGE_UNITS,
            height: area.height * pageHeight,
          }))
          // Chỗ đã được che kín thì không đánh dấu lần nữa.
          .filter((area) => !(boxes[index] ?? []).some((box) => covers(box, area)));
        if (fresh.length > 0) added[index] = fresh;
      }
      const marked = Object.keys(added).map(Number);
      const count = Object.values(added).reduce((sum, list) => sum + list.length, 0);
      if (count > 0) {
        history.setState((prev) => ({
          ...prev,
          ...Object.fromEntries(
            marked.map((index) => [index, [...(prev[index] ?? []), ...added[index]]])
          ),
        }));
        if (!added[pageIndex]) setPageIndex(marked[0]);
      }
      const finished = unread.length === 0;
      const missing = (phrases ?? []).filter((phrase) => !seen.has(phrase));
      // Dừng giữa chừng mà chưa thấy gì thì không nói "không tìm thấy".
      setFindResult(
        [
          count > 0 && t.found(count, pageList(marked)),
          count === 0 && finished && t.notFound,
          finished &&
            missing.length > 0 &&
            t.missing(missing.map((phrase) => `“${phrase}”`).join(", ")),
          !phrases && t.autoLimit,
          !withImages && t.imageLimit,
          !finished && t.stopped(pageList(unread)),
        ]
          .filter(Boolean)
          .join(" ")
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : t.findFailed);
    } finally {
      setFinding(null);
    }
  };

  const busy = progress !== null || finding !== null;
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
          disabled={!history.canUndo || busy}
          onClick={history.undo}
        >
          <Undo2 size={15} />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          aria-label={t.redo}
          title={`${t.redo} (Ctrl+Y)`}
          disabled={!history.canRedo || busy}
          onClick={history.redo}
        >
          <Redo2 size={15} />
        </Button>
        <Button variant="ghost" size="sm" disabled={busy} onClick={() => setPdf(null)}>
          <RotateCcw size={14} />
          {t.another}
        </Button>
      </div>

      <p className="text-sm text-slate-600 dark:text-slate-300">{t.hint}</p>
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111726]">
        <Button variant="secondary" disabled={busy} onClick={() => find()}>
          <ScanSearch size={15} />
          {t.find}
        </Button>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            find(keywords);
          }}
        >
          <label
            htmlFor="redact-keyword"
            className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200"
          >
            {t.keyword}
          </label>
          <div className="flex items-end gap-2">
            <textarea
              id="redact-keyword"
              rows={3}
              autoComplete="off"
              value={keywordText}
              placeholder={t.keywordPlaceholder}
              onChange={(e) => setKeywordText(e.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            <Button
              type="submit"
              variant="secondary"
              disabled={busy || keywords.length === 0}
            >
              <Search size={15} />
              {t.findKeyword}
            </Button>
          </div>
        </form>
        <label className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200">
          <input
            type="checkbox"
            checked={withImages}
            disabled={busy}
            onChange={(e) => setWithImages(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-primary"
          />
          <span>
            {t.withImages}
            <span className="block text-xs text-slate-500 dark:text-slate-400">
              {t.withImagesHint}
            </span>
          </span>
        </label>
        {finding && (
          <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            <Loader2 size={15} className="shrink-0 animate-spin text-primary" />
            <span role="status" className="flex-1">
              {t.finding(Math.min(finding.done + 1, finding.total), finding.total)}
            </span>
            <Button variant="ghost" size="sm" onClick={() => running.current?.abort()}>
              <Square size={13} />
              {t.stop}
            </Button>
          </div>
        )}
      </div>
      {findResult && (
        <p
          role="status"
          className="rounded-xl bg-primary-light px-3 py-2 text-sm text-slate-700 dark:text-slate-200"
        >
          {findResult}
        </p>
      )}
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
          disabled={busy}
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
        disabled={boxCount === 0 || busy}
        onClick={save}
      >
        {progress ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <Download size={16} />
        )}
        {progress ? t.saving(progress.done, progress.total) : t.save}
      </Button>
      {progress && (
        <Button
          variant="secondary"
          className="w-full"
          onClick={() => running.current?.abort()}
        >
          <Square size={13} />
          {t.stop}
        </Button>
      )}
    </div>
  );
}
