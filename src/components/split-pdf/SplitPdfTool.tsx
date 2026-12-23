"use client";

import { Download, FileStack, Loader2, Trash2, TriangleAlert } from "lucide-react";
import StickyActions from "@/components/ui/StickyActions";
import UploadZone from "@/components/upload/UploadZone";
import { Button } from "@/components/ui/Button";
import { useSplitPdf } from "./useSplitPdf";
import SplitPdfPageThumbnail from "./SplitPdfPageThumbnail";
import { useLocale } from "@/hooks/useLocale";

const PDF_ACCEPTED_TYPES = ["application/pdf"];
const PDF_ACCEPTED_LABEL = "PDF";

export default function SplitPdfTool() {
  const locale = useLocale();
  const {
    pages,
    stats,
    rejectionError,
    dismissRejectionError,
    exportState,
    exportErrorMessage,
    loadFile,
    togglePage,
    selectAll,
    clearAll,
    extractSelected,
    splitEachSelected,
  } = useSplitPdf();

  const canExport =
    !stats.processing && stats.selectedPages > 0 && exportState !== "exporting";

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
              <span className="font-semibold text-slate-800">{stats.selectedPages}</span>
              {"/"}
              <span className="font-semibold text-slate-800">
                {stats.totalPages}
              </span>{" "}
              {locale === "en" ? "pages selected" : "trang được chọn"}
            </span>

            <div className="flex gap-1.5">
              <Button variant="ghost" size="sm" onClick={() => selectAll(true)}>
                {locale === "en" ? "Select all" : "Chọn tất cả"}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => selectAll(false)}>
                {locale === "en" ? "Deselect all" : "Bỏ chọn hết"}
              </Button>
            </div>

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
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {pages.map((page, index) => (
              <SplitPdfPageThumbnail
                key={page.id}
                page={page}
                pageNumberInGrid={index + 1}
                onToggle={togglePage}
              />
            ))}
          </div>

          <StickyActions className="flex flex-col gap-2 sm:flex-row">
            <Button
              variant="primary"
              size="md"
              disabled={!canExport}
              onClick={extractSelected}
              className="flex-1 justify-center gap-1.5"
            >
              {exportState === "exporting" ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <FileStack size={16} />
              )}
              {locale === "en"
                ? "Merge selection into 1 PDF"
                : "Gộp các trang đã chọn thành 1 file"}
            </Button>

            <Button
              variant="secondary"
              size="md"
              disabled={!canExport}
              onClick={splitEachSelected}
              className="flex-1 justify-center gap-1.5"
            >
              {exportState === "exporting" ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Download size={16} />
              )}
              {locale === "en"
                ? "Split into separate files"
                : "Tách mỗi trang thành 1 file"}
            </Button>
          </StickyActions>
        </>
      )}
    </div>
  );
}
