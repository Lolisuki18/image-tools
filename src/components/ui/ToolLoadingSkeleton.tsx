"use client";

import { useLocale } from "@/hooks/useLocale";

type ToolLoadingSkeletonProps = {
  heightClass?: string;
  label?: string;
};

/** Skeleton dùng chung cho fallback của mọi `dynamic(..., {ssr:false})` tool
 * nặng (react-image-crop, Canvas, WASM...) — thay cho hộp chữ trơn, cho cảm
 * giác nội dung sắp xuất hiện thay vì màn hình trống chờ đợi. */
export default function ToolLoadingSkeleton({
  heightClass = "h-48",
  label,
}: ToolLoadingSkeletonProps) {
  const locale = useLocale();
  const resolvedLabel = label ?? (locale === "en" ? "Loading tool…" : "Đang tải công cụ…");
  return (
    <div className="space-y-3">
      <div
        className={`shimmer flex ${heightClass} items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 text-sm text-slate-400 dark:border-slate-700 dark:text-slate-500`}
      >
        {resolvedLabel}
      </div>
      <div className="shimmer h-3 w-2/3 rounded-full" />
      <div className="shimmer h-3 w-1/2 rounded-full" />
    </div>
  );
}
