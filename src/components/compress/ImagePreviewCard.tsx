"use client";

import { Download, Loader2, Trash2, TriangleAlert, CheckCircle2 } from "lucide-react";
import { formatBytes } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { CompressImageItem } from "./types";

type ImagePreviewCardProps = {
  item: CompressImageItem;
  onRemove: (id: string) => void;
};

export default function ImagePreviewCard({ item, onRemove }: ImagePreviewCardProps) {
  const reduction =
    item.status === "done" && item.compressedSize !== undefined
      ? Math.max(0, Math.round((1 - item.compressedSize / item.originalSize) * 100))
      : null;

  // Show checkerboard for files that are (or were originally) PNG with transparency.
  // - Before compression: base it on the original file MIME type.
  // - After compression with WebP toggle: outputFileName ends in .webp → NOT PNG.
  // - After compression without toggle: outputFileName ends in .png → still PNG.
  const isPNG = (() => {
    if (item.outputFileName) {
      return item.outputFileName.endsWith(".png");
    }
    return item.file.type === "image/png";
  })();

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition-shadow hover:shadow-md">
      {/* Thumbnail */}
      <div
        className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-200 ${isPNG ? "bg-checkerboard" : "bg-slate-100"}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- blob URL thumbnail */}
        <img
          src={item.previewUrl}
          alt={item.file.name}
          className="h-full w-full object-cover"
        />
        {/* Done checkmark overlay */}
        {item.status === "done" && (
          <span className="absolute bottom-0.5 right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-success text-white shadow-sm">
            <CheckCircle2 size={11} />
          </span>
        )}
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-800">
          {item.outputFileName ?? item.file.name}
        </p>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-xs text-slate-400">{formatBytes(item.originalSize)}</span>

          {item.status === "done" && item.compressedSize !== undefined && (
            <>
              <span className="text-xs text-slate-300">→</span>
              <span className="text-xs font-medium text-slate-700">
                {formatBytes(item.compressedSize)}
              </span>
              {reduction !== null && reduction > 0 && (
                <Badge variant="success">-{reduction}%</Badge>
              )}
              {reduction === 0 && (
                <Badge variant="default">Không thay đổi</Badge>
              )}
            </>
          )}

          {item.status === "processing" && (
            <span className="flex items-center gap-1 text-xs text-primary">
              <Loader2 size={11} className="animate-spin" />
              Đang nén...
            </span>
          )}

          {item.status === "error" && (
            <span className="flex items-center gap-1 text-xs text-red-500">
              <TriangleAlert size={11} />
              {item.errorMessage ?? "Lỗi khi nén"}
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex shrink-0 items-center gap-1.5">
        {item.status === "done" && item.compressedUrl && (
          <a
            href={item.compressedUrl}
            download={item.outputFileName ?? item.file.name}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-primary to-primary-dark px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-all hover:shadow-md hover:shadow-primary/20 active:scale-95"
          >
            <Download size={13} />
            Tải về
          </a>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onRemove(item.id)}
          className="p-1.5 text-slate-400 hover:text-red-500"
          title="Xóa ảnh"
          aria-label="Xóa ảnh"
        >
          <Trash2 size={15} />
        </Button>
      </div>
    </div>
  );
}
