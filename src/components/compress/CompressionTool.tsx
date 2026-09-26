"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Trash2, TrendingDown } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import CompressionSettings from "./CompressionSettings";
import ImagePreviewCard from "./ImagePreviewCard";
import { useImageCompressor } from "./useImageCompressor";
import { formatBytes } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import DownloadAllButton from "@/components/ui/DownloadAllButton";
import FloatingQueuePanel from "@/components/ui/FloatingQueuePanel";
import { showToast } from "@/lib/toast";
import { recordImpact } from "@/lib/impactStats";

const RECOMPRESS_DEBOUNCE_MS = 450;

export default function CompressionTool() {
  const [quality, setQuality] = useState(70);
  const [convertToWebP, setConvertToWebP] = useState(false);
  const {
    items,
    stats,
    addFiles,
    removeItem,
    clearAll,
    recompressAll,
    downloadAllAsZip,
  } = useImageCompressor();

  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const timer = setTimeout(() => {
      recompressAll(quality, convertToWebP);
    }, RECOMPRESS_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [quality, convertToWebP, recompressAll]);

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
        `Giảm được ${formatBytes(stats.originalTotal - stats.compressedTotal)} (${overallReduction}%)!`
      );
      recordImpact(stats.done, Math.max(0, stats.originalTotal - stats.compressedTotal));
    }
    wasProcessingRef.current = stats.processing;
  }, [stats.processing, stats.done, overallReduction, stats.originalTotal, stats.compressedTotal]);

  return (
    <div className="space-y-5">
      <UploadZone onFilesSelected={(files) => addFiles(files, quality, convertToWebP)} />

      {items.length > 0 && (
        <>
          <CompressionSettings
            quality={quality}
            onQualityChange={setQuality}
            convertToWebP={convertToWebP}
            onConvertToWebPChange={setConvertToWebP}
            disabled={stats.processing}
          />

          {/* Action bar */}
          <div className="flex flex-wrap items-center gap-3">
            {stats.processing && (
              <span className="inline-flex items-center gap-2 text-sm font-medium text-primary">
                <Loader2 size={15} className="animate-spin" />
                Đang nén ({doneCount}/{stats.total})...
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
              Xóa tất cả
            </Button>
          </div>

          {/* Progress bar */}
          {stats.processing && (
            <ProgressBar value={(doneCount / stats.total) * 100} />
          )}

          {/* Overall stats */}
          {!stats.processing && overallReduction !== null && (
            <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
              <TrendingDown size={18} className="shrink-0 text-success" />
              <p className="text-sm text-slate-700">
                Tổng dung lượng:{" "}
                <span className="font-medium">{formatBytes(stats.originalTotal)}</span>
                {" → "}
                <span className="font-semibold text-slate-900">
                  {formatBytes(stats.compressedTotal)}
                </span>{" "}
                <span className="font-bold text-success">
                  (giảm {overallReduction}%)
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

          <FloatingQueuePanel total={stats.total} done={doneCount} processing={stats.processing} itemLabel="ảnh" />
        </>
      )}
    </div>
  );
}
