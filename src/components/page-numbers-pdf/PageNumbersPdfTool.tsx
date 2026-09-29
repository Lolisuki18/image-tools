"use client";

import { Hash, Loader2, RotateCcw, TriangleAlert } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import { Button } from "@/components/ui/Button";
import PositionGridPicker from "@/components/watermark/PositionGridPicker";
import { usePageNumbersPdf } from "./usePageNumbersPdf";
import { useLocale } from "@/hooks/useLocale";

const PDF_ACCEPTED_TYPES = ["application/pdf"];
const PDF_ACCEPTED_LABEL = "PDF";

export default function PageNumbersPdfTool() {
  const locale = useLocale();
  const {
    fileName,
    pageCount,
    config,
    setConfig,
    status,
    errorMessage,
    loadFile,
    clearAll,
    applyAndDownload,
  } = usePageNumbersPdf();

  const canApply =
    Boolean(fileName) &&
    status !== "exporting" &&
    status !== "loading" &&
    status !== "error";

  return (
    <div className="space-y-4">
      {!fileName && (
        <UploadZone
          onFilesSelected={loadFile}
          acceptedTypes={PDF_ACCEPTED_TYPES}
          acceptedLabel={PDF_ACCEPTED_LABEL}
        />
      )}

      {status === "loading" && (
        <div className="shimmer flex h-24 items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 text-sm text-slate-400">
          {locale === "en" ? "Loading PDF…" : "Đang tải PDF…"}
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          <TriangleAlert size={15} className="shrink-0" />
          {errorMessage}
        </div>
      )}

      {fileName && status !== "loading" && (
        <>
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <span
              className="min-w-0 flex-1 truncate text-sm text-slate-600"
              title={fileName}
            >
              {fileName}{" "}
              <span className="text-slate-400">
                ({pageCount} {locale === "en" ? "pages" : "trang"})
              </span>
            </span>
            <Button variant="ghost" size="sm" onClick={clearAll}>
              <RotateCcw size={14} />
              {locale === "en" ? "Choose another file" : "Chọn file khác"}
            </Button>
          </div>

          <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="space-y-1.5">
              <p className="text-sm font-semibold text-slate-700">
                {locale === "en" ? "Position" : "Vị trí"}
              </p>
              <PositionGridPicker
                value={config.position}
                onChange={(position) => setConfig({ ...config, position })}
                disabled={status === "exporting"}
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={status === "exporting"}
                onClick={() => setConfig({ ...config, format: "number" })}
                className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                  config.format === "number"
                    ? "bg-primary text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {locale === "en" ? "1, 2, 3…" : "1, 2, 3…"}
              </button>
              <button
                type="button"
                disabled={status === "exporting"}
                onClick={() => setConfig({ ...config, format: "page-of-total" })}
                className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                  config.format === "page-of-total"
                    ? "bg-primary text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {locale === "en" ? "Page 1 of N" : "Trang 1 / N"}
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">
                {locale === "en" ? "Start numbering at" : "Bắt đầu đánh số từ"}
              </label>
              <input
                type="number"
                min={0}
                value={config.startAt}
                disabled={status === "exporting"}
                onChange={(e) =>
                  setConfig({ ...config, startAt: Number(e.target.value) || 1 })
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          <Button
            variant="primary"
            size="md"
            disabled={!canApply}
            onClick={applyAndDownload}
            className="w-full justify-center gap-1.5"
          >
            {status === "exporting" ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Hash size={16} />
            )}
            {locale === "en" ? "Add numbers & download" : "Đánh số & tải PDF"}
          </Button>
        </>
      )}
    </div>
  );
}
