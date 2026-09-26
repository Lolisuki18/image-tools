"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, Sparkles, X } from "lucide-react";
import { getAvailableTools } from "@/lib/tools";

// Computed once at module level — safe because getAvailableTools() reads a
// static constant (tools array) that never changes at runtime.
const tools = getAvailableTools();

const MOBILE_NAV_ID = "mobile-nav";
const TOOLS_MENU_ID = "tools-menu";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const toolsMenuRef = useRef<HTMLDivElement>(null);

  // Đóng dropdown "Công cụ" khi bấm ra ngoài hoặc nhấn Escape — dropdown này
  // không phải <details>/<summary> nên phải tự bắt sự kiện thủ công.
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

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 font-bold text-slate-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary-dark text-white shadow-sm">
            <Sparkles size={16} />
          </span>
          <span className="text-base sm:text-lg">
            Hub Xử Lý{" "}
            <span className="text-gradient bg-gradient-to-r from-primary to-violet-500">
              Ảnh
            </span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 sm:flex">
          <Link
            href="/"
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition-all hover:bg-primary-light hover:text-primary"
          >
            Trang chủ
          </Link>

          <div ref={toolsMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setToolsOpen((open) => !open)}
              aria-expanded={toolsOpen}
              aria-controls={TOOLS_MENU_ID}
              className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
                toolsOpen
                  ? "bg-primary-light text-primary"
                  : "text-slate-600 hover:bg-primary-light hover:text-primary"
              }`}
            >
              Công cụ
              <ChevronDown
                size={15}
                className={`transition-transform duration-200 ${toolsOpen ? "rotate-180" : ""}`}
              />
            </button>

            {toolsOpen && (
              <div
                id={TOOLS_MENU_ID}
                className="absolute left-1/2 top-full mt-2 w-[min(640px,90vw)] -translate-x-1/2 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl"
              >
                <div className="grid grid-cols-2 gap-1">
                  {tools.map((tool) => {
                    const Icon = tool.icon;
                    return (
                      <Link
                        key={tool.slug}
                        href={`/${tool.slug}`}
                        onClick={() => setToolsOpen(false)}
                        className="flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-primary-light"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                          <Icon size={17} />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold text-slate-800">
                            {tool.name}
                          </span>
                          <span className="block truncate text-xs text-slate-500">
                            {tool.shortDescription}
                          </span>
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <Link
            href="/gioi-thieu"
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition-all hover:bg-primary-light hover:text-primary"
          >
            Giới thiệu
          </Link>
        </nav>

        {/* Mobile hamburger */}
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 sm:hidden"
          aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
          aria-expanded={menuOpen}
          aria-controls={MOBILE_NAV_ID}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <nav
          id={MOBILE_NAV_ID}
          className="flex flex-col gap-1 border-t border-slate-200 bg-white/95 px-4 py-3 sm:hidden"
        >
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-primary-light hover:text-primary"
          >
            Trang chủ
          </Link>

          <p className="mt-2 px-3 text-xs font-semibold uppercase tracking-widest text-slate-400">
            Công cụ
          </p>
          {tools.map((tool) => (
            <Link
              key={tool.slug}
              href={`/${tool.slug}`}
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-primary-light hover:text-primary"
            >
              {tool.name}
            </Link>
          ))}

          <Link
            href="/gioi-thieu"
            onClick={() => setMenuOpen(false)}
            className="mt-2 rounded-lg border-t border-slate-100 px-3 py-2 pt-3 text-sm font-medium text-slate-600 hover:bg-primary-light hover:text-primary"
          >
            Giới thiệu
          </Link>
        </nav>
      )}
    </header>
  );
}
