"use client";

import { GRID_LAYOUTS, type GridPresetId } from "./types";
import { useLocale } from "@/hooks/useLocale";

const PRESET_ORDER: GridPresetId[] = ["1x3", "3x1", "2x2", "3x3"];

type GridPresetPickerProps = {
  value: GridPresetId;
  onChange: (value: GridPresetId) => void;
  disabled?: boolean;
};

export default function GridPresetPicker({
  value,
  onChange,
  disabled,
}: GridPresetPickerProps) {
  const locale = useLocale();
  return (
    <div className="flex flex-wrap gap-2">
      {PRESET_ORDER.map((id) => {
        const active = id === value;
        return (
          <button
            key={id}
            type="button"
            disabled={disabled}
            onClick={() => onChange(id)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
              active
                ? "bg-primary text-white shadow-sm"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {locale === "en" ? GRID_LAYOUTS[id].labelEn : GRID_LAYOUTS[id].labelVi}
          </button>
        );
      })}
    </div>
  );
}
