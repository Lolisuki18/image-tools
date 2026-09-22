"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, PackageOpen, Trash2 } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import CompressionSettings from "./CompressionSettings";
import ImagePreviewCard from "./ImagePreviewCard";
import { useImageCompressor } from "./useImageCompressor";
import { formatBytes } from "@/lib/format";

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

  return (
    <div className="space-y-4">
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

          <div className="flex flex-wrap items-center gap-3">
            {stats.processing && (
              <span className="inline-flex items-center gap-2 text-sm font-medium text-blue-600">
                <Loader2 size={16} className="animate-spin" />
                Đang tự động nén ({doneCount}/{stats.total})...
              </span>
            )}

            {canDownloadZip && (
              <button
                type="button"
                onClick={downloadAllAsZip}
                className="inline-flex items-center gap-2 rounded-lg border border-blue-600 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
              >
                <PackageOpen size={16} />
                Tải tất cả (.zip)
              </button>
            )}

            <button
              type="button"
              onClick={clearAll}
              disabled={stats.processing}
              className="ml-auto inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Trash2 size={16} />
              Xóa tất cả
            </button>
          </div>

          {stats.processing && (
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full bg-blue-600 transition-all"
                style={{ width: `${(doneCount / stats.total) * 100}%` }}
              />
            </div>
          )}

          {!stats.processing && overallReduction !== null && (
            <p className="text-sm text-slate-600">
              Tổng dung lượng: {formatBytes(stats.originalTotal)} →{" "}
              <span className="font-medium text-slate-800">
                {formatBytes(stats.compressedTotal)}
              </span>{" "}
              <span className="font-medium text-green-700">
                (giảm {overallReduction}%)
              </span>
            </p>
          )}

          <div className="space-y-2">
            {items.map((item) => (
              <ImagePreviewCard key={item.id} item={item} onRemove={removeItem} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
