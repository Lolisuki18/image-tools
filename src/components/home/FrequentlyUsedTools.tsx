"use client";

import { Star, Clock } from "lucide-react";
import { useToolUsageCounts, getTopUsedTools } from "@/lib/toolUsage";
import { useFavorites } from "@/lib/favorites";
import { getAvailableTools, type Tool } from "@/lib/tools";
import { useLocale } from "@/hooks/useLocale";
import ToolCard from "@/components/tools/ToolCard";

function Row({
  title,
  icon,
  list,
}: {
  title: string;
  icon: React.ReactNode;
  list: Tool[];
}) {
  return (
    <section>
      <div className="mb-4 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
          {icon}
        </span>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h2>
      </div>
      <div className="flex flex-wrap gap-4">
        {list.map((tool) => (
          <div key={tool.slug} className="w-full sm:w-72">
            <ToolCard tool={tool} />
          </div>
        ))}
      </div>
    </section>
  );
}

export default function FrequentlyUsedTools() {
  const locale = useLocale();
  const counts = useToolUsageCounts();
  const favoriteSlugs = useFavorites();

  const available = getAvailableTools();
  const favorites = favoriteSlugs
    .map((slug) => available.find((t) => t.slug === slug))
    .filter((t): t is Tool => Boolean(t));
  // "Dùng gần đây" không lặp lại những tool đã ghim ở mục Yêu thích.
  const favoriteSet = new Set(favorites.map((t) => t.slug));
  const recent = getTopUsedTools(counts, 6)
    .filter((t) => !favoriteSet.has(t.slug))
    .slice(0, 3);

  if (favorites.length === 0 && recent.length === 0) return null;

  return (
    <div className="space-y-8">
      {favorites.length > 0 && (
        <Row
          title={locale === "en" ? "Your favorites" : "Công cụ yêu thích"}
          icon={<Star size={16} fill="currentColor" />}
          list={favorites}
        />
      )}
      {recent.length > 0 && (
        <Row
          title={locale === "en" ? "Frequently Used Tools" : "Công cụ thường dùng"}
          icon={<Clock size={16} />}
          list={recent}
        />
      )}
    </div>
  );
}
