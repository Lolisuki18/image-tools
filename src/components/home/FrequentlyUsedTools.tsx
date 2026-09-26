"use client";

import { Star } from "lucide-react";
import { useToolUsageCounts, getTopUsedTools } from "@/lib/toolUsage";
import ToolCard from "@/components/tools/ToolCard";

/** "Công cụ thường dùng" — suy ra từ số lượt ghé thăm trang tool thực tế (lưu
 * cục bộ), không phải danh sách biên tập cố định như POPULAR_TOOL_SLUGS. Chỉ
 * hiện khi đã có ít nhất 1 tool được ghé thăm từ trước. */
export default function FrequentlyUsedTools() {
  const counts = useToolUsageCounts();
  const topTools = getTopUsedTools(counts, 3);

  if (topTools.length === 0) return null;

  return (
    <section className="mx-auto max-w-5xl px-4 pb-2 sm:px-6">
      <div className="mb-4 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
          <Star size={16} />
        </span>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Công cụ thường dùng</h2>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {topTools.map((tool) => (
          <ToolCard key={tool.slug} tool={tool} />
        ))}
      </div>
    </section>
  );
}
