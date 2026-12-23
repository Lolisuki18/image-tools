"use client";

import { PictureInPicture2 } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";

type PipToggleButtonProps = {
  isOpen: boolean;
  onToggle: () => void;
};

export default function PipToggleButton({ isOpen, onToggle }: PipToggleButtonProps) {
  const isEn = useLocale() === "en";
  const label = isOpen
    ? isEn
      ? "Close floating window"
      : "Đóng cửa sổ nổi"
    : isEn
      ? "Show progress in a floating window"
      : "Mở tiến trình trong cửa sổ nổi";
  return (
    <button
      type="button"
      onClick={onToggle}
      title={label}
      aria-label={label}
      aria-pressed={isOpen}
      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-colors ${
        isOpen
          ? "bg-primary/10 text-primary"
          : "text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
      }`}
    >
      <PictureInPicture2 size={14} />
    </button>
  );
}
