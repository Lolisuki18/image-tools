"use client";

import { useState } from "react";
import { Download, RefreshCw, ChevronsLeftRight } from "lucide-react";
import { formatBytes } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { saveBlob } from "@/lib/saveBlob";
import type { BgRemoveItem } from "./types";

type BgRemoveResultCardProps = {
  item: BgRemoveItem & { resultUrl: string; resultBlob: Blob; resultSize: number };
  onReset: () => void;
};

export default function BgRemoveResultCard({ item, onReset }: BgRemoveResultCardProps) {
  const [sliderValue, setSliderValue] = useState(50);

  const outputFileName = item.file.name.replace(/\.[^/.]+$/, "") + "_no-bg.png";
  const isPNGBigger = item.resultSize > item.originalSize;
  const sizeDiff = Math.abs(
    Math.round(((item.resultSize - item.originalSize) / item.originalSize) * 100),
  );

  return (
    <div className="space-y-4">
      {/* ── Before/After Drag Slider ── */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Gradient accent */}
        <div className="h-0.5 bg-gradient-to-r from-primary to-sky-400" />

        {/* Label */}
        <div className="flex items-center justify-between px-4 py-2.5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <ChevronsLeftRight size={14} />
            Kéo để so sánh trước / sau
          </div>
          <span className="text-xs text-slate-400">{Math.round(sliderValue)}%</span>
        </div>

        {/*
         * CSS-only Before/After Slider
         * Cấu trúc z-index (từ dưới lên):
         *   1. <img> gốc            — nền, luôn hiện toàn bộ
         *   2. <div> kết quả        — clip-path cắt theo slider, bg-checkerboard
         *   3. <div> thumb          — đường phân cách + nút tròn, pointer-events-none
         *   4. <input type="range"> — z-10, opacity-0, bắt MỌI sự kiện touch/drag
         *
         * pointer-events-none trên thumb div và cả 2 img là bắt buộc:
         * đảm bảo mọi thao tác vuốt đều đi vào range input tàng hình.
         */}
        <div className="relative select-none overflow-hidden bg-slate-100">
          {/* Ảnh gốc (luôn full width) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.originalUrl}
            alt="Ảnh gốc"
            className="block w-full pointer-events-none"
          />

          {/* Ảnh kết quả — cắt theo sliderValue, nền checkerboard */}
          <div
            className="absolute inset-0 bg-checkerboard pointer-events-none"
            style={{ clipPath: `inset(0 ${100 - sliderValue}% 0 0)` }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.resultUrl}
              alt="Ảnh đã xóa nền"
              className="w-full h-full object-cover pointer-events-none"
            />
          </div>

          {/* Đường phân cách + thumb tùy chỉnh */}
          <div
            aria-hidden
            className="absolute inset-y-0 pointer-events-none flex -translate-x-1/2 flex-col items-center"
            style={{ left: `${sliderValue}%` }}
          >
            {/* Đường dọc */}
            <div className="h-full w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.3)]" />
            {/* Nút tròn ở giữa */}
            <div className="absolute top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-lg ring-1 ring-slate-200">
              <ChevronsLeftRight size={14} className="text-slate-600" />
            </div>
          </div>

          {/* Input tàng hình — z-index cao nhất, bắt mọi sự kiện drag/touch */}
          <input
            type="range"
            min={0}
            max={100}
            step={0.5}
            value={sliderValue}
            onChange={(e) => setSliderValue(Number(e.target.value))}
            className="absolute inset-0 z-10 h-full w-full cursor-ew-resize opacity-0"
            aria-label="So sánh trước và sau khi xóa nền"
          />

          {/* Label góc */}
          <div className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-black/50 px-2 py-0.5 text-xs font-medium text-white">
            Gốc
          </div>
          <div className="pointer-events-none absolute bottom-2 right-2 rounded-full bg-primary/80 px-2 py-0.5 text-xs font-medium text-white">
            Đã xóa nền
          </div>
        </div>
      </div>

      {/* ── File info + Actions ── */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
        {/* Size info */}
        <div className="flex flex-1 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 min-w-0">
          <span>{formatBytes(item.originalSize)}</span>
          <span className="text-slate-300">→</span>
          <span className="font-medium text-slate-700">{formatBytes(item.resultSize)}</span>
          <Badge variant={isPNGBigger ? "default" : "success"}>
            {isPNGBigger ? `+${sizeDiff}%` : `-${sizeDiff}%`}
          </Badge>
          {isPNGBigger && (
            <span className="text-slate-400 italic">(PNG lossless + alpha channel)</span>
          )}
        </div>

        {/* Actions */}
        <div className="flex shrink-0 gap-2">
          <Button variant="ghost" size="sm" onClick={onReset}>
            <RefreshCw size={14} />
            Thử ảnh khác
          </Button>
          <button
            type="button"
            onClick={() => saveBlob(item.resultBlob, outputFileName)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-primary to-primary-dark px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-all hover:shadow-md hover:shadow-primary/20 active:scale-95"
          >
            <Download size={13} />
            Tải về PNG
          </button>
        </div>
      </div>
    </div>
  );
}
