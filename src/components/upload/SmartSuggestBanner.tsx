"use client";

import { Sparkles, X } from "lucide-react";
import { formatBytes } from "@/lib/format";
import { useLocale } from "@/hooks/useLocale";
import { tools } from "@/lib/tools";
import type { SmartSuggestion } from "@/hooks/useSmartSuggestion";

type Props = {
  suggestion: SmartSuggestion;
  onAccept: () => void;
  onDismiss: () => void;
};

/** Banner gợi ý 1-click chuyển sang tool phù hợp hơn, hiện ngay sau khi phân
 * tích ảnh vừa upload (Phase 13.1 Smart Auto-Suggest). */
export default function SmartSuggestBanner({ suggestion, onAccept, onDismiss }: Props) {
  const locale = useLocale();
  const toolName =
    locale === "en"
      ? (tools.find((t) => t.slug === suggestion.toolSlug)?.nameEn ?? suggestion.toolName)
      : suggestion.toolName;

  const message =
    locale === "en"
      ? suggestion.reason === "heavy-file"
        ? `This image is quite large (${formatBytes(suggestion.file.size)}). Try "${toolName}"?`
        : suggestion.reason === "solid-background"
          ? `This image has a near-solid background. Try "${toolName}" now?`
          : `Your image is ready — try "${toolName}"?`
      : suggestion.reason === "heavy-file"
        ? `Ảnh này khá nặng (${formatBytes(suggestion.file.size)}). Thử "${suggestion.toolName}"?`
        : suggestion.reason === "solid-background"
          ? `Ảnh có nền gần như đồng màu. Thử "${suggestion.toolName}" ngay?`
          : `Ảnh đã sẵn sàng — thử "${suggestion.toolName}" này?`;

  return (
    <div className="motion-safe:animate-fade-slide-up flex items-center gap-3 rounded-xl border border-indigo-200/70 bg-indigo-50/70 px-4 py-2.5 text-sm text-indigo-800 shadow-sm dark:border-indigo-800/50 dark:bg-indigo-950/30 dark:text-indigo-300">
      <Sparkles size={16} className="shrink-0 text-indigo-600 dark:text-indigo-400" />
      <span className="flex-1">{message}</span>
      <button
        type="button"
        onClick={onAccept}
        className="shrink-0 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
      >
        {locale === "en" ? "Try it →" : "Dùng thử →"}
      </button>
      <button
        type="button"
        onClick={onDismiss}
        title={locale === "en" ? "Dismiss suggestion" : "Bỏ qua gợi ý"}
        aria-label={locale === "en" ? "Dismiss suggestion" : "Bỏ qua gợi ý"}
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-indigo-400 hover:bg-indigo-100 hover:text-indigo-600 dark:hover:bg-indigo-900/50"
      >
        <X size={14} />
      </button>
    </div>
  );
}
