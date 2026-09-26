"use client";

import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

export default function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setMounted(true);
    const hasDarkClass = document.documentElement.classList.contains("dark");
    setIsDark(hasDarkClass);
  }, []);

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);

    if (nextDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  // Tránh hydration mismatch bằng cách render placeholder cùng kích thước trước khi mount
  if (!mounted) {
    return (
      <div 
        className="h-9 w-9 rounded-xl border border-slate-200/80 bg-white/50 opacity-50 dark:border-slate-800 dark:bg-slate-900/50" 
        aria-hidden="true" 
      />
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="group relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 text-slate-600 shadow-2xs backdrop-blur-sm transition-all duration-200 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
      aria-label={isDark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"}
      title={isDark ? "Giao diện sáng" : "Giao diện tối"}
    >
      {isDark ? (
        <Sun size={17} className="text-amber-400 transition-transform duration-300 group-hover:rotate-45" />
      ) : (
        <Moon size={17} className="text-slate-600 transition-transform duration-300 group-hover:-rotate-12 dark:text-slate-300" />
      )}
    </button>
  );
}
