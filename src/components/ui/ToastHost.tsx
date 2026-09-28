"use client";

import { useSyncExternalStore } from "react";
import { CheckCircle2, XCircle, TriangleAlert, Info, X } from "lucide-react";
import { subscribeToasts, getToasts, getServerToasts, dismissToast, type ToastVariant } from "@/lib/toast";
import { useLocale } from "@/hooks/useLocale";

const ICONS: Record<ToastVariant, typeof CheckCircle2> = {
  success: CheckCircle2,
  error: XCircle,
  warning: TriangleAlert,
  info: Info,
};

const ICON_STYLES: Record<ToastVariant, string> = {
  success: "border-emerald-200/80 text-emerald-600 bg-emerald-50 dark:border-emerald-800/60 dark:text-emerald-400 dark:bg-emerald-950/60",
  error: "border-red-200/80 text-red-600 bg-red-50 dark:border-red-800/60 dark:text-red-400 dark:bg-red-950/60",
  warning: "border-amber-200/80 text-amber-600 bg-amber-50 dark:border-amber-800/60 dark:text-amber-400 dark:bg-amber-950/60",
  info: "border-blue-200/80 text-primary bg-blue-50 dark:border-blue-800/60 dark:text-blue-400 dark:bg-blue-950/60",
};

/** Host duy nhất render toàn bộ toast (mount 1 lần ở layout) — đọc store dùng
 * chung ở src/lib/toast.ts qua useSyncExternalStore, mọi nơi khác chỉ cần gọi
 * showToast() mà không cần biết tới component này. */
export default function ToastHost() {
  const locale = useLocale();
  const toasts = useSyncExternalStore(subscribeToasts, getToasts, getServerToasts);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[150] flex w-[calc(100%-2.5rem)] max-w-sm flex-col gap-2">
      {toasts.map((toast) => {
        const Icon = ICONS[toast.variant];
        return (
          <div
            key={toast.id}
            role="status"
            className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-xl motion-safe:animate-fade-slide-up dark:border-slate-800 dark:bg-[#111726] dark:text-slate-100"
          >
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${ICON_STYLES[toast.variant]}`}
            >
              <Icon size={15} />
            </span>
            <span className="flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label={locale === "en" ? "Dismiss notification" : "Đóng thông báo"}
              title={locale === "en" ? "Dismiss notification" : "Đóng thông báo"}
              className="shrink-0 text-slate-400 transition-colors hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
