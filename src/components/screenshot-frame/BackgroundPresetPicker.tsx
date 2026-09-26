"use client";

import type { CSSProperties } from "react";
import { Sparkles } from "lucide-react";
import type { FrameBackground } from "@/lib/imageFrame";
import type { BgPreset } from "./types";

export const AUTO_PRESET_ID = "auto";

export const BG_PRESETS: BgPreset[] = [
  { id: "indigo-purple", label: "Indigo → Tím", type: "gradient", colors: ["#4f46e5", "#9333ea"], angleDeg: 135 },
  { id: "orange-pink", label: "Cam → Hồng", type: "gradient", colors: ["#f97316", "#ec4899"], angleDeg: 135 },
  { id: "green-cyan", label: "Xanh lá → Ngọc", type: "gradient", colors: ["#10b981", "#06b6d4"], angleDeg: 135 },
  { id: "gray", label: "Xám nhạt", type: "solid", colors: ["#e2e8f0"] },
  { id: "white", label: "Trắng", type: "solid", colors: ["#ffffff"] },
  { id: "dark", label: "Đen than", type: "solid", colors: ["#1e293b"] },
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
  const autoActive = value === AUTO_PRESET_ID;
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        disabled={disabled}
        onClick={() => onChange(AUTO_PRESET_ID)}
        title="Tự động (theo màu ảnh)"
        aria-label="Tự động (theo màu ảnh)"
        style={autoBackground ? swatchStyle(autoBackground) : undefined}
        className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
          autoBackground ? "" : "bg-slate-200"
        } ${autoActive ? "border-primary ring-2 ring-primary/30" : "border-slate-200"}`}
      >
        <Sparkles size={14} className="text-white drop-shadow" />
      </button>
      {BG_PRESETS.map((preset) => {
        const active = preset.id === value;
        return (
          <button
            key={preset.id}
            type="button"
            disabled={disabled}
            onClick={() => onChange(preset.id)}
            title={preset.label}
            aria-label={preset.label}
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
