"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, PackageOpen, Trash2 } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import ConversionSettings from "./ConversionSettings";
import ConvertPreviewCard from "./ConvertPreviewCard";
import { useImageConverter } from "./useImageConverter";
import type { ImageFormat } from "./types";

const RECONVERT_DEBOUNCE_MS = 450;

// Nguồn cho phép rộng hơn định dạng đích: trình duyệt giải mã (decode) được
// nhiều định dạng hơn là mã hóa (encode) được, nên có thể nhận thêm AVIF,
// GIF (chỉ lấy khung hình đầu), BMP làm ảnh đầu vào rồi xuất ra JPG/PNG/WebP.
const SOURCE_ACCEPTED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
  "image/bmp",
  // Some browser/OS combinations report this non-standard alias for .bmp
  // instead of the standard "image/bmp".
  "image/x-ms-bmp",
];
const SOURCE_ACCEPTED_LABEL = "JPG, PNG, WebP, AVIF, GIF, BMP";

export default function ConvertTool() {
  const [targetFormat, setTargetFormat] = useState<ImageFormat>("jpeg");
  const [quality, setQuality] = useState(90);
  const {
    items,
    stats,
    addFiles,
    removeItem,
    clearAll,
    reconvertAll,
    downloadAllAsZip,
  } = useImageConverter();

  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const timer = setTimeout(() => {
      reconvertAll(targetFormat, quality);
    }, RECONVERT_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [targetFormat, quality, reconvertAll]);

  const doneCount = stats.done;
  const canDownloadZip = doneCount >= 2;

  return (
    <div className="space-y-4">
      <UploadZone
        onFilesSelected={(files) => addFiles(files, targetFormat, quality)}
        acceptedTypes={SOURCE_ACCEPTED_TYPES}
        acceptedLabel={SOURCE_ACCEPTED_LABEL}
      />

      {items.length > 0 && (
        <>
          <ConversionSettings
            targetFormat={targetFormat}
            onTargetFormatChange={setTargetFormat}
            quality={quality}
            onQualityChange={setQuality}
            disabled={stats.processing}
          />

          <div className="flex flex-wrap items-center gap-3">
            {stats.processing && (
              <span className="inline-flex items-center gap-2 text-sm font-medium text-blue-600">
                <Loader2 size={16} className="animate-spin" />
                Đang chuyển đổi ({doneCount}/{stats.total})...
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

          {!stats.processing && stats.total > 0 && (
            <p className="text-sm text-slate-600">
              Đã chuyển đổi xong {doneCount}/{stats.total} ảnh.
            </p>
          )}

          <div className="space-y-2">
            {items.map((item) => (
              <ConvertPreviewCard key={item.id} item={item} onRemove={removeItem} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
