"use client";

import { Download } from "lucide-react";
import { useInstallPrompt } from "@/hooks/useInstallPrompt";
import Tooltip from "@/components/ui/Tooltip";
import { useLocale } from "@/hooks/useLocale";

export default function InstallButton() {
  const locale = useLocale();
  const { canInstall, promptInstall } = useInstallPrompt();

  if (!canInstall) return null;

  return (
    <Tooltip label={locale === "en" ? "Install app" : "Cài đặt ứng dụng"}>
      <button
        type="button"
        onClick={promptInstall}
        className="group relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 text-slate-600 shadow-2xs backdrop-blur-sm transition-all duration-200 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
        aria-label={
          locale === "en" ? "Install Hub Xử Lý Ảnh" : "Cài đặt Hub Xử Lý Ảnh lên máy"
        }
      >
        <Download
          size={16}
          className="transition-transform duration-200 group-hover:-translate-y-0.5"
        />
      </button>
    </Tooltip>
  );
}
