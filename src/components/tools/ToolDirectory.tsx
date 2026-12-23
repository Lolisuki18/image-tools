"use client";

import type { CSSProperties } from "react";
import { useCallback, useId, useMemo, useRef, useState } from "react";
import {
  Search,
  X,
  Sparkles,
  SlidersHorizontal,
  Image as ImageIcon,
  FileText,
  Cpu,
  Wrench,
} from "lucide-react";
import type { ToolCategory } from "@/lib/tools";
import { tools as defaultTools } from "@/lib/tools";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { toolMatchesQuery } from "@/lib/textSearch";
import { useLocale } from "@/hooks/useLocale";
import ToolCard from "./ToolCard";

interface ToolDirectoryProps {
  initialTools?: typeof defaultTools;
}

type CategoryOption = {
  id: "all" | ToolCategory;
  label: string;
  icon: typeof ImageIcon;
};

const CATEGORIES_VI: CategoryOption[] = [
  { id: "all", label: "Tất cả công cụ", icon: SlidersHorizontal },
  { id: "image", label: "Xử lý ảnh", icon: ImageIcon },
  { id: "document", label: "Tài liệu & PDF", icon: FileText },
  { id: "ai", label: "Trí tuệ nhân tạo (AI)", icon: Cpu },
  { id: "utility", label: "Tiện ích & Khác", icon: Wrench },
];

const CATEGORIES_EN: CategoryOption[] = [
  { id: "all", label: "All Tools", icon: SlidersHorizontal },
  { id: "image", label: "Image", icon: ImageIcon },
  { id: "document", label: "Documents & PDF", icon: FileText },
  { id: "ai", label: "Artificial Intelligence (AI)", icon: Cpu },
  { id: "utility", label: "Utilities & More", icon: Wrench },
];

const T = {
  heading: { vi: "Kho công cụ xử lý", en: "Tool Library" },
  subheading: {
    vi: "Chọn công cụ bạn cần hoặc nhập từ khóa để tìm kiếm nhanh",
    en: "Pick the tool you need, or type a keyword to search quickly",
  },
  searchSr: { vi: "Tìm công cụ", en: "Search tools" },
  searchPlaceholder: {
    vi: "Tìm công cụ (nén ảnh, qr, pdf...)",
    en: "Search tools (compress, qr, pdf...)",
  },
  clearSearch: { vi: "Xóa từ khóa tìm kiếm", en: "Clear search" },
  slashHint: {
    vi: "Nhấn phím / để focus nhanh vào ô tìm kiếm",
    en: "Press / to quickly focus the search box",
  },
  showingPrefix: { vi: "Đang hiển thị", en: "Showing" },
  showingMiddle: { vi: "trên tổng số", en: "of" },
  showingSuffix: { vi: "công cụ", en: "tools" },
  forKeyword: { vi: "cho từ khóa", en: "for" },
  resetFilters: { vi: "Đặt lại bộ lọc", en: "Reset filters" },
  emptyTitle: { vi: "Không tìm thấy công cụ phù hợp", en: "No matching tools found" },
  emptyDescPrefix: {
    vi: "Rất tiếc, không có công cụ nào khớp với từ khóa",
    en: "Sorry, no tools match the keyword",
  },
  emptyDescSuffix: {
    vi: "Bạn hãy thử tìm kiếm với cụm từ khác nhé!",
    en: "Try searching with a different term!",
  },
  seeAll: { vi: "Xem tất cả công cụ", en: "View all tools" },
} as const;

const ACTIVE_TAB_STYLES: Record<CategoryOption["id"], string> = {
  all: "bg-primary text-white shadow-md shadow-primary/25",
  image: "bg-indigo-600 text-white shadow-md shadow-indigo-500/25",
  document: "bg-rose-600 text-white shadow-md shadow-rose-500/25",
  ai: "bg-fuchsia-600 text-white shadow-md shadow-fuchsia-500/25",
  utility: "bg-amber-500 text-white shadow-md shadow-amber-500/25",
};

export default function ToolDirectory({
  initialTools = defaultTools,
}: ToolDirectoryProps = {}) {
  const locale = useLocale();
  const CATEGORIES = locale === "en" ? CATEGORIES_EN : CATEGORIES_VI;
  const tools = initialTools;
  const [activeCategory, setActiveCategory] = useState<"all" | ToolCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputId = useId();
  const searchInputRef = useRef<HTMLInputElement>(null);

  useKeyboardShortcut(
    "/",
    useCallback((e: KeyboardEvent) => {
      e.preventDefault();
      searchInputRef.current?.focus();
    }, [])
  );
  useKeyboardShortcut(
    "Escape",
    useCallback(() => {
      if (document.activeElement !== searchInputRef.current) return;
      setSearchQuery("");
      searchInputRef.current?.blur();
    }, []),
    { allowInInputs: true }
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: tools.length,
      image: 0,
      document: 0,
      ai: 0,
      utility: 0,
    };
    for (const tool of tools) {
      if (counts[tool.category] !== undefined) {
        counts[tool.category]++;
      }
    }
    return counts;
  }, [tools]);

  // Lọc tools theo category và search
  const filteredTools = useMemo(() => {
    return tools.filter((tool) => {
      // Lọc category
      if (activeCategory !== "all" && tool.category !== activeCategory) {
        return false;
      }
      return toolMatchesQuery(tool, searchQuery);
    });
  }, [tools, activeCategory, searchQuery]);

  const handleResetFilters = () => {
    setActiveCategory("all");
    setSearchQuery("");
  };

  return (
    <section
      id="tools-explorer"
      className="mx-auto max-w-6xl px-4 py-12 [contain-intrinsic-size:auto_3000px] [content-visibility:auto] sm:px-6"
    >
      {/*Control Bar: Search & Category Filter  */}
      <div className="mb-8 space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {T.heading[locale]}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {T.subheading[locale]}
            </p>
          </div>

          {/* Search box */}
          <div className="relative w-full sm:w-80">
            <label htmlFor={searchInputId} className="sr-only">
              {T.searchSr[locale]}
            </label>
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
              <Search size={18} />
            </div>
            <input
              ref={searchInputRef}
              id={searchInputId}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={T.searchPlaceholder[locale]}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-9 text-sm text-slate-800 placeholder-slate-400 shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-slate-800 dark:bg-[#111726] dark:text-white dark:placeholder-slate-500 dark:focus:border-blue-500 dark:focus:ring-blue-500/20"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                title={T.clearSearch[locale]}
                aria-label={T.clearSearch[locale]}
              >
                <X size={16} />
              </button>
            ) : (
              <div className="absolute inset-y-0 right-3 hidden items-center sm:flex">
                <kbd
                  aria-hidden
                  title={T.slashHint[locale]}
                  className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-500"
                >
                  /
                </kbd>
              </div>
            )}
          </div>
        </div>

        {/*  Category Tabs  */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1 scrollbar-none">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const count = categoryCounts[cat.id] ?? 0;
            const isActive = activeCategory === cat.id;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? ACTIVE_TAB_STYLES[cat.id]
                    : "border border-slate-200/80 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111726] dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800/80"
                }`}
              >
                <Icon
                  size={14}
                  className={
                    isActive ? "text-white" : "text-slate-500 dark:text-slate-400"
                  }
                />
                <span>{cat.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                    isActive
                      ? "bg-black/20 text-white"
                      : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/*  Results Info Bar  */}
      <div className="mb-6 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <div>
          {T.showingPrefix[locale]}{" "}
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {filteredTools.length}
          </span>{" "}
          {T.showingMiddle[locale]} {tools.length} {T.showingSuffix[locale]}
          {searchQuery && (
            <span>
              {" "}
              {T.forKeyword[locale]} &ldquo;
              <span className="font-semibold text-primary dark:text-blue-400">
                {searchQuery}
              </span>
              &rdquo;
            </span>
          )}
        </div>

        {(searchQuery || activeCategory !== "all") && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="text-xs font-semibold text-primary hover:underline dark:text-blue-400"
          >
            {T.resetFilters[locale]}
          </button>
        )}
      </div>

      {/*  Tool Grid  */}
      {filteredTools.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTools.map((tool, index) => (
            <div
              key={tool.slug}
              className="animate-fade-slide-up"
              style={{ "--delay": Math.min(index, 11) * 45 } as CSSProperties}
            >
              <ToolCard tool={tool} />
            </div>
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white/50 px-6 py-16 text-center dark:border-slate-800 dark:bg-[#111726]/40">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
            <Sparkles size={26} />
          </div>
          <h3 className="mt-4 text-base font-semibold text-slate-800 dark:text-slate-200">
            {T.emptyTitle[locale]}
          </h3>
          <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {T.emptyDescPrefix[locale]} &ldquo;{searchQuery}&rdquo;.{" "}
            {T.emptyDescSuffix[locale]}
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:bg-primary-dark"
          >
            {T.seeAll[locale]}
          </button>
        </div>
      )}
    </section>
  );
}
