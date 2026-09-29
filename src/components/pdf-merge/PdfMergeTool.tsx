"use client";

import { Download, Loader2, Trash2, TriangleAlert } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import FloatingQueuePanel from "@/components/ui/FloatingQueuePanel";
import { formatBytes } from "@/lib/format";
import { usePdfMerger } from "./usePdfMerger";
import PdfPageThumbnail from "./PdfPageThumbnail";
import { useLocale } from "@/hooks/useLocale";

const PDF_ACCEPTED_TYPES = ["application/pdf"];
const PDF_ACCEPTED_LABEL = "PDF";

export default function PdfMergeTool() {
  const locale = useLocale();
  const {
    pages,
    stats,
    rejectionError,
    dismissRejectionError,
    mergeState,
    mergeErrorMessage,
    addFiles,
    removePage,
    rotatePage,
    movePage,
    clearAll,
    mergeAndDownload,
  } = usePdfMerger();

  const sourceFileCount = new Set(pages.map((p) => p.sourceId)).size;
  const canDownload = !stats.processing && pages.length > 0 && mergeState !== "merging";

  return (
    <div className="space-y-4">
      <UploadZone
        onFilesSelected={addFiles}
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

      {mergeErrorMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          <TriangleAlert size={15} className="shrink-0" />
          {mergeErrorMessage}
        </div>
      )}

      {pages.length > 0 && (
        <>
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <span className="text-sm text-slate-600">
              {locale === "en" ? (
                <>
                  <span className="font-semibold text-slate-800">{stats.totalPages}</span>{" "}
                  pages from{" "}
                  <span className="font-semibold text-slate-800">{sourceFileCount}</span>{" "}
                  file
                  {sourceFileCount === 1 ? "" : "s"} ({formatBytes(stats.totalSizeBytes)})
                </>
              ) : (
                <>
                  <span className="font-semibold text-slate-800">{stats.totalPages}</span>{" "}
                  trang từ{" "}
                  <span className="font-semibold text-slate-800">{sourceFileCount}</span>{" "}
                  file ({formatBytes(stats.totalSizeBytes)})
                </>
              )}
            </span>

            {stats.erroredPages > 0 && (
              <span className="text-xs text-red-600">
                {locale === "en"
                  ? `${stats.erroredPages} errored page${stats.erroredPages === 1 ? "" : "s"} will be skipped when merging`
                  : `${stats.erroredPages} trang lỗi sẽ bị bỏ qua khi ghép`}
              </span>
            )}

            <Button
              variant="ghost"
              size="sm"
              className="ml-auto"
              disabled={stats.processing}
              onClick={clearAll}
            >
              <Trash2 size={14} />
              {locale === "en" ? "Clear all" : "Xóa tất cả"}
            </Button>

            <Button
              variant="primary"
              size="md"
              disabled={!canDownload}
              onClick={mergeAndDownload}
            >
              {mergeState === "merging" ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Download size={16} />
              )}
              {locale === "en" ? "Download merged PDF" : "Tải PDF đã ghép"}
            </Button>
          </div>

          {stats.processing && (
            <ProgressBar value={(stats.readyPages / stats.totalPages) * 100} />
          )}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {pages.map((page, index) => (
              <PdfPageThumbnail
                key={page.id}
                page={page}
                pageNumberInGrid={index + 1}
                isFirst={index === 0}
                isLast={index === pages.length - 1}
                onRotate={rotatePage}
                onDelete={removePage}
                onMove={movePage}
              />
            ))}
          </div>

          <FloatingQueuePanel
            total={stats.totalPages}
            done={stats.readyPages}
            processing={stats.processing}
            itemLabel={locale === "en" ? "pages" : "trang"}
          />
        </>
      )}
    </div>
  );
}
