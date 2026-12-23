"use client";

import { useSyncExternalStore } from "react";
import { Sun, Moon } from "lucide-react";
import Tooltip from "@/components/ui/Tooltip";
import { useLocale } from "@/hooks/useLocale";

type Listener = () => void;
const listeners = new Set<Listener>();

function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return document.documentElement.classList.contains("dark");
}

function getServerSnapshot() {
  return false;
}

function setTheme(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark);
  localStorage.setItem("theme", dark ? "dark" : "light");
  listeners.forEach((listener) => listener());
}

export default function ThemeToggle() {
  const isDark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const isEn = useLocale() === "en";
  const label = isDark
    ? isEn
      ? "Light mode"
      : "Giao diện sáng"
    : isEn
      ? "Dark mode"
      : "Giao diện tối";

  return (
    <Tooltip label={label}>
      <button
        type="button"
        onClick={() => setTheme(!isDark)}
        className="group relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 text-slate-600 shadow-2xs backdrop-blur-sm transition-all duration-200 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
        aria-label={label}
      >
        {isDark ? (
          <Sun
            size={17}
            className="text-amber-400 transition-transform duration-300 group-hover:rotate-45"
          />
        ) : (
          <Moon
            size={17}
            className="text-slate-600 transition-transform duration-300 group-hover:-rotate-12 dark:text-slate-300"
          />
        )}
      </button>
    </Tooltip>
  );
}
