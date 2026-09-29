"use client";

import { useLocale } from "@/hooks/useLocale";

type AspectOption = { labelVi: string; labelEn: string; value: number | undefined };

const OPTIONS: AspectOption[] = [
  { labelVi: "16:9", labelEn: "16:9", value: 16 / 9 },
  { labelVi: "1:1", labelEn: "1:1", value: 1 },
  { labelVi: "4:3", labelEn: "4:3", value: 4 / 3 },
  { labelVi: "Tự do", labelEn: "Free", value: undefined },
];

type AspectRatioPickerProps = {
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  disabled?: boolean;
};

export default function AspectRatioPicker({
  value,
  onChange,
  disabled,
}: AspectRatioPickerProps) {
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
