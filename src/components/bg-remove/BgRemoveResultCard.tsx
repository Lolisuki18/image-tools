"use client";

import { ChevronsLeftRight } from "lucide-react";
import BeforeAfterSlider from "@/components/ui/BeforeAfterSlider";
import { useLocale } from "@/hooks/useLocale";
import type { BgRemoveItem } from "./types";

type BgRemoveResultCardProps = {
  item: BgRemoveItem & { resultUrl: string; resultBlob: Blob; resultSize: number };
  /** false khi vùng preview đang ở "chế độ Pan" (Giai đoạn 1 — xem
   * ZoomToolbar trong BgRemoveTool.tsx) — tắt hẳn khả năng kéo-để-so-sánh để
   * nhường thao tác kéo cho pan. */
  interactive?: boolean;
};

/** Card chứa slider so sánh Trước/Sau — phần thông tin dung lượng + nút hành
 * động đã chuyển sang sidebar của SplitPane trong `BgRemoveTool.tsx` (Giai
 * đoạn 1), không còn nằm trong component này. */
export default function BgRemoveResultCard({ item, interactive = true }: BgRemoveResultCardProps) {
  const locale = useLocale();
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="h-0.5 bg-gradient-to-r from-primary to-sky-400" />
      <div className="flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-slate-500">
        <ChevronsLeftRight size={14} />
        {locale === "en" ? "Drag to compare before / after" : "Kéo để so sánh trước / sau"}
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
