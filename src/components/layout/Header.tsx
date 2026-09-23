"use client";

import Link from "next/link";
import { useState } from "react";
import { Sparkles, Menu, X } from "lucide-react";
import { getAvailableTools } from "@/lib/tools";

// Computed once at module level — safe because getAvailableTools() reads a
// static constant (tools array) that never changes at runtime.
const navLinks = [
  { href: "/", label: "Trang chủ" },
  ...getAvailableTools().map((tool) => ({
    href: `/${tool.slug}`,
    label: tool.name,
  })),
  { href: "/gioi-thieu", label: "Giới thiệu" },
];

const MOBILE_NAV_ID = "mobile-nav";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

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
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition-all hover:bg-primary-light hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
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
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-primary-light hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
