"use client";

import type { FrameStyle } from "@/lib/imageFrame";
import { useLocale } from "@/hooks/useLocale";

const OPTIONS: { value: FrameStyle; labelVi: string; labelEn: string }[] = [
  { value: "macos", labelVi: "macOS", labelEn: "macOS" },
  { value: "browser", labelVi: "Trình duyệt", labelEn: "Browser" },
  { value: "plain", labelVi: "Không khung", labelEn: "No frame" },
];

type FrameStylePickerProps = {
  value: FrameStyle;
  onChange: (value: FrameStyle) => void;
  disabled?: boolean;
};

export default function FrameStylePicker({
  value,
  onChange,
  disabled,
}: FrameStylePickerProps) {
  const locale = useLocale();
  return (
    <div className="flex flex-wrap gap-2">
      {OPTIONS.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            disabled={disabled}
            onClick={() => onChange(opt.value)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
              active
                ? "bg-primary text-white shadow-sm"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {locale === "en" ? opt.labelEn : opt.labelVi}
          </button>
        );
      })}
    </div>
  );
}
