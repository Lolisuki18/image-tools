"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { useInstallPrompt } from "@/hooks/useInstallPrompt";

const DISMISS_KEY = "installPromptDismissed";
const SHOW_DELAY_MS = 30000;

/** Banner "Cài ứng dụng" — chỉ Chrome/Edge/Android bắn ra sự kiện
 * beforeinstallprompt khi trang đạt tiêu chuẩn PWA (manifest + icons hợp lệ).
 * Hiện sau 30s kể từ khi sự kiện đó bắn ra, trừ khi người dùng đã bấm "Để sau"
 * ở lần trước (lưu localStorage) hoặc đã cài đặt (appinstalled). Bấm "Để sau"
 * chỉ ẩn banner này — nút icon cài đặt trên Header (InstallButton) vẫn còn
 * đó để cài đặt lại bất cứ lúc nào, vì cùng đọc chung useInstallPrompt(). */
export default function InstallPrompt() {
  const { canInstall, promptInstall } = useInstallPrompt();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!canInstall) return;
    if (localStorage.getItem(DISMISS_KEY) === "1") return;

    const showTimer = setTimeout(() => setVisible(true), SHOW_DELAY_MS);
    return () => clearTimeout(showTimer);
  }, [canInstall]);

  const dismiss = () => {
    setVisible(false);
    localStorage.setItem(DISMISS_KEY, "1");
  };

  const install = async () => {
    await promptInstall();
    setVisible(false);
  };

  if (!visible || !canInstall) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[140] flex justify-center px-4 pb-4 motion-safe:animate-fade-slide-up sm:justify-end sm:pr-6">
      <div className="flex w-full max-w-sm items-start gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xl dark:border-slate-800 dark:bg-[#111726]">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-primary dark:bg-blue-950/60 dark:text-blue-400">
          <Download size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-slate-900 dark:text-white">Cài Hub Xử Lý Ảnh lên máy</p>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Dùng nhanh hơn như một ứng dụng, không cần mở trình duyệt mỗi lần.
          </p>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={install}
              className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-primary-dark"
            >
              Cài ngay
            </button>
            <button
              type="button"
              onClick={dismiss}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              Để sau
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={dismiss}
          title="Đóng"
          aria-label="Đóng"
          className="shrink-0 text-slate-400 transition-colors hover:text-slate-600 dark:hover:text-slate-200"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
