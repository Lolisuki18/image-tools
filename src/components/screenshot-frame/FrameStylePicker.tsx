"use client";

import type { FrameStyle } from "@/lib/imageFrame";

const OPTIONS: { value: FrameStyle; label: string }[] = [
  { value: "macos", label: "macOS" },
  { value: "browser", label: "Trình duyệt" },
  { value: "plain", label: "Không khung" },
];

type FrameStylePickerProps = {
  value: FrameStyle;
  onChange: (value: FrameStyle) => void;
  disabled?: boolean;
};

export default function FrameStylePicker({ value, onChange, disabled }: FrameStylePickerProps) {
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
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
