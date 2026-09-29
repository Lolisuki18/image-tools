"use client";

import { Star } from "lucide-react";
import { useToolUsageCounts, getTopUsedTools } from "@/lib/toolUsage";
import { useLocale } from "@/hooks/useLocale";
import ToolCard from "@/components/tools/ToolCard";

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
