"use client";

import { Check, Loader2, TriangleAlert } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";
import type { SplitPdfPageItem } from "./types";

type SplitPdfPageThumbnailProps = {
  page: SplitPdfPageItem;
  pageNumberInGrid: number;
  onToggle: (id: string) => void;
};

export default function SplitPdfPageThumbnail({
  page,
  pageNumberInGrid,
  onToggle,
}: SplitPdfPageThumbnailProps) {
  const locale = useLocale();

  return (
    <button
      type="button"
      onClick={() => page.status !== "error" && onToggle(page.id)}
      disabled={page.status === "error"}
      className={`animate-fade-slide-up rounded-xl border p-2 text-left shadow-sm transition-all duration-200 disabled:cursor-not-allowed ${
        page.selected
          ? "border-primary bg-primary/5 ring-1 ring-primary/30"
          : "border-slate-200 bg-white hover:border-slate-300"
      }`}
    >
      <div className="relative aspect-square overflow-hidden rounded-lg bg-slate-100">
        <span className="absolute left-1 top-1 z-10 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-900/70 px-1 text-[10px] font-semibold text-white">
          {pageNumberInGrid}
        </span>
        <span
          className={`absolute right-1 top-1 z-10 flex h-5 w-5 items-center justify-center rounded-full border-2 transition-colors ${
            page.selected
              ? "border-primary bg-primary text-white"
              : "border-white bg-white/70 text-transparent"
          }`}
        >
          <Check size={12} strokeWidth={3} />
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
            className={`h-full w-full object-contain transition-opacity ${page.selected ? "opacity-100" : "opacity-50"}`}
          />
        )}
      </div>
    </button>
  );
}
