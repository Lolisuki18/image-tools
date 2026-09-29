"use client";

import { useEffect, useRef } from "react";
import { Loader2, Trash2, ShieldCheck } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import SmartSuggestBanner from "@/components/upload/SmartSuggestBanner";
import MetadataResultCard from "./MetadataResultCard";
import { useMetadataStripper } from "./useMetadataStripper";
import { useSmartSuggestion } from "@/hooks/useSmartSuggestion";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import DownloadAllButton from "@/components/ui/DownloadAllButton";
import FloatingQueuePanel from "@/components/ui/FloatingQueuePanel";
import { showToast } from "@/lib/toast";
import { recordImpact } from "@/lib/impactStats";
import { useLocale } from "@/hooks/useLocale";

export default function MetadataStripTool() {
  const locale = useLocale();
  const { items, stats, addFiles, removeItem, clearAll, downloadAllAsZip } =
    useMetadataStripper();
  const { suggestion, handleFilesSelected, accept, dismiss } =
    useSmartSuggestion(addFiles);

  const doneCount = stats.done;
  const canDownloadZip = doneCount >= 2;

  const wasProcessingRef = useRef(false);
  useEffect(() => {
    if (wasProcessingRef.current && !stats.processing && doneCount > 0) {
      showToast(
        "success",
        locale === "en"
          ? `Cleared metadata from ${doneCount}/${stats.total} images!`
          : `Đã xóa sạch metadata khỏi ${doneCount}/${stats.total} ảnh!`
      );
      recordImpact(doneCount);
    }
    wasProcessingRef.current = stats.processing;
  }, [stats.processing, doneCount, stats.total, locale]);

  return (
    <div className="space-y-5">
      <UploadZone onFilesSelected={handleFilesSelected} />
      {suggestion && (
        <SmartSuggestBanner
          suggestion={suggestion}
          onAccept={accept}
          onDismiss={dismiss}
        />
      )}

      {items.length > 0 && (
        <>
          {/* Action bar */}
          <div className="flex flex-wrap items-center gap-3">
            {stats.processing && (
              <span className="inline-flex items-center gap-2 text-sm font-medium text-primary">
                <Loader2 size={15} className="animate-spin" />
                {locale === "en" ? "Processing" : "Đang xử lý"} ({doneCount}/{stats.total}
                )...
              </span>
            )}

            {canDownloadZip && <DownloadAllButton onDownload={downloadAllAsZip} />}

            <Button
              variant="ghost"
              size="sm"
              onClick={clearAll}
              disabled={stats.processing}
              className="ml-auto text-slate-400 hover:text-red-500"
            >
              <Trash2 size={15} />
              {locale === "en" ? "Clear all" : "Xóa tất cả"}
            </Button>
          </div>

          {/* Progress bar */}
          {stats.processing && <ProgressBar value={(doneCount / stats.total) * 100} />}

          {/* Done summary */}
          {!stats.processing && stats.total > 0 && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
              <ShieldCheck size={18} className="shrink-0 text-success" />
              <p className="text-sm text-slate-700">
                {locale === "en"
                  ? "Cleared hidden metadata (GPS, camera model, capture date/time...) from"
                  : "Đã xóa sạch metadata ẩn (GPS, model máy, ngày giờ chụp...) khỏi"}{" "}
                <span className="font-semibold text-slate-900">
                  {doneCount}/{stats.total}
                </span>{" "}
                {locale === "en" ? "images." : "ảnh."}
              </p>
            </div>
          )}

          {/* Image list */}
          <div className="space-y-2.5">
            {items.map((item) => (
              <MetadataResultCard key={item.id} item={item} onRemove={removeItem} />
            ))}
          </div>

          <FloatingQueuePanel
            total={stats.total}
            done={doneCount}
            processing={stats.processing}
            itemLabel={locale === "en" ? "images" : "ảnh"}
          />
        </>
      )}
    </div>
  );
}
