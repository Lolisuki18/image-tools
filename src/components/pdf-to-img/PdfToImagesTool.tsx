"use client";

import { Download, Loader2, Trash2, TriangleAlert } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import FloatingQueuePanel from "@/components/ui/FloatingQueuePanel";
import { usePdfToImages } from "./usePdfToImages";
import PdfToImagePageThumbnail from "./PdfToImagePageThumbnail";
import { useLocale } from "@/hooks/useLocale";

const PDF_ACCEPTED_TYPES = ["application/pdf"];
const PDF_ACCEPTED_LABEL = "PDF";

export default function PdfToImagesTool() {
  const locale = useLocale();
  const {
    pages,
    stats,
    rejectionError,
    dismissRejectionError,
    exportFormat,
    setExportFormat,
    exportState,
    exportErrorMessage,
    exportProgress,
    loadFile,
    removePage,
    clearAll,
    exportAndDownload,
  } = usePdfToImages();

  const canExport = !stats.processing && pages.length > 0 && exportState !== "exporting";

  return (
    <div className="space-y-4">
      <UploadZone
        onFilesSelected={loadFile}
        acceptedTypes={PDF_ACCEPTED_TYPES}
        acceptedLabel={PDF_ACCEPTED_LABEL}
      />

      {rejectionError && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-700">
          <TriangleAlert size={15} className="mt-0.5 shrink-0" />
          <span className="flex-1">{rejectionError}</span>
          <button
            type="button"
            onClick={dismissRejectionError}
            className="text-xs font-medium text-amber-700 underline underline-offset-2"
          >
            {locale === "en" ? "Close" : "Đóng"}
          </button>
        </div>
      )}

      {exportErrorMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          <TriangleAlert size={15} className="shrink-0" />
          {exportErrorMessage}
        </div>
      )}

      {pages.length > 0 && (
        <>
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <span className="text-sm text-slate-600">
              <span className="font-semibold text-slate-800">{stats.totalPages}</span>{" "}
              {locale === "en" ? "pages" : "trang"}
            </span>

            {stats.erroredPages > 0 && (
              <span className="text-xs text-red-600">
                {locale === "en"
                  ? `${stats.erroredPages} errored page${stats.erroredPages === 1 ? "" : "s"} will be skipped when exporting`
                  : `${stats.erroredPages} trang lỗi sẽ bị bỏ qua khi xuất`}
              </span>
            )}

            {/* Định dạng xuất */}
            <div className="ml-auto flex gap-1.5 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                disabled={exportState === "exporting"}
                onClick={() => setExportFormat("jpeg")}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                  exportFormat === "jpeg"
                    ? "bg-white text-primary shadow-sm"
                    : "text-slate-500"
                }`}
              >
                JPG
              </button>
              <button
                type="button"
                disabled={exportState === "exporting"}
                onClick={() => setExportFormat("png")}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                  exportFormat === "png"
                    ? "bg-white text-primary shadow-sm"
                    : "text-slate-500"
                }`}
              >
                PNG
              </button>
            </div>

            <Button
              variant="ghost"
              size="sm"
              disabled={stats.processing}
              onClick={clearAll}
            >
              <Trash2 size={14} />
              {locale === "en" ? "Clear all" : "Xóa tất cả"}
            </Button>

            <Button
              variant="primary"
              size="md"
              disabled={!canExport}
              onClick={exportAndDownload}
            >
              {exportState === "exporting" ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Download size={16} />
              )}
              {locale === "en" ? "Export images" : "Xuất ảnh"}
            </Button>
          </div>

          {stats.processing && (
            <ProgressBar value={(stats.readyPages / stats.totalPages) * 100} />
          )}
          {exportProgress && (
            <ProgressBar
              value={(exportProgress.processed / exportProgress.total) * 100}
            />
          )}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {pages.map((page, index) => (
              <PdfToImagePageThumbnail
                key={page.id}
                page={page}
                pageNumberInGrid={index + 1}
                onDelete={removePage}
              />
            ))}
          </div>

          <FloatingQueuePanel
            total={
              exportProgress
                ? exportProgress.total
                : stats.processing
                  ? stats.totalPages
                  : 0
            }
            done={exportProgress ? exportProgress.processed : stats.readyPages}
            processing={exportProgress ? exportState === "exporting" : stats.processing}
            itemLabel={locale === "en" ? "pages" : "trang"}
          />
        </>
      )}
    </div>
  );
}
