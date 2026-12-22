"use client";

import { useCarriedState } from "@/lib/carriedState";
import { useEffect, useMemo, useRef } from "react";
import { Loader2, Trash2, TrendingDown } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import SmartSuggestBanner from "@/components/upload/SmartSuggestBanner";
import CompressionSettings from "./CompressionSettings";
import ImagePreviewCard from "./ImagePreviewCard";
import { useImageCompressor } from "./useImageCompressor";
import { useSmartSuggestion } from "@/hooks/useSmartSuggestion";
import { consumePendingHandoff } from "@/lib/pendingHandoff";
import { formatBytes } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import DownloadAllButton from "@/components/ui/DownloadAllButton";
import FloatingQueuePanel from "@/components/ui/FloatingQueuePanel";
import { showToast } from "@/lib/toast";
import { recordImpact } from "@/lib/impactStats";
import { useLocale } from "@/hooks/useLocale";

const RECOMPRESS_DEBOUNCE_MS = 450;

export default function CompressionTool() {
  const locale = useLocale();
  const [quality, setQuality] = useCarriedState("compress.quality", 70);
  const [convertToWebP, setConvertToWebP] = useCarriedState(
    "compress.convertToWebP",
    false
  );
  const [targetKB, setTargetKB] = useCarriedState<number | null>(
    "compress.targetKB",
    null
  );
  const settings = useMemo(
    () => ({ quality, convertToWebP, targetKB }),
    [quality, convertToWebP, targetKB]
  );
  const {
    items,
    stats,
    addFiles,
    removeItem,
    clearAll,
    recompressAll,
    downloadAllAsZip,
  } = useImageCompressor();

  const { suggestion, handleFilesSelected, accept, dismiss } = useSmartSuggestion(
    (files) => addFiles(files, settings)
  );

  useEffect(() => {
    const handoff = consumePendingHandoff("compress-image");
    if (!handoff) return;
    addFiles(handoff.files, settings);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const timer = setTimeout(() => {
      recompressAll(settings);
    }, RECOMPRESS_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [settings, recompressAll]);

  const doneCount = stats.done;
  const canDownloadZip = doneCount >= 2;
  const overallReduction =
    stats.compressedTotal > 0 && stats.originalTotal > 0
      ? Math.max(0, Math.round((1 - stats.compressedTotal / stats.originalTotal) * 100))
      : null;

  const wasProcessingRef = useRef(false);
  useEffect(() => {
    if (wasProcessingRef.current && !stats.processing && overallReduction !== null) {
      showToast(
        "success",
        locale === "en"
          ? `Saved ${formatBytes(stats.originalTotal - stats.compressedTotal)} (${overallReduction}%)!`
          : `Giảm được ${formatBytes(stats.originalTotal - stats.compressedTotal)} (${overallReduction}%)!`
      );
      recordImpact(stats.done, Math.max(0, stats.originalTotal - stats.compressedTotal));
    }
    wasProcessingRef.current = stats.processing;
  }, [
    stats.processing,
    stats.done,
    overallReduction,
    stats.originalTotal,
    stats.compressedTotal,
    locale,
  ]);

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
          <CompressionSettings
            quality={quality}
            onQualityChange={setQuality}
            convertToWebP={convertToWebP}
            onConvertToWebPChange={setConvertToWebP}
            targetKB={targetKB}
            onTargetKBChange={setTargetKB}
            disabled={stats.processing}
          />

          {/* Action bar */}
          <div className="flex flex-wrap items-center gap-3">
            {stats.processing && (
              <span className="inline-flex items-center gap-2 text-sm font-medium text-primary">
                <Loader2 size={15} className="animate-spin" />
                {locale === "en" ? "Compressing" : "Đang nén"} ({doneCount}/{stats.total}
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

          {/* Overall stats */}
          {!stats.processing && overallReduction !== null && (
            <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
              <TrendingDown size={18} className="shrink-0 text-success" />
              <p className="text-sm text-slate-700">
                {locale === "en" ? "Total size:" : "Tổng dung lượng:"}{" "}
                <span className="font-medium">{formatBytes(stats.originalTotal)}</span>
                {" → "}
                <span className="font-semibold text-slate-900">
                  {formatBytes(stats.compressedTotal)}
                </span>{" "}
                <span className="font-bold text-success">
                  ({locale === "en" ? "down" : "giảm"} {overallReduction}%)
                </span>
              </p>
            </div>
          )}

          {/* Image list */}
          <div className="space-y-2.5">
            {items.map((item) => (
              <ImagePreviewCard key={item.id} item={item} onRemove={removeItem} />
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
