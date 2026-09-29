"use client";

import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  RotateCw,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import Tooltip from "@/components/ui/Tooltip";
import { useExitTransition } from "@/hooks/useExitTransition";
import { useLocale } from "@/hooks/useLocale";
import type { PdfPageItem } from "./types";

type PdfPageThumbnailProps = {
  page: PdfPageItem;
  pageNumberInGrid: number;
  isFirst: boolean;
  isLast: boolean;
  onRotate: (id: string) => void;
  onDelete: (id: string) => void;
  onMove: (id: string, direction: "left" | "right") => void;
};

export default function PdfPageThumbnail({
  page,
  pageNumberInGrid,
  isFirst,
  isLast,
  onRotate,
  onDelete,
  onMove,
}: PdfPageThumbnailProps) {
  const locale = useLocale();
  const { exiting, requestRemove } = useExitTransition(() => onDelete(page.id));

  return (
    <div
      className={`grid-item-exit animate-fade-slide-up rounded-xl border border-slate-200 bg-white p-2 shadow-sm transition-all duration-200 ${exiting ? "is-exiting" : ""}`}
    >
      <div className="relative aspect-square overflow-hidden rounded-lg bg-slate-100">
        <span className="absolute left-1 top-1 z-10 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-900/70 px-1 text-[10px] font-semibold text-white">
          {pageNumberInGrid}
        </span>

        {page.status === "loading" && (
          <div className="flex h-full w-full items-center justify-center">
            <Loader2 size={22} className="animate-spin text-primary" />
          </div>
        )}

        {page.status === "error" && (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 px-2 text-center">
            <TriangleAlert size={20} className="text-red-500" />
            <span className="text-[10px] text-red-600">
              {page.errorMessage ??
                (locale === "en" ? "Rendering error" : "Lỗi khi hiển thị")}
            </span>
          </div>
        )}

        {page.status === "ready" && page.thumbnailUrl && (
          /* eslint-disable-next-line @next/next/no-img-element -- data URL thumbnail, no benefit from next/image optimization */
          <img
            src={page.thumbnailUrl}
            alt={
              locale === "en" ? `Page ${pageNumberInGrid}` : `Trang ${pageNumberInGrid}`
            }
            className="h-full w-full object-contain transition-transform duration-200"
            style={{ transform: `rotate(${page.rotation}deg)` }}
          />
        )}
      </div>

      <p
        className="mt-1.5 truncate text-[10px] text-slate-400"
        title={page.sourceFileName}
      >
        {page.sourceFileName}
      </p>

      <div className="mt-1 flex items-center justify-between gap-0.5">
        <Tooltip label={locale === "en" ? "Move page left" : "Chuyển trang sang trái"}>
          <Button
            variant="ghost"
            size="sm"
            className="!px-1.5"
            disabled={isFirst}
            onClick={() => onMove(page.id, "left")}
            aria-label={locale === "en" ? "Move page left" : "Chuyển trang sang trái"}
          >
            <ChevronLeft size={14} />
          </Button>
        </Tooltip>
        <Tooltip label={locale === "en" ? "Rotate 90 degrees" : "Xoay 90 độ"}>
          <Button
            variant="ghost"
            size="sm"
            className="!px-1.5"
            onClick={() => onRotate(page.id)}
            aria-label={locale === "en" ? "Rotate 90 degrees" : "Xoay 90 độ"}
          >
            <RotateCw size={14} />
          </Button>
        </Tooltip>
        <Tooltip label={locale === "en" ? "Move page right" : "Chuyển trang sang phải"}>
          <Button
            variant="ghost"
            size="sm"
            className="!px-1.5"
            disabled={isLast}
            onClick={() => onMove(page.id, "right")}
            aria-label={locale === "en" ? "Move page right" : "Chuyển trang sang phải"}
          >
            <ChevronRight size={14} />
          </Button>
        </Tooltip>
        <Tooltip label={locale === "en" ? "Remove this page" : "Xóa trang này"}>
          <Button
            variant="ghost"
            size="sm"
            className="!px-1.5 hover:text-red-500"
            onClick={requestRemove}
            aria-label={locale === "en" ? "Remove this page" : "Xóa trang này"}
          >
            <Trash2 size={14} />
          </Button>
        </Tooltip>
      </div>
    </div>
  );
}
