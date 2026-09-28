"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Trash2, Wand2 } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import SmartSuggestBanner from "@/components/upload/SmartSuggestBanner";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import DownloadAllButton from "@/components/ui/DownloadAllButton";
import FloatingQueuePanel from "@/components/ui/FloatingQueuePanel";
import { showToast } from "@/lib/toast";
import { recordImpact } from "@/lib/impactStats";
import { useSmartSuggestion } from "@/hooks/useSmartSuggestion";
import { loadDrawable, type Drawable } from "@/lib/imageLoader";
import type { WatermarkConfig } from "@/lib/imageCanvas";
import { useWatermarker } from "./useWatermarker";
import WatermarkConfigPanel from "./WatermarkConfigPanel";
import WatermarkLivePreview from "./WatermarkLivePreview";
import WatermarkResultCard from "./WatermarkResultCard";
import { useLocale } from "@/hooks/useLocale";

const DEFAULT_CONFIG: WatermarkConfig = {
  mode: "logo",
  position: "bottom-right",
  opacity: 70,
  scalePercent: 20,
};

export default function WatermarkTool() {
  const locale = useLocale();
  const [config, setConfig] = useState<WatermarkConfig>(DEFAULT_CONFIG);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  // Lưu kèm file đã decode để suy ra logoDrawable hợp lệ — tránh setState(null)
  // đồng bộ ngay trong effect khi logoFile đổi (chỉ setState bên trong .then()).
  const [loadedLogo, setLoadedLogo] = useState<{ file: File; drawable: Drawable } | null>(null);
  const logoDrawable = logoFile && loadedLogo?.file === logoFile ? loadedLogo.drawable : null;
  const { items, stats, addFiles, applyToAll, removeItem, clearAll, downloadAllAsZip } =
    useWatermarker();
  const { suggestion, handleFilesSelected, accept, dismiss } = useSmartSuggestion(addFiles);

  // Không bao giờ chủ động close() logo — nó được nhiều lệnh gọi
  // compositeWatermarkToBlob đồng thời + live preview dùng chung, chỉ thay
  // thế bằng bản mới khi logoFile đổi, bản cũ tự bị GC khi hết tham chiếu.
  useEffect(() => {
    if (!logoFile) return;
    let cancelled = false;
    loadDrawable(logoFile).then((drawable) => {
      if (!cancelled) setLoadedLogo({ file: logoFile, drawable });
    });
    return () => {
      cancelled = true;
    };
  }, [logoFile]);

  const canApply =
    items.length > 0 &&
    !stats.processing &&
    (config.mode === "logo" ? Boolean(logoDrawable) : config.text.trim().length > 0);
  const canDownloadZip = stats.done >= 2;

  const wasProcessingRef = useRef(false);
  useEffect(() => {
    if (wasProcessingRef.current && !stats.processing && stats.done > 0) {
      showToast(
        "success",
        locale === "en"
          ? `Watermarked ${stats.done}/${stats.total} images!`
          : `Đã đóng dấu xong ${stats.done}/${stats.total} ảnh!`
      );
      recordImpact(stats.done);
    }
    wasProcessingRef.current = stats.processing;
  }, [stats.processing, stats.done, stats.total, locale]);

  return (
    <div className="space-y-5">
      <UploadZone onFilesSelected={handleFilesSelected} />
      {suggestion && <SmartSuggestBanner suggestion={suggestion} onAccept={accept} onDismiss={dismiss} />}

      {items.length > 0 && (
        <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
          <div className="space-y-4">
            <WatermarkConfigPanel
              config={config}
              onConfigChange={setConfig}
              logoFile={logoFile}
              onLogoFileChange={setLogoFile}
              disabled={stats.processing}
            />
          </div>

          <div className="space-y-4">
            {/* Action bar */}
            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="primary"
                onClick={() => applyToAll(config, logoDrawable)}
                disabled={!canApply}
              >
                {stats.processing ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    {locale === "en" ? "Applying" : "Đang áp dụng"} ({stats.done}/{stats.total})...
                  </>
                ) : (
                  <>
                    <Wand2 size={15} />
                    {locale === "en" ? "Apply to all" : "Áp dụng cho tất cả"}
                  </>
                )}
              </Button>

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

            {stats.processing && <ProgressBar value={(stats.done / stats.total) * 100} />}

            {/* Image list */}
            <div className="space-y-2.5">
              {items.map((item) => (
                <WatermarkResultCard key={item.id} item={item} onRemove={removeItem} />
              ))}
            </div>

            {/* Xem trước — đặt ngay dưới danh sách ảnh sẽ tải về cho dễ đối chiếu */}
            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-700">
                {locale === "en" ? "Preview" : "Xem trước"}
              </p>
              <WatermarkLivePreview item={items[0]} config={config} logoDrawable={logoDrawable} />
            </div>
          </div>
        </div>
      )}

      <FloatingQueuePanel
        total={stats.total}
        done={stats.done}
        processing={stats.processing}
        itemLabel={locale === "en" ? "images" : "ảnh"}
      />
    </div>
  );
}
