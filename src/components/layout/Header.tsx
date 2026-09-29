"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  Menu,
  Sparkles,
  X,
  Search,
  ShieldCheck,
  Flame
} from "lucide-react";
import { getAvailableTools, getPopularTools, type ToolCategory } from "@/lib/tools";
import { useLocale } from "@/hooks/useLocale";
import DonateButton from "@/components/DonateButton";
import ThemeToggle from "@/components/layout/ThemeToggle";
import SoundToggle from "@/components/layout/SoundToggle";
import InstallButton from "@/components/layout/InstallButton";
import SaveFolderButton from "@/components/layout/SaveFolderButton";
import LanguageToggle from "@/components/layout/LanguageToggle";
import { openCommandPalette } from "@/hooks/useCommandPalette";

const allTools = getAvailableTools();
const popularTools = getPopularTools();

// Chuỗi hiển thị dùng chung cho Header — tra theo locale hiện tại (xem
// useLocale.ts). Chỉ bọc khung UI cố định của Header, KHÔNG đổi href của bất
// kỳ link nào (URL giữ nguyên hệt nhau ở cả 2 ngôn ngữ, xem Phần B của plan).
const T = {
  searchTitle: { vi: "Tìm công cụ (Ctrl+K)", en: "Search tools (Ctrl+K)" },
  searchLabel: { vi: "Tìm công cụ...", en: "Search tools..." },
  home: { vi: "Trang chủ", en: "Home" },
  toolsMenu: { vi: "Kho công cụ", en: "All Tools" },
  quickSearchSr: { vi: "Tìm nhanh công cụ", en: "Quick tool search" },
  quickSearchPlaceholder: { vi: "Tìm nhanh công cụ...", en: "Quick tool search..." },
  clearSearch: { vi: "Xóa từ khóa tìm kiếm", en: "Clear search" },
  tabAll: { vi: "Tất cả", en: "All" },
  tabImage: { vi: "Ảnh", en: "Image" },
  tabDocument: { vi: "PDF", en: "PDF" },
  tabAi: { vi: "AI", en: "AI" },
  tabUtility: { vi: "Tiện ích", en: "Utility" },
  popularTools: { vi: "Công cụ nổi bật", en: "Popular Tools" },
  noResults: { vi: "Không tìm thấy công cụ nào khớp từ khóa.", en: "No tools match your search." },
  safeBrowser: { vi: "100% xử lý an toàn tại trình duyệt", en: "100% safe, processed in your browser" },
  viewAll: { vi: "Xem toàn bộ", en: "View all" },
  toolsSuffix: { vi: "công cụ →", en: "tools →" },
  about: { vi: "Giới thiệu", en: "About" },
  mobileSearchTitle: { vi: "Tìm công cụ", en: "Search tools" },
  openToolsMenu: { vi: "Mở danh mục công cụ", en: "Open tools menu" },
  closeMenu: { vi: "Đóng menu", en: "Close menu" },
  drawerSearchPlaceholder: { vi: "Tìm công cụ...", en: "Search tools..." },
  toolsListLabel: { vi: "Danh sách công cụ", en: "Tools list" },
  aboutAndPrivacy: { vi: "Giới thiệu & Bảo mật", en: "About & Privacy" },
  privacyPolicy: { vi: "Chính sách bảo mật", en: "Privacy Policy" },
} as const;

// Mỗi category có màu nhận diện riêng khi active — khớp với ToolDirectory.tsx
// và categoryStyles trong ToolCard.tsx để nhất quán xuyên suốt trang.
const CATEGORY_TAB_ACTIVE_STYLES: Record<string, string> = {
  all: "bg-primary text-white shadow-xs",
  image: "bg-indigo-600 text-white shadow-xs",
  document: "bg-rose-600 text-white shadow-xs",
  ai: "bg-fuchsia-600 text-white shadow-xs",
  utility: "bg-amber-500 text-white shadow-xs",
};

// Viền trái nhận diện category khi hover, dùng cho danh sách tool trong drawer mobile
const CATEGORY_BORDER_HOVER: Record<string, string> = {
  image: "hover:border-l-indigo-500",
  document: "hover:border-l-rose-500",
  ai: "hover:border-l-fuchsia-500",
  utility: "hover:border-l-amber-500",
};

// Accent color mapping cho icon trong dropdown
const accentIconMap: Record<string, { icon: string; bg: string }> = {
  indigo:  { icon: "text-indigo-600 dark:text-indigo-400",  bg: "bg-indigo-50 dark:bg-indigo-950/60"  },
  sky:     { icon: "text-sky-600 dark:text-sky-400",     bg: "bg-sky-50 dark:bg-sky-950/60"     },
  emerald: { icon: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-50 dark:bg-emerald-950/60" },
  amber:   { icon: "text-amber-600 dark:text-amber-400",   bg: "bg-amber-50 dark:bg-amber-950/60"   },
  fuchsia: { icon: "text-fuchsia-600 dark:text-fuchsia-400", bg: "bg-fuchsia-50 dark:bg-fuchsia-950/60" },
  rose:    { icon: "text-rose-600 dark:text-rose-400",    bg: "bg-rose-50 dark:bg-rose-950/60"    },
  orange:  { icon: "text-orange-600 dark:text-orange-400",  bg: "bg-orange-50 dark:bg-orange-950/60"  },
  violet:  { icon: "text-violet-600 dark:text-violet-400",  bg: "bg-violet-50 dark:bg-violet-950/60"  },
  pink:    { icon: "text-pink-600 dark:text-pink-400",    bg: "bg-pink-50 dark:bg-pink-950/60"    },
  slate:   { icon: "text-slate-600 dark:text-slate-400",   bg: "bg-slate-100 dark:bg-slate-800/60"  },
};

function normalizeVietnamese(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .trim();
}

export default function Header() {
  const locale = useLocale();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<"all" | ToolCategory>("all");
  const [menuSearchQuery, setMenuSearchQuery] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);
  const headerSearchInputId = useId();

  const toolsMenuRef = useRef<HTMLDivElement>(null);

  // Hiệu ứng glass đậm hơn khi scroll
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock scroll khi mở mobile drawer
  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  // Đóng dropdown khi click ra ngoài hoặc Escape
  useEffect(() => {
    if (!toolsOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!toolsMenuRef.current?.contains(event.target as Node)) {
        setToolsOpen(false);
      }
    };
    const ARROW_KEYS = ["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"];
    const GRID_COLUMNS = 2;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setToolsOpen(false);
        return;
      }
      if (!ARROW_KEYS.includes(event.key)) return;
      const container = toolsMenuRef.current;
      if (!container) return;
      const links = Array.from(
        container.querySelectorAll<HTMLAnchorElement>("[data-tool-grid-link]")
      );
      if (links.length === 0) return;
      const activeIndex = links.indexOf(document.activeElement as HTMLAnchorElement);
      // Chưa focus vào ô nào trong lưới (đang gõ ở ô tìm kiếm...) — mũi tên
      // xuống sẽ nhảy thẳng vào ô đầu tiên thay vì không làm gì.
      if (activeIndex === -1) {
        if (event.key === "ArrowDown") {
          event.preventDefault();
          links[0]?.focus();
        }
        return;
      }
      let nextIndex = activeIndex;
      if (event.key === "ArrowRight") nextIndex = activeIndex + 1;
      else if (event.key === "ArrowLeft") nextIndex = activeIndex - 1;
      else if (event.key === "ArrowDown") nextIndex = activeIndex + GRID_COLUMNS;
      else if (event.key === "ArrowUp") nextIndex = activeIndex - GRID_COLUMNS;
      if (nextIndex >= 0 && nextIndex < links.length) {
        event.preventDefault();
        links[nextIndex]?.focus();
      }
    };
    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [toolsOpen]);

  // Lọc tools trong dropdown menu
  const filteredDropdownTools = useMemo(() => {
    const q = normalizeVietnamese(menuSearchQuery);
    return allTools.filter((tool) => {
      if (selectedCategory !== "all" && tool.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        normalizeVietnamese(tool.name).includes(q) ||
        normalizeVietnamese(tool.shortDescription).includes(q)
      );
    });
  }, [selectedCategory, menuSearchQuery]);

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-200 ${
          isScrolled
            ? "border-b border-slate-200/90 bg-white/90 shadow-sm backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-950/90"
            : "border-b border-slate-200/60 bg-white/75 backdrop-blur-md dark:border-slate-800/60 dark:bg-slate-950/75"
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          {/* Logo thương hiệu */}
          <Link
            href="/"
            className="group flex items-center gap-2.5 font-bold tracking-tight text-slate-900 transition-opacity hover:opacity-95 dark:text-white"
          >
            <img
              src="/logo.jpg"
              alt="Hub Xử Lý Ảnh"
              className="h-9 w-9 rounded-xl shadow-md shadow-primary/20 ring-1 ring-slate-900/5 transition-transform duration-200 group-hover:scale-105 dark:ring-white/10"
            />
            <div className="flex flex-col">
              <span className="text-base font-extrabold leading-none sm:text-lg">
                Hub Xử Lý{" "}
                <span className="text-gradient bg-gradient-to-r from-primary via-blue-500 to-sky-500">
                  Ảnh
                </span>{" "}
                &{" "}
                <span className="text-gradient bg-gradient-to-r from-primary via-blue-500 to-sky-500">
                  File
                </span>
              </span>
              <span className="mt-0.5 text-[10px] font-semibold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
                100% Client-side
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1.5 sm:flex">
            {/* Nút mở Command Palette (Phase 13.2) — điểm truy cập nhìn thấy
                được cho tính năng Ctrl+K, kèm badge phím tắt để "dạy" người
                dùng mới, giống pattern search-trigger của Linear/Vercel/GitHub Docs. */}
            <button
              type="button"
              onClick={openCommandPalette}
              title={T.searchTitle[locale]}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-400 transition-all hover:border-slate-300 hover:bg-white hover:text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-500 dark:hover:border-slate-700 dark:hover:bg-slate-800/60 dark:hover:text-slate-300"
            >
              <Search size={15} />
              <span className="hidden lg:inline">{T.searchLabel[locale]}</span>
              <kbd className="ml-0.5 hidden items-center rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 shadow-[0_1px_0_rgba(0,0,0,0.06)] lg:inline-flex dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                Ctrl K
              </kbd>
            </button>

            <Link
              href="/"
              className="rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-600 transition-all hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white"
            >
              {T.home[locale]}
            </Link>

            {/* Mega Dropdown "Công cụ" */}
            <div ref={toolsMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setToolsOpen((open) => !open)}
                aria-expanded={toolsOpen}
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition-all ${
                  toolsOpen
                    ? "bg-primary-light text-primary shadow-sm ring-1 ring-primary/20 dark:bg-blue-950/60 dark:text-blue-300 dark:ring-blue-500/30"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white"
                }`}
              >
                <span>{T.toolsMenu[locale]}</span>
                <ChevronDown
                  size={15}
                  className={`transition-transform duration-200 ${toolsOpen ? "rotate-180 text-primary dark:text-blue-400" : "text-slate-400"}`}
                />
              </button>

              {/* Mega Panel Dropdown */}
              {toolsOpen && (
                <div className="absolute left-1/2 top-full mt-3 w-[min(700px,94vw)] -translate-x-1/2 overflow-hidden rounded-3xl border border-slate-200/90 bg-white/95 p-4 shadow-2xl backdrop-blur-2xl ring-1 ring-slate-900/5 animate-in fade-in-50 zoom-in-95 duration-150 dark:border-slate-800 dark:bg-slate-900/95 dark:ring-white/10">
                  {/* Dropdown Header: Search & Category Pills */}
                  <div className="border-b border-slate-100 pb-3 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1">
                        <label htmlFor={headerSearchInputId} className="sr-only">
                          {T.quickSearchSr[locale]}
                        </label>
                        <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          id={headerSearchInputId}
                          type="text"
                          value={menuSearchQuery}
                          onChange={(e) => setMenuSearchQuery(e.target.value)}
                          placeholder={T.quickSearchPlaceholder[locale]}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-7 text-xs text-slate-800 placeholder-slate-400 transition-all focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900"
                        />
                        {menuSearchQuery && (
                          <button
                            type="button"
                            onClick={() => setMenuSearchQuery("")}
                            title={T.clearSearch[locale]}
                            aria-label={T.clearSearch[locale]}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                          >
                            <X size={13} />
                          </button>
                        )}
                      </div>

                      {/* Filter tabs */}
                      <div className="flex items-center gap-1">
                        {(
                          [
                            { id: "all", label: T.tabAll[locale] },
                            { id: "image", label: T.tabImage[locale] },
                            { id: "document", label: T.tabDocument[locale] },
                            { id: "ai", label: T.tabAi[locale] },
                            { id: "utility", label: T.tabUtility[locale] },
                          ] as const
                        ).map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setSelectedCategory(tab.id)}
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all ${
                              selectedCategory === tab.id
                                ? CATEGORY_TAB_ACTIVE_STYLES[tab.id]
                                : "text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Công cụ nổi bật — chỉ hiện khi chưa lọc/tìm gì */}
                  {!menuSearchQuery && selectedCategory === "all" && (
                    <div className="border-b border-slate-100 py-3 dark:border-slate-800">
                      <p className="flex items-center gap-1.5 px-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        <Flame size={12} className="text-amber-500" />
                        {T.popularTools[locale]}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5 px-1">
                        {popularTools.map((tool) => {
                          const Icon = tool.icon;
                          const accent = accentIconMap[tool.accentColor] ?? accentIconMap.indigo;
                          return (
                            <Link
                              key={tool.slug}
                              href={`/${tool.slug}`}
                              onClick={() => setToolsOpen(false)}
                              className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition-all hover:border-primary/40 hover:text-primary dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:border-blue-500/40 dark:hover:text-blue-400"
                            >
                              <Icon size={12} className={accent.icon} />
                              {locale === "en" ? tool.nameEn : tool.name}
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Dropdown Tools Grid */}
                  <div className="relative max-h-[360px] overflow-y-auto py-2 pr-1 scrollbar-thin">
                    {filteredDropdownTools.length > 0 ? (
                      <div className="grid grid-cols-2 gap-1.5">
                        {filteredDropdownTools.map((tool) => {
                          const Icon = tool.icon;
                          const accent = accentIconMap[tool.accentColor] ?? accentIconMap.indigo;

                          return (
                            <Link
                              key={tool.slug}
                              href={`/${tool.slug}`}
                              onClick={() => setToolsOpen(false)}
                              data-tool-grid-link
                              className="group flex items-start gap-3 rounded-2xl p-2.5 transition-all duration-150 hover:bg-primary-light/60 hover:shadow-xs dark:hover:bg-slate-800/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                            >
                              <span
                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${accent.bg} transition-transform duration-200 group-hover:scale-105`}
                              >
                                <Icon size={19} className={accent.icon} />
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="truncate text-xs font-bold text-slate-800 group-hover:text-primary dark:text-slate-200 dark:group-hover:text-blue-400">
                                    {locale === "en" ? tool.nameEn : tool.name}
                                  </span>
                                  {tool.category === "ai" && (
                                    <span className="rounded-sm bg-fuchsia-100 px-1 py-0.2 text-[9px] font-extrabold text-fuchsia-700 uppercase dark:bg-fuchsia-950 dark:text-fuchsia-300">
                                      AI
                                    </span>
                                  )}
                                </div>
                                <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500 dark:text-slate-400">
                                  {locale === "en" ? tool.shortDescriptionEn : tool.shortDescription}
                                </p>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                        {T.noResults[locale]}
                      </div>
                    )}
                    {/* Gợi ý còn thêm nội dung bên dưới khi danh sách dài phải cuộn */}
                    <div
                      aria-hidden
                      className="pointer-events-none sticky bottom-0 left-0 right-0 -mt-6 h-6 bg-gradient-to-t from-white to-transparent dark:from-slate-900"
                    />
                  </div>

                  {/* Dropdown Footer */}
                  <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <span className="flex items-center gap-1.5 text-emerald-600 font-medium dark:text-emerald-400">
                      <ShieldCheck size={14} />
                      {T.safeBrowser[locale]}
                    </span>
                    <Link
                      href="/#tools-explorer"
                      onClick={() => setToolsOpen(false)}
                      className="font-semibold text-primary hover:underline dark:text-blue-400"
                    >
                      {T.viewAll[locale]} {allTools.length} {T.toolsSuffix[locale]}
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/about"
              className="rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-600 transition-all hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white"
            >
              {T.about[locale]}
            </Link>

            {/* Dark Mode Switcher & Donate */}
            <div className="ml-2 flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
              <InstallButton />
              <SaveFolderButton />
              <SoundToggle />
              <LanguageToggle />
              <ThemeToggle />
              <DonateButton />
            </div>
          </nav>

          {/* Mobile Right Actions: Search, Install, Theme Toggle & Hamburger */}
          <div className="flex items-center gap-2 sm:hidden">
            <button
              type="button"
              onClick={openCommandPalette}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-xs hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              title={T.mobileSearchTitle[locale]}
              aria-label={T.mobileSearchTitle[locale]}
            >
              <Search size={18} />
            </button>
            <InstallButton />
            <LanguageToggle />
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-xs hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              title={T.openToolsMenu[locale]}
              aria-label={T.openToolsMenu[locale]}
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* ── Mobile Side Navigation Drawer ── */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 sm:hidden">
          {/* Backdrop blur */}
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity animate-in fade-in-50 duration-200"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer Slide Panel */}
          <div className="fixed inset-y-0 right-0 flex w-full max-w-xs flex-col bg-white shadow-2xl transition-transform animate-in slide-in-from-right duration-300 dark:bg-slate-950 dark:border-l dark:border-slate-800">
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <img
                  src="/logo.jpg"
                  alt="Hub Xử Lý Ảnh"
                  className="h-8 w-8 rounded-lg shadow-sm"
                />
                <span className="font-bold text-slate-900 dark:text-white">Hub Xử Lý Ảnh & File</span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                title={T.closeMenu[locale]}
                aria-label={T.closeMenu[locale]}
              >
                <X size={20} />
              </button>
            </div>

            {/* Drawer Search */}
            <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">
              <div className="relative">
                <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={menuSearchQuery}
                  onChange={(e) => setMenuSearchQuery(e.target.value)}
                  placeholder={T.drawerSearchPlaceholder[locale]}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500"
                />
              </div>
            </div>

            {/* Drawer Tool List */}
            <div className="flex-1 overflow-y-auto px-3 py-3">
              <p className="px-3 pb-2 text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
                {T.toolsListLabel[locale]} ({filteredDropdownTools.length})
              </p>
              <div className="space-y-1">
                {filteredDropdownTools.map((tool) => {
                  const Icon = tool.icon;
                  const accent = accentIconMap[tool.accentColor] ?? accentIconMap.indigo;

                  return (
                    <Link
                      key={tool.slug}
                      href={`/${tool.slug}`}
                      onClick={() => setDrawerOpen(false)}
                      className={`flex items-center gap-3 rounded-xl border-l-[3px] border-l-transparent px-3 py-2.5 transition-colors hover:bg-slate-100 dark:hover:bg-slate-900 ${
                        CATEGORY_BORDER_HOVER[tool.category] ?? "hover:border-l-primary"
                      }`}
                    >
                      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${accent.bg}`}>
                        <Icon size={16} className={accent.icon} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {locale === "en" ? tool.nameEn : tool.name}
                        </p>
                        <p className="truncate text-[10px] text-slate-400 dark:text-slate-500">
                          {locale === "en" ? tool.shortDescriptionEn : tool.shortDescription}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="border-t border-slate-100 bg-slate-50/80 p-4 space-y-3 dark:border-slate-800 dark:bg-slate-900/80">
              <div className="flex flex-col gap-1 text-xs text-slate-600 dark:text-slate-400">
                <Link
                  href="/about"
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-lg px-2 py-1.5 font-medium hover:bg-white dark:hover:bg-slate-800"
                >
                  {T.aboutAndPrivacy[locale]}
                </Link>
                <Link
                  href="/privacy-policy"
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-lg px-2 py-1.5 font-medium hover:bg-white dark:hover:bg-slate-800"
                >
                  {T.privacyPolicy[locale]}
                </Link>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-2">
                  <SaveFolderButton />
                  <SoundToggle />
                </div>
                <DonateButton variant="prominent" />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
