"use client";

import { Maximize2, Minimize2 } from "lucide-react";
import Tooltip from "@/components/ui/Tooltip";
import { useZenMode, setZenMode, toggleZenMode } from "@/hooks/useZenMode";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { useLocale } from "@/hooks/useLocale";

const T = {
  exitTooltip: { vi: "Thoát chế độ Zen (phím F)", en: "Exit Zen mode (press F)" },
  enterTooltip: {
    vi: "Chế độ Zen — tập trung làm việc (phím F)",
    en: "Zen mode — focus mode (press F)",
  },
  exitAria: { vi: "Thoát chế độ Zen", en: "Exit Zen mode" },
  enterAria: { vi: "Bật chế độ Zen", en: "Enable Zen mode" },
} as const;

export default function ZenModeToggle() {
  const locale = useLocale();
  const zenMode = useZenMode();

  useKeyboardShortcut("f", () => toggleZenMode());
  useKeyboardShortcut("Escape", () => {
    if (zenMode) setZenMode(false);
  });

  return (
    <div className={`fixed bottom-24 left-5 z-[70] ${zenMode ? "" : "max-sm:hidden"}`}>
      <Tooltip
        label={zenMode ? T.exitTooltip[locale] : T.enterTooltip[locale]}
        side="top"
        align="start"
      >
        <button
          type="button"
          onClick={toggleZenMode}
          aria-pressed={zenMode}
          aria-label={zenMode ? T.exitAria[locale] : T.enterAria[locale]}
          className={`flex h-11 w-11 items-center justify-center rounded-full shadow-lg backdrop-blur-md transition-all active:scale-90 ${
            zenMode
              ? "bg-primary text-white shadow-primary/30 hover:brightness-110"
              : "border border-slate-200/90 bg-white/90 text-slate-500 hover:border-primary/40 hover:text-primary dark:border-slate-700/90 dark:bg-slate-900/90 dark:text-slate-400"
          }`}
        >
          {zenMode ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
        </button>
      </Tooltip>
    </div>
  );
}
