"use client";

import { ChevronsLeftRight } from "lucide-react";
import BeforeAfterSlider from "@/components/ui/BeforeAfterSlider";
import { useLocale } from "@/hooks/useLocale";
import type { BgRemoveItem } from "./types";

type BgRemoveResultCardProps = {
  item: BgRemoveItem & { resultUrl: string; resultBlob: Blob; resultSize: number };
  interactive?: boolean;
};

export default function BgRemoveResultCard({
  item,
  interactive = true,
}: BgRemoveResultCardProps) {
  const locale = useLocale();
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="h-0.5 bg-linear-to-r from-primary to-sky-400" />
      <div className="flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-slate-500">
        <ChevronsLeftRight size={14} />
        {locale === "en"
          ? "Drag to compare before / after"
          : "Kéo để so sánh trước / sau"}
      </div>
      <BeforeAfterSlider
        beforeUrl={item.originalUrl}
        afterUrl={item.resultUrl}
        beforeLabel={locale === "en" ? "Original" : "Gốc"}
        afterLabel={locale === "en" ? "Background removed" : "Đã xóa nền"}
        interactive={interactive}
      />
    </div>
  );
}
