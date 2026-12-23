"use client";

import { usePathname, useRouter } from "next/navigation";
import { useLocale } from "@/hooks/useLocale";
import { localizedPath, stripLocale } from "@/lib/localePath";
import { carryState } from "@/lib/carriedState";
import { carryUploadOver } from "@/lib/pendingHandoff";
import Tooltip from "@/components/ui/Tooltip";

export default function LanguageToggle() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const isEn = locale === "en";
  const targetCode = isEn ? "VI" : "EN";
  const targetLabel = isEn ? "Switch to Vietnamese" : "Chuyển sang tiếng Anh";

  const switchLocale = () => {
    const target = isEn ? "vi" : "en";
    // Nhớ lựa chọn: script trong layout.tsx dùng nó để mở thẳng /en ở lần ghé sau.
    try {
      localStorage.setItem("locale", target);
    } catch {}
    carryState();
    carryUploadOver(stripLocale(pathname).slice(1));
    router.push(localizedPath(stripLocale(pathname), target));
  };

  return (
    <Tooltip label={targetLabel}>
      <button
        type="button"
        onClick={switchLocale}
        className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 text-xs font-bold text-slate-600 shadow-2xs backdrop-blur-sm transition-all duration-200 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
        // WCAG 2.5.3: tên truy cập phải chứa chữ đang hiển thị ("EN"/"VI").
        aria-label={`${targetCode} — ${targetLabel}`}
      >
        {targetCode}
      </button>
    </Tooltip>
  );
}
