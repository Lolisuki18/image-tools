"use client";

import { useLocale, setLocale } from "@/hooks/useLocale";
import Tooltip from "@/components/ui/Tooltip";

/** Nút chuyển ngôn ngữ Việt/Anh — mirror đúng khuôn ThemeToggle.tsx (cùng
 * kích thước, cùng dùng Tooltip) nhưng không đổi URL: chỉ đổi chữ hiển thị ở
 * khung UI dùng chung (Header/Footer/trang chủ/4 trang thông tin), lưu lựa
 * chọn vào localStorage qua useLocale(). */
export default function LanguageToggle() {
  const locale = useLocale();
  const isEn = locale === "en";

  return (
    <Tooltip label={isEn ? "Switch to Vietnamese" : "Chuyển sang tiếng Anh"}>
      <button
        type="button"
        onClick={() => setLocale(isEn ? "vi" : "en")}
        className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 text-xs font-bold text-slate-600 shadow-2xs backdrop-blur-sm transition-all duration-200 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
        aria-label={isEn ? "Switch to Vietnamese" : "Chuyển sang tiếng Anh"}
      >
        {isEn ? "VI" : "EN"}
      </button>
    </Tooltip>
  );
}
