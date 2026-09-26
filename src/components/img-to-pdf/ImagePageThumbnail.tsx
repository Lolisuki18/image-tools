"use client";

import { ChevronLeft, ChevronRight, RotateCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import Tooltip from "@/components/ui/Tooltip";
import { useExitTransition } from "@/hooks/useExitTransition";
import type { ImagePageItem } from "./types";

type ImagePageThumbnailProps = {
  item: ImagePageItem;
  numberInGrid: number;
  isFirst: boolean;
  isLast: boolean;
  onRotate: (id: string) => void;
  onDelete: (id: string) => void;
  onMove: (id: string, direction: "left" | "right") => void;
};

export default function ImagePageThumbnail({
  item,
  numberInGrid,
  isFirst,
  isLast,
  onRotate,
  onDelete,
  onMove,
}: ImagePageThumbnailProps) {
  const { exiting, requestRemove } = useExitTransition(() => onDelete(item.id));

  return (
    <div
      className={`grid-item-exit animate-fade-slide-up rounded-xl border border-slate-200 bg-white p-2 shadow-sm transition-all duration-200 ${exiting ? "is-exiting" : ""}`}
    >
      <div className="relative aspect-square overflow-hidden rounded-lg bg-checkerboard">
        <span className="absolute left-1 top-1 z-10 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-900/70 px-1 text-[10px] font-semibold text-white">
          {numberInGrid}
        </span>

        {/* eslint-disable-next-line @next/next/no-img-element -- blob URL preview */}
        <img
          src={item.previewUrl}
          alt={`Ảnh ${numberInGrid}`}
          className="h-full w-full object-contain transition-transform duration-200"
          style={{ transform: `rotate(${item.rotation}deg)` }}
        />
      </div>

      <p className="mt-1.5 truncate text-[10px] text-slate-400" title={item.file.name}>
        {item.file.name}
      </p>

      <div className="mt-1 flex items-center justify-between gap-0.5">
        <Tooltip label="Chuyển ảnh sang trái">
          <Button
            variant="ghost"
            size="sm"
            className="!px-1.5"
            disabled={isFirst}
            onClick={() => onMove(item.id, "left")}
            aria-label="Chuyển ảnh sang trái"
          >
            <ChevronLeft size={14} />
          </Button>
        </Tooltip>
        <Tooltip label="Xoay 90 độ">
          <Button
            variant="ghost"
            size="sm"
            className="!px-1.5"
            onClick={() => onRotate(item.id)}
            aria-label="Xoay 90 độ"
          >
            <RotateCw size={14} />
          </Button>
        </Tooltip>
        <Tooltip label="Chuyển ảnh sang phải">
          <Button
            variant="ghost"
            size="sm"
            className="!px-1.5"
            disabled={isLast}
            onClick={() => onMove(item.id, "right")}
            aria-label="Chuyển ảnh sang phải"
          >
            <ChevronRight size={14} />
          </Button>
        </Tooltip>
        <Tooltip label="Xóa ảnh này">
          <Button
            variant="ghost"
            size="sm"
            className="!px-1.5 hover:text-red-500"
            onClick={requestRemove}
            aria-label="Xóa ảnh này"
          >
            <Trash2 size={14} />
          </Button>
        </Tooltip>
      </div>
    </div>
  );
}
