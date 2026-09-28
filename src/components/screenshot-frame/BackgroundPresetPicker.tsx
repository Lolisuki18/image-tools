"use client";

import type { CSSProperties } from "react";
import { Sparkles } from "lucide-react";
import type { FrameBackground } from "@/lib/imageFrame";
import type { BgPreset } from "./types";
import { useLocale } from "@/hooks/useLocale";

export const AUTO_PRESET_ID = "auto";

export const BG_PRESETS: BgPreset[] = [
  { id: "indigo-purple", labelVi: "Indigo → Tím", labelEn: "Indigo → Purple", type: "gradient", colors: ["#4f46e5", "#9333ea"], angleDeg: 135 },
  { id: "orange-pink", labelVi: "Cam → Hồng", labelEn: "Orange → Pink", type: "gradient", colors: ["#f97316", "#ec4899"], angleDeg: 135 },
  { id: "green-cyan", labelVi: "Xanh lá → Ngọc", labelEn: "Green → Cyan", type: "gradient", colors: ["#10b981", "#06b6d4"], angleDeg: 135 },
  { id: "gray", labelVi: "Xám nhạt", labelEn: "Light gray", type: "solid", colors: ["#e2e8f0"] },
  { id: "white", labelVi: "Trắng", labelEn: "White", type: "solid", colors: ["#ffffff"] },
  { id: "dark", labelVi: "Đen than", labelEn: "Charcoal", type: "solid", colors: ["#1e293b"] },
];

type BackgroundPresetPickerProps = {
  value: string;
  onChange: (id: string) => void;
  /** Màu nền tự động trích từ ảnh — dùng để vẽ swatch "Tự động" ngay cả khi
   * chưa chọn nó, để người dùng thấy trước kết quả sẽ trông thế nào. */
  autoBackground: FrameBackground | null;
  disabled?: boolean;
};

function swatchStyle(preset: FrameBackground): CSSProperties {
  if (preset.type === "solid") return { backgroundColor: preset.colors[0] };
  return { backgroundImage: `linear-gradient(${preset.angleDeg ?? 135}deg, ${preset.colors.join(", ")})` };
}

export default function BackgroundPresetPicker({
  value,
  onChange,
  autoBackground,
  disabled,
}: BackgroundPresetPickerProps) {
  const locale = useLocale();
  const autoActive = value === AUTO_PRESET_ID;
  const autoLabel = locale === "en" ? "Auto (matches the image)" : "Tự động (theo màu ảnh)";
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        disabled={disabled}
        onClick={() => onChange(AUTO_PRESET_ID)}
        title={autoLabel}
        aria-label={autoLabel}
        style={autoBackground ? swatchStyle(autoBackground) : undefined}
        className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
          autoBackground ? "" : "bg-slate-200"
        } ${autoActive ? "border-primary ring-2 ring-primary/30" : "border-slate-200"}`}
      >
        <Sparkles size={14} className="text-white drop-shadow" />
      </button>
      {BG_PRESETS.map((preset) => {
        const active = preset.id === value;
        const label = locale === "en" ? preset.labelEn : preset.labelVi;
        return (
          <button
            key={preset.id}
            type="button"
            disabled={disabled}
            onClick={() => onChange(preset.id)}
            title={label}
            aria-label={label}
            style={swatchStyle(preset)}
            className={`h-9 w-9 shrink-0 rounded-full border-2 transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
              active ? "border-primary ring-2 ring-primary/30" : "border-slate-200"
            }`}
          />
        );
      })}
    </div>
  );
}
