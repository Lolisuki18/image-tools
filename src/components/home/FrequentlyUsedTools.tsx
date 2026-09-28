"use client";

import { Star } from "lucide-react";
import { useToolUsageCounts, getTopUsedTools } from "@/lib/toolUsage";
import { useLocale } from "@/hooks/useLocale";
import ToolCard from "@/components/tools/ToolCard";

/** "Công cụ thường dùng" — suy ra từ số lượt ghé thăm trang tool thực tế (lưu
 * cục bộ), không phải danh sách biên tập cố định như POPULAR_TOOL_SLUGS. Chỉ
 * hiện khi đã có ít nhất 1 tool được ghé thăm từ trước. */
export default function FrequentlyUsedTools() {
  const locale = useLocale();
  const counts = useToolUsageCounts();
  const topTools = getTopUsedTools(counts, 3);

  if (topTools.length === 0) return null;

  return (
    <section>
      <div className="mb-4 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
          <Star size={16} />
        </span>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          {locale === "en" ? "Frequently Used Tools" : "Công cụ thường dùng"}
        </h2>
      </div>
      {/* flex + bề rộng cố định (KHÔNG dùng grid-cols-3) — danh sách này có thể
          chỉ có 1-2 tool (mới dùng vài lần), grid 3 cột sẽ để lại 1-2 ô trống
          trông như thiếu thẻ; flex để mỗi thẻ giữ đúng kích thước tự nhiên và
          chỉ chiếm đúng phần không gian nó cần. */}
      <div className="flex flex-wrap gap-4">
        {topTools.map((tool) => (
          <div key={tool.slug} className="w-full sm:w-72">
            <ToolCard tool={tool} />
          </div>
        ))}
      </div>
    </section>
  );
}
