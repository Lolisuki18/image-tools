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
  SlidersHorizontal,
  ExternalLink,
  Heart
} from "lucide-react";
import { getAvailableTools, type ToolCategory } from "@/lib/tools";
import DonateButton from "@/components/DonateButton";

const allTools = getAvailableTools();

// Accent color mapping cho icon trong dropdown
const accentIconMap: Record<string, { icon: string; bg: string }> = {
  indigo:  { icon: "text-indigo-600",  bg: "bg-indigo-50"  },
  sky:     { icon: "text-sky-600",     bg: "bg-sky-50"     },
  emerald: { icon: "text-emerald-600", bg: "bg-emerald-50" },
  amber:   { icon: "text-amber-600",   bg: "bg-amber-50"   },
  fuchsia: { icon: "text-fuchsia-600", bg: "bg-fuchsia-50" },
  rose:    { icon: "text-rose-600",    bg: "bg-rose-50"    },
  orange:  { icon: "text-orange-600",  bg: "bg-orange-50"  },
  violet:  { icon: "text-violet-600",  bg: "bg-violet-50"  },
  pink:    { icon: "text-pink-600",    bg: "bg-pink-50"    },
  slate:   { icon: "text-slate-600",   bg: "bg-slate-100"  },
};

function normalizeVietnamese(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .trim();
}

export default function Header() {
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
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setToolsOpen(false);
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
            ? "border-b border-slate-200/90 bg-white/90 shadow-sm backdrop-blur-md"
            : "border-b border-slate-200/60 bg-white/75 backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          {/* Logo thương hiệu */}
          <Link 
            href="/" 
            className="group flex items-center gap-2.5 font-bold tracking-tight text-slate-900 transition-opacity hover:opacity-95"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-indigo-600 to-indigo-700 text-white shadow-md shadow-primary/20 ring-1 ring-white/30 transition-transform duration-200 group-hover:scale-105">
              <Sparkles size={17} className="transition-transform duration-300 group-hover:rotate-12" />
            </span>
            <div className="flex flex-col">
              <span className="text-base font-extrabold leading-none sm:text-lg">
                Hub Xử Lý{" "}
                <span className="text-gradient bg-gradient-to-r from-primary via-indigo-500 to-sky-500">
                  Ảnh
                </span>
              </span>
              <span className="mt-0.5 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                100% Client-side
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1.5 sm:flex">
            <Link
              href="/"
              className="rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-600 transition-all hover:bg-slate-100 hover:text-slate-900"
            >
              Trang chủ
            </Link>

            {/* Mega Dropdown "Công cụ" */}
            <div ref={toolsMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setToolsOpen((open) => !open)}
                aria-expanded={toolsOpen}
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition-all ${
                  toolsOpen
                    ? "bg-primary-light text-primary shadow-sm ring-1 ring-primary/20"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <span>Kho công cụ</span>
                <ChevronDown
                  size={15}
                  className={`transition-transform duration-200 ${toolsOpen ? "rotate-180 text-primary" : "text-slate-400"}`}
                />
              </button>

              {/* Mega Panel Dropdown */}
              {toolsOpen && (
                <div className="absolute left-1/2 top-full mt-3 w-[min(700px,94vw)] -translate-x-1/2 overflow-hidden rounded-3xl border border-slate-200/90 bg-white/95 p-4 shadow-2xl backdrop-blur-2xl ring-1 ring-slate-900/5 animate-in fade-in-50 zoom-in-95 duration-150">
                  {/* Dropdown Header: Search & Category Pills */}
                  <div className="border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1">
                        <label htmlFor={headerSearchInputId} className="sr-only">
                          Tìm nhanh công cụ
                        </label>
                        <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          id={headerSearchInputId}
                          type="text"
                          value={menuSearchQuery}
                          onChange={(e) => setMenuSearchQuery(e.target.value)}
                          placeholder="Tìm nhanh công cụ..."
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-7 text-xs text-slate-800 placeholder-slate-400 transition-all focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                        />
                        {menuSearchQuery && (
                          <button
                            type="button"
                            onClick={() => setMenuSearchQuery("")}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                          >
                            <X size={13} />
                          </button>
                        )}
                      </div>

                      {/* Filter tabs */}
                      <div className="flex items-center gap-1">
                        {(
                          [
                            { id: "all", label: "Tất cả" },
                            { id: "image", label: "Ảnh" },
                            { id: "document", label: "PDF" },
                            { id: "ai", label: "AI" },
                            { id: "utility", label: "Tiện ích" },
                          ] as const
                        ).map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setSelectedCategory(tab.id)}
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all ${
                              selectedCategory === tab.id
                                ? "bg-primary text-white shadow-xs"
                                : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Dropdown Tools Grid */}
                  <div className="max-h-[360px] overflow-y-auto py-2 pr-1 scrollbar-thin">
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
                              className="group flex items-start gap-3 rounded-2xl p-2.5 transition-all duration-150 hover:bg-primary-light/60 hover:shadow-xs"
                            >
                              <span
                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${accent.bg} transition-transform duration-200 group-hover:scale-105`}
                              >
                                <Icon size={19} className={accent.icon} />
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="truncate text-xs font-bold text-slate-800 group-hover:text-primary">
                                    {tool.name}
                                  </span>
                                  {tool.category === "ai" && (
                                    <span className="rounded-sm bg-fuchsia-100 px-1 py-0.2 text-[9px] font-extrabold text-fuchsia-700 uppercase">
                                      AI
                                    </span>
                                  )}
                                </div>
                                <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500">
                                  {tool.shortDescription}
                                </p>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="py-8 text-center text-xs text-slate-500">
                        Không tìm thấy công cụ nào khớp từ khóa.
                      </div>
                    )}
                  </div>

                  {/* Dropdown Footer */}
                  <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1.5 text-emerald-600 font-medium">
                      <ShieldCheck size={14} />
                      100% xử lý an toàn tại trình duyệt
                    </span>
                    <Link
                      href="/#tools-explorer"
                      onClick={() => setToolsOpen(false)}
                      className="font-semibold text-primary hover:underline"
                    >
                      Xem toàn bộ 16 công cụ →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/gioi-thieu"
              className="rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-600 transition-all hover:bg-slate-100 hover:text-slate-900"
            >
              Giới thiệu
            </Link>

            {/* Donate CTA button nhỏ */}
            <div className="ml-2 pl-2 border-l border-slate-200">
              <DonateButton />
            </div>
          </nav>

          {/* Mobile hamburger button */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-xs hover:bg-slate-50 sm:hidden"
            aria-label="Mở danh mục công cụ"
          >
            <Menu size={20} />
          </button>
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
          <div className="fixed inset-y-0 right-0 flex w-full max-w-xs flex-col bg-white shadow-2xl transition-transform animate-in slide-in-from-right duration-300">
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white shadow-sm">
                  <Sparkles size={16} />
                </span>
                <span className="font-bold text-slate-900">Hub Xử Lý Ảnh</span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Đóng menu"
              >
                <X size={20} />
              </button>
            </div>

            {/* Drawer Search */}
            <div className="border-b border-slate-100 px-4 py-3">
              <div className="relative">
                <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={menuSearchQuery}
                  onChange={(e) => setMenuSearchQuery(e.target.value)}
                  placeholder="Tìm công cụ..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            {/* Drawer Tool List */}
            <div className="flex-1 overflow-y-auto px-3 py-3">
              <p className="px-3 pb-2 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                Danh sách công cụ ({filteredDropdownTools.length})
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
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-slate-100"
                    >
                      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${accent.bg}`}>
                        <Icon size={16} className={accent.icon} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-slate-800">
                          {tool.name}
                        </p>
                        <p className="truncate text-[10px] text-slate-400">
                          {tool.shortDescription}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="border-t border-slate-100 bg-slate-50/80 p-4 space-y-3">
              <div className="flex flex-col gap-1 text-xs text-slate-600">
                <Link
                  href="/gioi-thieu"
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-lg px-2 py-1.5 font-medium hover:bg-white"
                >
                  Giới thiệu &amp; Bảo mật
                </Link>
                <Link
                  href="/chinh-sach-bao-mat"
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-lg px-2 py-1.5 font-medium hover:bg-white"
                >
                  Chính sách bảo mật
                </Link>
              </div>

              <div className="pt-1">
                <DonateButton />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
