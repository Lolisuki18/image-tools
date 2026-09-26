"use client";

import { Download, Loader2, Trash2, TriangleAlert, CheckCircle2 } from "lucide-react";
import { formatBytes } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import type { WatermarkItem } from "./types";

type WatermarkResultCardProps = {
  item: WatermarkItem;
  onRemove: (id: string) => void;
};

export default function WatermarkResultCard({ item, onRemove }: WatermarkResultCardProps) {
  const previewSrc = item.resultUrl ?? item.previewUrl;

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition-shadow hover:shadow-md">
      {/* Thumbnail */}
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-checkerboard">
        {/* eslint-disable-next-line @next/next/no-img-element -- blob URL thumbnail */}
        <img src={previewSrc} alt={item.file.name} className="h-full w-full object-cover" />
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

          {item.status === "pending" && (
            <span className="text-xs text-slate-400">Chờ áp dụng</span>
          )}
          {item.status === "processing" && (
            <span className="flex items-center gap-1 text-xs text-primary">
              <Loader2 size={11} className="animate-spin" />
              Đang xử lý...
            </span>
          )}
          {item.status === "error" && (
            <span className="flex items-center gap-1 text-xs text-red-500">
              <TriangleAlert size={11} />
              {item.errorMessage ?? "Lỗi khi xử lý"}
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex shrink-0 items-center gap-1.5">
        {item.status === "done" && item.resultUrl && (
          <a
            href={item.resultUrl}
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
