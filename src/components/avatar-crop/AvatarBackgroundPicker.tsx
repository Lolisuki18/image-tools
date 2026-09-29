"use client";

import { useLocale } from "@/hooks/useLocale";

type BgOption = { id: string; labelVi: string; labelEn: string; color: string | null };

const BG_OPTIONS: BgOption[] = [
  { id: "none", labelVi: "Trong suốt", labelEn: "Transparent", color: null },
  { id: "pink", labelVi: "Hồng pastel", labelEn: "Pastel pink", color: "#fbcfe8" },
  { id: "blue", labelVi: "Xanh dương pastel", labelEn: "Pastel blue", color: "#bfdbfe" },
  { id: "green", labelVi: "Xanh lá pastel", labelEn: "Pastel green", color: "#bbf7d0" },
  { id: "yellow", labelVi: "Vàng pastel", labelEn: "Pastel yellow", color: "#fef08a" },
  { id: "purple", labelVi: "Tím pastel", labelEn: "Pastel purple", color: "#e9d5ff" },
  { id: "gray", labelVi: "Xám nhạt", labelEn: "Light gray", color: "#e2e8f0" },
];

type AvatarBackgroundPickerProps = {
  bgColor: string | null;
  onBgColorChange: (color: string | null) => void;
  borderEnabled: boolean;
  onBorderEnabledChange: (enabled: boolean) => void;
  disabled?: boolean;
};

export default function AvatarBackgroundPicker({
  bgColor,
  onBgColorChange,
  borderEnabled,
  onBorderEnabledChange,
  disabled,
}: AvatarBackgroundPickerProps) {
  const locale = useLocale();
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <p className="text-sm font-semibold text-slate-700">
          {locale === "en" ? "Background color" : "Màu nền"}
        </p>
        <div className="flex flex-wrap gap-2">
          {BG_OPTIONS.map((opt) => {
            const active = opt.color === bgColor;
            const label = locale === "en" ? opt.labelEn : opt.labelVi;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={disabled}
                onClick={() => onBgColorChange(opt.color)}
                title={label}
                aria-label={label}
                className={`h-8 w-8 shrink-0 rounded-full border-2 transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                  active ? "border-primary ring-2 ring-primary/30" : "border-slate-200"
                } ${opt.color ? "" : "bg-checkerboard"}`}
                style={opt.color ? { backgroundColor: opt.color } : undefined}
              />
            );
          })}
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
        <input
          type="checkbox"
          checked={borderEnabled}
          onChange={(e) => onBorderEnabledChange(e.target.checked)}
          disabled={disabled}
          className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
        />
        {locale === "en"
          ? "Add a white border around the image"
          : "Thêm viền trắng quanh ảnh"}
      </label>
    </div>
  );
}
