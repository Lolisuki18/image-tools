"use client";

import { Download, Loader2, Trash2, TriangleAlert } from "lucide-react";
import { formatBytes } from "@/lib/format";
import type { ConvertImageItem } from "./types";

type ConvertPreviewCardProps = {
  item: ConvertImageItem;
  onRemove: (id: string) => void;
};

export default function ConvertPreviewCard({ item, onRemove }: ConvertPreviewCardProps) {
  const sizeDeltaPercent =
    item.status === "done" && item.convertedSize !== undefined
      ? Math.round(((item.convertedSize - item.originalSize) / item.originalSize) * 100)
      : null;

  return (
    <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-3">
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
        {/* eslint-disable-next-line @next/next/no-img-element -- blob URL thumbnail, no benefit from next/image optimization */}
        <img
          src={item.previewUrl}
          alt={item.file.name}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-slate-800">
          {item.outputFileName ?? item.file.name}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
          <span>{formatBytes(item.originalSize)}</span>
          {item.status === "done" && item.convertedSize !== undefined && (
            <>
              <span>→</span>
              <span className="font-medium text-slate-700">
                {formatBytes(item.convertedSize)}
              </span>
              {sizeDeltaPercent !== null && (
                <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-600">
                  {sizeDeltaPercent > 0 ? "+" : ""}
                  {sizeDeltaPercent}%
                </span>
              )}
            </>
          )}
          {item.status === "processing" && (
            <span className="flex items-center gap-1 text-blue-600">
              <Loader2 size={12} className="animate-spin" /> Đang chuyển đổi...
            </span>
          )}
          {item.status === "error" && (
            <span className="flex items-center gap-1 text-red-600">
              <TriangleAlert size={12} /> {item.errorMessage ?? "Lỗi khi chuyển đổi"}
            </span>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {item.status === "done" && item.convertedUrl && (
          <a
            href={item.convertedUrl}
            download={item.outputFileName ?? item.file.name}
            className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
          >
            <Download size={14} />
            Tải về
          </a>
        )}
        <button
          type="button"
          onClick={() => onRemove(item.id)}
          className="inline-flex items-center justify-center rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600"
          aria-label="Xóa ảnh"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}
