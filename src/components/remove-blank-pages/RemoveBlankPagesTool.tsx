"use client";

import { Download, Loader2, RotateCcw, Trash2, TriangleAlert } from "lucide-react";
import StickyActions from "@/components/ui/StickyActions";
import UploadZone from "@/components/upload/UploadZone";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { BlankSensitivity } from "@/lib/pdf/blankPages";
import { useLocale } from "@/hooks/useLocale";
import { useRemoveBlankPages } from "./useRemoveBlankPages";

const PDF_TYPES = ["application/pdf"];

const LEVELS: {
  value: BlankSensitivity;
  vi: { label: string; desc: string };
  en: { label: string; desc: string };
}[] = [
  {
    value: "strict",
    vi: { label: "Nghiêm", desc: "Chỉ trang trắng tinh" },
    en: { label: "Strict", desc: "Pure white pages only" },
  },
  {
    value: "balanced",
    vi: { label: "Cân bằng", desc: "Khuyên dùng" },
    en: { label: "Balanced", desc: "Recommended" },
  },
  {
    value: "loose",
    vi: { label: "Rộng", desc: "Scan nhiễu nhiều" },
    en: { label: "Loose", desc: "Noisy scans" },
  },
];

export default function RemoveBlankPagesTool() {
  const locale = useLocale();
  const t = (vi: string, en: string) => (locale === "en" ? en : vi);
  const {
    file,
    pages,
    sensitivity,
    setSensitivity,
    status,
    progress,
    errorMessage,
    loadFile,
    reset,
    toggle,
    removeCount,
    keepCount,
    download,
  } = useRemoveBlankPages();

  const analyzing = status === "analyzing";
  const percent =
    progress && progress.total > 0
      ? Math.round((progress.done / progress.total) * 100)
      : 0;

  return (
    <div className="space-y-4">
      {!file && !analyzing && (
        <UploadZone
          onFilesSelected={loadFile}
          acceptedTypes={PDF_TYPES}
          acceptedLabel="PDF"
        />
      )}

      {errorMessage && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
        >
          <TriangleAlert size={15} className="shrink-0" />
          {errorMessage}
        </div>
      )}

      {file && (
        <>
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-[#111726]">
            <span
              className="min-w-0 flex-1 truncate text-sm text-slate-600 dark:text-slate-300"
              title={file.name}
            >
              {file.name}
            </span>
            <Button variant="ghost" size="sm" onClick={reset} disabled={analyzing}>
              <RotateCcw size={14} />
              {t("Chọn file khác", "Choose another file")}
            </Button>
          </div>

          {analyzing && (
            <div className="space-y-2">
              <ProgressBar value={percent} />
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t("Đang phân tích trang", "Analyzing page")} {progress?.done ?? 0}/
                {progress?.total ?? "…"}
              </p>
            </div>
          )}

          {!analyzing && pages.length > 0 && (
            <>
              <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111726]">
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {t("Độ nhạy phát hiện trang trống", "Blank-page sensitivity")}
                </p>
                <div className="flex gap-2">
                  {LEVELS.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      aria-pressed={sensitivity === item.value}
                      onClick={() => setSensitivity(item.value)}
                      className={`flex-1 rounded-lg px-3 py-2 text-center transition-all ${
                        sensitivity === item.value
                          ? "bg-primary text-white shadow-sm"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                      }`}
                    >
                      <span className="block text-sm font-medium">
                        {item[locale].label}
                      </span>
                      <span className="block text-xs opacity-80">
                        {item[locale].desc}
                      </span>
                    </button>
                  ))}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t(
                    "Bấm vào một trang để chọn/bỏ chọn xóa thủ công. Trang viền đỏ sẽ bị xóa.",
                    "Click a page to toggle removal manually. Pages with a red border will be removed."
                  )}
                </p>
              </div>

              <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
                {pages.map((page) => (
                  <li key={page.index}>
                    <button
                      type="button"
                      aria-pressed={page.remove}
                      aria-label={
                        locale === "en"
                          ? `Page ${page.index + 1}, ${page.remove ? "will be removed" : "kept"}`
                          : `Trang ${page.index + 1}, ${page.remove ? "sẽ bị xóa" : "giữ lại"}`
                      }
                      onClick={() => toggle(page.index)}
                      className={`relative w-full overflow-hidden rounded-xl border-2 bg-white p-1.5 text-left shadow-sm transition-all dark:bg-slate-900 ${
                        page.remove
                          ? "border-red-500 ring-2 ring-red-200 dark:ring-red-900/50"
                          : "border-slate-200 hover:border-slate-300 dark:border-slate-700"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={page.thumbnailUrl}
                        alt=""
                        className={`block w-full rounded-md object-contain ${page.remove ? "opacity-40" : ""}`}
                      />
                      <span className="absolute left-2 top-2 rounded-full bg-slate-900/75 px-1.5 text-[10px] font-semibold text-white">
                        {page.index + 1}
                      </span>
                      {page.remove && (
                        <span className="absolute right-2 top-2 rounded-full bg-red-600 p-1 text-white">
                          <Trash2 size={11} />
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>

              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm dark:border-slate-800 dark:bg-[#111726] dark:text-slate-200">
                {removeCount === 0
                  ? t(
                      "Không phát hiện trang trống nào ở độ nhạy này.",
                      "No blank pages detected at this sensitivity."
                    )
                  : t(
                      `Sẽ xóa ${removeCount} trang, giữ lại ${keepCount} trang.`,
                      `Will remove ${removeCount} page(s) and keep ${keepCount}.`
                    )}
              </div>

              <StickyActions>
                <Button
                  variant="primary"
                  size="md"
                  disabled={removeCount === 0 || keepCount === 0 || status === "saving"}
                  onClick={download}
                  className="w-full justify-center gap-1.5"
                >
                  {status === "saving" ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Download size={16} />
                  )}
                  {t("Xóa trang trống & tải về", "Remove blank pages & download")}
                </Button>
              </StickyActions>
              {keepCount === 0 && (
                <p className="text-xs text-amber-700 dark:text-amber-400">
                  {t(
                    "Không thể xóa hết mọi trang — hãy bỏ chọn ít nhất một trang.",
                    "You can't remove every page — keep at least one."
                  )}
                </p>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
