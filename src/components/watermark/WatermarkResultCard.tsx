"use client";

import { useState } from "react";
import {
  Download,
  Loader2,
  Trash2,
  TriangleAlert,
  CheckCircle2,
  Columns2,
  Copy,
  Check,
  ExternalLink,
} from "lucide-react";
import { formatBytes } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import Tooltip from "@/components/ui/Tooltip";
import CircularProgressRing from "@/components/ui/CircularProgressRing";
import ImageCompareModal from "@/components/ui/ImageCompareModal";
import ContextMenu from "@/components/ui/ContextMenu";
import { copyImageUrlToClipboard } from "@/lib/clipboardImage";
import { saveBlob } from "@/lib/saveBlob";
import { showToast } from "@/lib/toast";
import { useExitTransition } from "@/hooks/useExitTransition";
import { useContextMenu } from "@/hooks/useContextMenu";
import { useLocale } from "@/hooks/useLocale";
import type { WatermarkItem } from "./types";

type WatermarkResultCardProps = {
  item: WatermarkItem;
  onRemove: (id: string) => void;
};

export default function WatermarkResultCard({
  item,
  onRemove,
}: WatermarkResultCardProps) {
  const locale = useLocale();
  const { exiting, requestRemove } = useExitTransition(() => onRemove(item.id));
  const [showCompare, setShowCompare] = useState(false);
  const [copied, setCopied] = useState(false);
  const contextMenu = useContextMenu();
  const previewSrc = item.resultUrl ?? item.previewUrl;

  const handleCopy = async () => {
    if (!item.resultUrl) return;
    const ok = await copyImageUrlToClipboard(item.resultUrl);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      showToast(
        "error",
        locale === "en"
          ? "This browser doesn't support copying images to the clipboard"
          : "Trình duyệt này chưa hỗ trợ sao chép ảnh vào clipboard"
      );
    }
  };

  return (
    <div
      className={`list-item-exit animate-fade-slide-up flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition-shadow hover:shadow-md ${exiting ? "is-exiting" : ""}`}
    >
      {/* Thumbnail */}
      <div className="relative h-16 w-16 shrink-0">
        <div className="h-full w-full overflow-hidden rounded-xl border border-slate-200 bg-checkerboard">
          {/* eslint-disable-next-line @next/next/no-img-element -- blob URL thumbnail */}
          <img
            src={previewSrc}
            alt={item.file.name}
            onContextMenu={
              item.status === "done" && item.resultUrl ? contextMenu.open : undefined
            }
            className="h-full w-full object-cover"
          />
          {item.status === "processing" && (
            <div className="absolute inset-0 rounded-xl bg-slate-900/35" />
          )}
          {item.status === "done" && (
            <span className="absolute bottom-0.5 right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-success text-white shadow-sm">
              <CheckCircle2 size={11} />
            </span>
          )}
        </div>
        {item.status === "processing" && <CircularProgressRing />}
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-800">
          {item.outputFileName ?? item.file.name}
        </p>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-xs text-slate-400">{formatBytes(item.originalSize)}</span>

          {item.status === "pending" && (
            <span className="text-xs text-slate-400">
              {locale === "en" ? "Waiting to apply" : "Chờ áp dụng"}
            </span>
          )}
          {item.status === "processing" && (
            <span className="flex items-center gap-1 text-xs text-primary">
              <Loader2 size={11} className="animate-spin" />
              {locale === "en" ? "Processing..." : "Đang xử lý..."}
            </span>
          )}
          {item.status === "error" && (
            <span className="flex items-center gap-1 text-xs text-red-500">
              <TriangleAlert size={11} />
              {item.errorMessage ??
                (locale === "en" ? "Processing error" : "Lỗi khi xử lý")}
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex shrink-0 items-center gap-1.5">
        {item.status === "done" && item.resultUrl && (
          <>
            <Tooltip
              label={locale === "en" ? "Compare before/after" : "So sánh trước/sau"}
            >
              <Button
                variant="ghost"
                size="sm"
                className="!px-1.5"
                onClick={() => setShowCompare(true)}
                aria-label={
                  locale === "en" ? "Compare before/after" : "So sánh trước/sau"
                }
              >
                <Columns2 size={14} />
              </Button>
            </Tooltip>
            <Tooltip
              label={
                copied
                  ? locale === "en"
                    ? "Copied"
                    : "Đã sao chép"
                  : locale === "en"
                    ? "Copy image"
                    : "Sao chép ảnh"
              }
            >
              <Button
                variant="ghost"
                size="sm"
                className="!px-1.5"
                onClick={handleCopy}
                aria-label={
                  locale === "en"
                    ? "Copy image to clipboard"
                    : "Sao chép ảnh vào clipboard"
                }
              >
                {copied ? (
                  <Check size={14} className="text-emerald-600" />
                ) : (
                  <Copy size={14} />
                )}
              </Button>
            </Tooltip>
            <button
              type="button"
              onClick={() =>
                saveBlob(item.resultBlob!, item.outputFileName ?? item.file.name)
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-primary to-primary-dark px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-all hover:shadow-md hover:shadow-primary/20 active:scale-95"
            >
              <Download size={13} />
              {locale === "en" ? "Download" : "Tải về"}
            </button>
          </>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={requestRemove}
          className="p-1.5 text-slate-400 hover:text-red-500"
          title={locale === "en" ? "Remove image" : "Xóa ảnh"}
          aria-label={locale === "en" ? "Remove image" : "Xóa ảnh"}
        >
          <Trash2 size={15} />
        </Button>
      </div>

      {showCompare && item.resultUrl && (
        <ImageCompareModal
          beforeUrl={item.previewUrl}
          afterUrl={item.resultUrl}
          onClose={() => setShowCompare(false)}
        />
      )}

      {contextMenu.position && item.resultUrl && (
        <ContextMenu
          position={contextMenu.position}
          onClose={contextMenu.close}
          items={[
            {
              label: locale === "en" ? "Download" : "Tải về",
              icon: Download,
              onClick: () =>
                saveBlob(item.resultBlob!, item.outputFileName ?? item.file.name),
            },
            {
              label: locale === "en" ? "Copy image" : "Sao chép ảnh",
              icon: Copy,
              onClick: handleCopy,
            },
            {
              label: locale === "en" ? "Open in new tab" : "Mở trong tab mới",
              icon: ExternalLink,
              onClick: () => window.open(item.resultUrl, "_blank", "noopener,noreferrer"),
            },
            {
              label: locale === "en" ? "Remove" : "Xóa",
              icon: Trash2,
              onClick: requestRemove,
              danger: true,
            },
          ]}
        />
      )}
    </div>
  );
}
