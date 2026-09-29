"use client";

import { Download, Loader2, Trash2, TriangleAlert } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import SmartSuggestBanner from "@/components/upload/SmartSuggestBanner";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import FloatingQueuePanel from "@/components/ui/FloatingQueuePanel";
import { formatBytes } from "@/lib/format";
import { useImagesToPdf } from "./useImagesToPdf";
import { useSmartSuggestion } from "@/hooks/useSmartSuggestion";
import { useLocale } from "@/hooks/useLocale";
import ImagePageThumbnail from "./ImagePageThumbnail";

export default function ImagesToPdfTool() {
  const locale = useLocale();
  const {
    items,
    stats,
    rejectionError,
    dismissRejectionError,
    exportState,
    exportErrorMessage,
    exportProgress,
    addFiles,
    removeItem,
    rotateItem,
    moveItem,
    clearAll,
    exportAndDownload,
  } = useImagesToPdf();
  const { suggestion, handleFilesSelected, accept, dismiss } =
    useSmartSuggestion(addFiles);

  const canExport = items.length > 0 && exportState !== "exporting";

  return (
    <div className="space-y-4">
      <UploadZone onFilesSelected={handleFilesSelected} />
      {suggestion && (
        <SmartSuggestBanner
          suggestion={suggestion}
          onAccept={accept}
          onDismiss={dismiss}
        />
      )}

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

      {items.length > 0 && (
        <>
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <span className="text-sm text-slate-600">
              <span className="font-semibold text-slate-800">{stats.totalImages}</span>{" "}
              {locale === "en" ? "images" : "ảnh"} ({formatBytes(stats.totalSizeBytes)})
            </span>

            <Button
              variant="ghost"
              size="sm"
              className="ml-auto"
              disabled={exportState === "exporting"}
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
              {locale === "en" ? "Export PDF" : "Xuất PDF"}
            </Button>
          </div>

          {exportProgress && (
            <ProgressBar
              value={(exportProgress.processed / exportProgress.total) * 100}
            />
          )}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {items.map((item, index) => (
              <ImagePageThumbnail
                key={item.id}
                item={item}
                numberInGrid={index + 1}
                isFirst={index === 0}
                isLast={index === items.length - 1}
                onRotate={rotateItem}
                onDelete={removeItem}
                onMove={moveItem}
              />
            ))}
          </div>

          <FloatingQueuePanel
            total={exportProgress ? exportProgress.total : 0}
            done={exportProgress ? exportProgress.processed : 0}
            processing={exportState === "exporting"}
            itemLabel={locale === "en" ? "images" : "ảnh"}
          />
        </>
      )}
    </div>
  );
}
