"use client";

import type { CSSProperties } from "react";
import type { BgPreset } from "./types";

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
  disabled?: boolean;
};

function swatchStyle(preset: BgPreset): CSSProperties {
  if (preset.type === "solid") return { backgroundColor: preset.colors[0] };
  return { backgroundImage: `linear-gradient(${preset.angleDeg ?? 135}deg, ${preset.colors.join(", ")})` };
}

export default function BackgroundPresetPicker({ value, onChange, disabled }: BackgroundPresetPickerProps) {
  return (
    <div className="flex flex-wrap gap-2">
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
