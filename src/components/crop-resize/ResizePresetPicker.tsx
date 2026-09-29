"use client";

import { useLocale } from "@/hooks/useLocale";

type PresetOption = { labelVi: string; labelEn: string; value: number | null };

const OPTIONS: PresetOption[] = [
  { labelVi: "Giữ nguyên", labelEn: "Original", value: null },
  { labelVi: "1920px", labelEn: "1920px", value: 1920 },
  { labelVi: "1280px", labelEn: "1280px", value: 1280 },
  { labelVi: "1080px", labelEn: "1080px", value: 1080 },
  { labelVi: "720px", labelEn: "720px", value: 720 },
];

type ResizePresetPickerProps = {
  value: number | null;
  onChange: (value: number | null) => void;
  disabled?: boolean;
};

export default function ResizePresetPicker({
  value,
  onChange,
  disabled,
}: ResizePresetPickerProps) {
  const locale = useLocale();
  return (
    <div className="flex flex-wrap gap-2">
      {OPTIONS.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.labelVi}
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
