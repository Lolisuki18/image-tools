"use client";

import { Sparkles } from "lucide-react";
import { useImpactStats } from "@/lib/impactStats";
import { formatBytes } from "@/lib/format";
import { useLocale } from "@/hooks/useLocale";

/** "Your Impact" — nhắc lại giá trị đã tạo ra từ lịch sử cục bộ (số ảnh đã xử
 * lý + dung lượng tiết kiệm), chỉ hiện khi đã có dữ liệu thật (không hiện "0
 * ảnh" gây cảm giác trống trải cho người dùng mới). */
export default function ImpactBanner() {
  const locale = useLocale();
  const stats = useImpactStats();

  if (stats.imagesProcessed === 0) return null;

  return (
    <div className="animate-fade-slide-up flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-emerald-200/70 bg-emerald-50/70 px-5 py-3 text-center text-sm font-medium text-emerald-800 shadow-sm dark:border-emerald-800/50 dark:bg-emerald-950/30 dark:text-emerald-300">
      <Sparkles size={16} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
      {locale === "en" ? (
        <span>
          You&apos;ve processed{" "}
          <strong className="font-bold">{stats.imagesProcessed} image{stats.imagesProcessed === 1 ? "" : "s"}</strong>
          {stats.bytesSaved > 0 && (
            <>
              {" "}and saved{" "}
              <strong className="font-bold">{formatBytes(stats.bytesSaved)}</strong>
            </>
          )}{" "}
          of storage in this browser!
        </span>
      ) : (
        <span>
          Bạn đã xử lý{" "}
          <strong className="font-bold">{stats.imagesProcessed} ảnh</strong>
          {stats.bytesSaved > 0 && (
            <>
              {" "}
              và tiết kiệm được{" "}
              <strong className="font-bold">{formatBytes(stats.bytesSaved)}</strong>
            </>
          )}{" "}
          dung lượng máy tính trên trình duyệt này!
        </span>
      )}
    </div>
  );
}
