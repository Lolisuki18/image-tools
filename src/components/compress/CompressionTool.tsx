"use client";

import { useState } from "react";
import { Loader2, PackageOpen, Trash2 } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import CompressionSettings from "./CompressionSettings";
import ImagePreviewCard from "./ImagePreviewCard";
import { useImageCompressor } from "./useImageCompressor";
import { formatBytes } from "@/lib/format";

export default function CompressionTool() {
  const [quality, setQuality] = useState(70);
  const {
    items,
    isProcessing,
    stats,
    addFiles,
    removeItem,
    clearAll,
    compressAll,
    downloadAllAsZip,
  } = useImageCompressor();

  const doneCount = stats.done;
  const canDownloadZip = doneCount >= 2;
  const overallReduction =
    stats.compressedTotal > 0 && stats.originalTotal > 0
      ? Math.max(0, Math.round((1 - stats.compressedTotal / stats.originalTotal) * 100))
      : null;

  return (
    <div className="space-y-4">
      <UploadZone onFilesSelected={addFiles} />

      {items.length > 0 && (
        <>
          <CompressionSettings
            quality={quality}
            onQualityChange={setQuality}
            disabled={isProcessing}
          />

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => compressAll(quality)}
              disabled={isProcessing}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isProcessing && <Loader2 size={16} className="animate-spin" />}
              {isProcessing ? `Đang nén (${doneCount}/${stats.total})...` : "Nén ảnh"}
            </button>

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
              disabled={isProcessing}
              className="ml-auto inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Trash2 size={16} />
              Xóa tất cả
            </button>
          </div>

          {stats.total > 0 && (
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full bg-blue-600 transition-all"
                style={{ width: `${(doneCount / stats.total) * 100}%` }}
              />
            </div>
          )}

          {overallReduction !== null && (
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
