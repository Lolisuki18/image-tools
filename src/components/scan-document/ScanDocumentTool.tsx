"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Download,
  Loader2,
  RotateCcw,
  RotateCw,
  Square,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import UploadZone from "@/components/upload/UploadZone";
import { useLocale } from "@/hooks/useLocale";
import { useUnsavedWarning } from "@/hooks/useUnsavedWarning";
import { createId } from "@/lib/async";
import { readCarried, useCarriedState, useCarry } from "@/lib/carriedState";
import {
  createScanPdf,
  detectDocument,
  FULL_FRAME,
  renderScan,
  type Corners,
  type ScanMode,
} from "@/lib/documentScan";
import { dragWithin } from "@/lib/dragWithin";
import { saveBlob } from "@/lib/saveBlob";

type ScanPage = {
  id: string;
  /** Thứ tự file lúc tải lên, để nhận lại đúng ảnh khi mở bản nháp. */
  fileIndex: number;
  file: File;
  url: string;
  corners: Corners;
  detected: boolean;
};
type CarriedPage = Pick<ScanPage, "fileIndex" | "corners" | "detected">;

const PREVIEW_SIZE = 900;
const KEY_STEP = 0.005;

const T = {
  vi: {
    reading: "Đang tìm mép giấy…",
    unreadable: "Không đọc được ảnh:",
    page: (index: number, total: number) => `Trang ${index}/${total}`,
    select: (index: number) => `Mở trang ${index}`,
    detected: "Đã tìm thấy tờ giấy. Kéo bốn góc nếu cần chỉnh thêm.",
    manual: "Chưa nhận ra mép giấy. Hãy kéo bốn góc về đúng góc tờ giấy.",
    corner: ["Góc trên trái", "Góc trên phải", "Góc dưới phải", "Góc dưới trái"],
    original: "Ảnh gốc",
    result: "Kết quả",
    rotate: "Xoay",
    earlier: "Đưa trang lên trước",
    later: "Đưa trang ra sau",
    remove: "Xóa trang",
    mode: "Kiểu ảnh",
    modes: { clean: "Rõ chữ", bw: "Đen trắng", color: "Màu gốc" },
    searchable: "Nhận dạng chữ để tìm và sao chép được trong PDF",
    searchableHint: "Xuất file lâu hơn. Chữ viết tay hoặc ảnh mờ có thể bị đọc sai.",
    clear: "Làm lại từ đầu",
    download: "Tải PDF",
    saving: (done: number, total: number) => `Đang tạo trang ${done}/${total}…`,
    stop: "Dừng",
    failed: "Không tạo được PDF từ các ảnh này.",
  },
  en: {
    reading: "Looking for the paper edges…",
    unreadable: "Couldn't read image:",
    page: (index: number, total: number) => `Page ${index}/${total}`,
    select: (index: number) => `Open page ${index}`,
    detected: "Paper found. Drag the four corners if it needs adjusting.",
    manual: "Couldn't find the paper edges. Drag the four corners onto the paper.",
    corner: [
      "Top left corner",
      "Top right corner",
      "Bottom right corner",
      "Bottom left corner",
    ],
    original: "Original",
    result: "Result",
    rotate: "Rotate",
    earlier: "Move page earlier",
    later: "Move page later",
    remove: "Remove page",
    mode: "Look",
    modes: { clean: "Clear text", bw: "Black & white", color: "Original color" },
    searchable: "Recognize text so the PDF can be searched and copied",
    searchableHint:
      "Exporting takes longer. Handwriting and blurry photos may be misread.",
    clear: "Start over",
    download: "Download PDF",
    saving: (done: number, total: number) => `Creating page ${done}/${total}…`,
    stop: "Stop",
    failed: "Couldn't create a PDF from these images.",
  },
} as const;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export default function ScanDocumentTool() {
  const locale = useLocale();
  const t = T[locale];
  const [pages, setPages] = useState<ScanPage[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useCarriedState<ScanMode>("scan.mode", "clean");
  const [searchable, setSearchable] = useCarriedState("scan.searchable", false);
  const [reading, setReading] = useState(false);
  const [saving, setSaving] = useState<number | null>(null);
  const stopSaving = useRef<AbortController | null>(null);
  useEffect(() => () => stopSaving.current?.abort(), []);
  const [error, setError] = useState<string | null>(null);
  const [savedPages, setSavedPages] = useState<ScanPage[] | null>(null);
  const [preview, setPreview] = useState<{ url: string; ratio: number } | null>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const fileCount = useRef(0);
  const urls = useRef<string[]>([]);

  const carried = useRef(readCarried<CarriedPage[] | null>("scan.pages", null));
  useCarry(
    "scan.pages",
    pages.length > 0
      ? pages.map(({ fileIndex, corners, detected }) => ({
          fileIndex,
          corners,
          detected,
        }))
      : undefined
  );
  useUnsavedWarning(pages.length > 0 && pages !== savedPages);

  useEffect(() => {
    const list = urls.current;
    return () => list.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const selected = pages.find((page) => page.id === selectedId) ?? pages[0];
  const selectedIndex = pages.indexOf(selected);

  useEffect(() => {
    if (!selected) return;
    let cancelled = false;
    // Đợi ngừng kéo góc rồi mới dựng lại bản xem trước.
    const timer = setTimeout(() => {
      renderScan(selected.file, selected.corners, mode, PREVIEW_SIZE).then(
        (canvas) => {
          if (!cancelled)
            setPreview({
              url: canvas.toDataURL("image/jpeg", 0.8),
              ratio: canvas.width / canvas.height,
            });
        },
        () => {}
      );
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [selected, mode]);

  const addFiles = async (files: File[]) => {
    const restore = carried.current;
    carried.current = null;
    const firstIndex = fileCount.current;
    fileCount.current += files.length;
    setError(null);
    setReading(true);
    const added: ScanPage[] = [];
    for (const [i, file] of files.entries()) {
      const fileIndex = firstIndex + i;
      const known = restore?.find((page) => page.fileIndex === fileIndex);
      if (restore && !known) continue;
      try {
        const corners = known ? known.corners : await detectDocument(file);
        const url = URL.createObjectURL(file);
        urls.current.push(url);
        added.push({
          id: createId(),
          fileIndex,
          file,
          url,
          corners: corners ?? FULL_FRAME,
          detected: known ? known.detected : corners !== null,
        });
      } catch {
        setError(`${t.unreadable} ${file.name}`);
      }
    }
    if (restore) {
      const order = restore.map((page) => page.fileIndex);
      added.sort((a, b) => order.indexOf(a.fileIndex) - order.indexOf(b.fileIndex));
    }
    setPages((prev) => [...prev, ...added]);
    if (added.length > 0) setSelectedId(added[0].id);
    setReading(false);
  };

  const setCorners = (change: (corners: Corners) => Corners) =>
    setPages((prev) =>
      prev.map((page) =>
        page.id === selected.id ? { ...page, corners: change(page.corners) } : page
      )
    );
  const moveCorner = (index: number, x: number, y: number) =>
    setCorners(
      (corners) =>
        corners.map((corner, i) =>
          i === index ? { x: clamp01(x), y: clamp01(y) } : corner
        ) as Corners
    );
  const movePage = (offset: number) =>
    setPages((prev) => {
      const next = [...prev];
      const [page] = next.splice(selectedIndex, 1);
      next.splice(selectedIndex + offset, 0, page);
      return next;
    });

  const download = async () => {
    const controller = new AbortController();
    stopSaving.current = controller;
    setError(null);
    setSaving(0);
    try {
      const blob = await createScanPdf(
        pages,
        mode,
        searchable,
        setSaving,
        controller.signal
      );
      if (controller.signal.aborted) return;
      await saveBlob(blob, `${pages[0].file.name.replace(/\.[^/.]+$/, "")}-scan.pdf`);
      setSavedPages(pages);
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(err instanceof Error ? err.message : t.failed);
    } finally {
      setSaving(null);
    }
  };

  const busy = saving !== null;
  return (
    <div className="space-y-4">
      <UploadZone onFilesSelected={addFiles} camera />
      {reading && (
        <p
          role="status"
          className="flex items-center justify-center gap-2 text-sm text-slate-500"
        >
          <Loader2 size={15} className="animate-spin" />
          {t.reading}
        </p>
      )}
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
        >
          <TriangleAlert size={15} className="shrink-0" />
          {error}
        </div>
      )}

      {selected && (
        <>
          <div className="flex flex-wrap items-center gap-1 rounded-2xl border border-slate-200 bg-white px-4 py-2 shadow-sm dark:border-slate-800 dark:bg-[#111726]">
            <span className="mr-auto text-sm font-semibold text-slate-700 dark:text-slate-200">
              {t.page(selectedIndex + 1, pages.length)}
            </span>
            <Button
              variant="ghost"
              size="sm"
              disabled={busy}
              onClick={() => setCorners(([a, b, c, d]) => [d, a, b, c])}
            >
              <RotateCw size={14} />
              {t.rotate}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              aria-label={t.earlier}
              title={t.earlier}
              disabled={busy || selectedIndex === 0}
              onClick={() => movePage(-1)}
            >
              <ArrowLeft size={14} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              aria-label={t.later}
              title={t.later}
              disabled={busy || selectedIndex === pages.length - 1}
              onClick={() => movePage(1)}
            >
              <ArrowRight size={14} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              aria-label={t.remove}
              title={t.remove}
              disabled={busy}
              onClick={() => setPages(pages.filter((page) => page !== selected))}
            >
              <Trash2 size={14} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={busy}
              onClick={() => setPages([])}
            >
              <RotateCcw size={14} />
              {t.clear}
            </Button>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300">
            {selected.detected ? t.detected : t.manual}
          </p>

          <div className="grid items-start gap-5 sm:grid-cols-2">
            <figure className="text-center">
              <figcaption className="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                {t.original}
              </figcaption>
              <div
                ref={imageRef}
                className="relative inline-block touch-none select-none"
                data-scan-editor
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- blob URL preview */}
                <img
                  src={selected.url}
                  alt={selected.file.name}
                  draggable={false}
                  className="block max-h-[65vh] w-auto max-w-full rounded-lg"
                />
                <svg
                  aria-hidden
                  viewBox="0 0 1 1"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                >
                  <polygon
                    points={selected.corners.map(({ x, y }) => `${x},${y}`).join(" ")}
                    className="fill-primary/15 stroke-primary"
                    strokeWidth={2}
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
                {selected.corners.map(({ x, y }, index) => (
                  <button
                    key={index}
                    type="button"
                    aria-label={t.corner[index]}
                    disabled={busy}
                    style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
                    className="absolute h-9 w-9 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none rounded-full before:absolute before:inset-2 before:rounded-full before:border-2 before:border-white before:bg-primary before:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    onPointerDown={(e) =>
                      dragWithin(e, imageRef.current!, (dx, dy) =>
                        moveCorner(index, x + dx, y + dy)
                      )
                    }
                    onKeyDown={(e) => {
                      const dx = { ArrowLeft: -KEY_STEP, ArrowRight: KEY_STEP }[e.key];
                      const dy = { ArrowUp: -KEY_STEP, ArrowDown: KEY_STEP }[e.key];
                      if (dx === undefined && dy === undefined) return;
                      e.preventDefault();
                      moveCorner(index, x + (dx ?? 0), y + (dy ?? 0));
                    }}
                  />
                ))}
              </div>
            </figure>
            <figure className="text-center">
              <figcaption className="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                {t.result}
              </figcaption>
              {preview && (
                // eslint-disable-next-line @next/next/no-img-element -- data URL preview
                <img
                  src={preview.url}
                  alt={t.result}
                  className="mx-auto max-h-[65vh] max-w-full rounded-lg border border-slate-200 shadow-sm dark:border-slate-700"
                  style={{ aspectRatio: preview.ratio }}
                />
              )}
            </figure>
          </div>

          {pages.length > 1 && (
            <ul className="flex gap-2 overflow-x-auto p-1">
              {pages.map((page, index) => (
                <li key={page.id} className="shrink-0">
                  <button
                    type="button"
                    aria-label={t.select(index + 1)}
                    aria-pressed={page === selected}
                    onClick={() => setSelectedId(page.id)}
                    className={`block h-20 w-16 overflow-hidden rounded-lg border-2 ${page === selected ? "border-primary" : "border-slate-200 dark:border-slate-700"}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- blob URL preview */}
                    <img src={page.url} alt="" className="h-full w-full object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div
            role="group"
            aria-label={t.mode}
            className="flex flex-wrap items-center gap-2"
          >
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              {t.mode}:
            </span>
            {(["clean", "bw", "color"] as const).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={mode === value}
                onClick={() => setMode(value)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  mode === value
                    ? "bg-primary text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                {t.modes[value]}
              </button>
            ))}
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={searchable}
              disabled={busy}
              onChange={(e) => setSearchable(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-primary"
            />
            <span>
              {t.searchable}
              <span className="block text-xs text-slate-500 dark:text-slate-400">
                {t.searchableHint}
              </span>
            </span>
          </label>

          <Button
            size="lg"
            className="w-full"
            disabled={busy || reading}
            onClick={download}
          >
            {busy ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Download size={16} />
            )}
            {busy
              ? t.saving(Math.min(saving + 1, pages.length), pages.length)
              : t.download}
          </Button>
          {busy && (
            <Button
              variant="secondary"
              className="w-full"
              onClick={() => stopSaving.current?.abort()}
            >
              <Square size={13} />
              {t.stop}
            </Button>
          )}
        </>
      )}
    </div>
  );
}
