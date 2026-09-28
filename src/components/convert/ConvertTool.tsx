"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Trash2, CheckCircle2 } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import SmartSuggestBanner from "@/components/upload/SmartSuggestBanner";
import ConversionSettings from "./ConversionSettings";
import ConvertPreviewCard from "./ConvertPreviewCard";
import { useImageConverter } from "./useImageConverter";
import { useSmartSuggestion } from "@/hooks/useSmartSuggestion";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import DownloadAllButton from "@/components/ui/DownloadAllButton";
import FloatingQueuePanel from "@/components/ui/FloatingQueuePanel";
import { showToast } from "@/lib/toast";
import { recordImpact } from "@/lib/impactStats";
import { useLocale } from "@/hooks/useLocale";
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
  const locale = useLocale();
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

  const { suggestion, handleFilesSelected, accept, dismiss } = useSmartSuggestion(
    (files) => addFiles(files, targetFormat, quality)
  );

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

  const wasProcessingRef = useRef(false);
  useEffect(() => {
    if (wasProcessingRef.current && !stats.processing && stats.total > 0) {
      showToast(
        "success",
        locale === "en"
          ? `Converted ${doneCount}/${stats.total} images to ${targetFormat.toUpperCase()}!`
          : `Đã chuyển đổi xong ${doneCount}/${stats.total} ảnh sang ${targetFormat.toUpperCase()}!`
      );
      recordImpact(doneCount);
    }
    wasProcessingRef.current = stats.processing;
  }, [stats.processing, stats.total, doneCount, targetFormat, locale]);

  return (
    <div className="space-y-5">
      <UploadZone
        onFilesSelected={handleFilesSelected}
        acceptedTypes={SOURCE_ACCEPTED_TYPES}
        acceptedLabel={SOURCE_ACCEPTED_LABEL}
      />
      {suggestion && <SmartSuggestBanner suggestion={suggestion} onAccept={accept} onDismiss={dismiss} />}

      {items.length > 0 && (
        <>
          <ConversionSettings
            targetFormat={targetFormat}
            onTargetFormatChange={setTargetFormat}
            quality={quality}
            onQualityChange={setQuality}
            disabled={stats.processing}
          />

          {/* Action bar */}
          <div className="flex flex-wrap items-center gap-3">
            {stats.processing && (
              <span className="inline-flex items-center gap-2 text-sm font-medium text-primary">
                <Loader2 size={15} className="animate-spin" />
                {locale === "en" ? "Converting" : "Đang chuyển đổi"} ({doneCount}/{stats.total})...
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

          {/* Progress */}
          {stats.processing && (
            <ProgressBar value={(doneCount / stats.total) * 100} />
          )}

          {/* Done summary */}
          {!stats.processing && stats.total > 0 && (
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <CheckCircle2 size={15} className="shrink-0 text-success" />
              {locale === "en" ? "Converted" : "Đã chuyển đổi xong"}{" "}
              <span className="font-semibold text-slate-800">
                {doneCount}/{stats.total}
              </span>{" "}
              {locale === "en" ? "images." : "ảnh."}
            </div>
          )}

          {/* Image list */}
          <div className="space-y-2.5">
            {items.map((item) => (
              <ConvertPreviewCard key={item.id} item={item} onRemove={removeItem} />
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
