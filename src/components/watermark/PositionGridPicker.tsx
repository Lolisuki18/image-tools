"use client";

import type { GridPosition } from "@/lib/imageCanvas";
import Tooltip from "@/components/ui/Tooltip";

const GRID: GridPosition[] = [
  "top-left",
  "top-center",
  "top-right",
  "middle-left",
  "center",
  "middle-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

const LABEL: Record<GridPosition, string> = {
  "top-left": "Trên trái",
  "top-center": "Trên giữa",
  "top-right": "Trên phải",
  "middle-left": "Giữa trái",
  center: "Chính giữa",
  "middle-right": "Giữa phải",
  "bottom-left": "Dưới trái",
  "bottom-center": "Dưới giữa",
  "bottom-right": "Dưới phải",
};

type PositionGridPickerProps = {
  value: GridPosition;
  onChange: (position: GridPosition) => void;
  disabled?: boolean;
};

export default function PositionGridPicker({ value, onChange, disabled }: PositionGridPickerProps) {
  return (
    <div className="grid w-fit grid-cols-3 gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1.5">
      {GRID.map((position) => {
        const active = position === value;
        return (
          <Tooltip key={position} label={LABEL[position]}>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onChange(position)}
              aria-label={LABEL[position]}
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                active ? "bg-primary shadow-sm" : "bg-white hover:bg-slate-200"
              }`}
            >
              <span className={`block h-2 w-2 rounded-full ${active ? "bg-white" : "bg-slate-400"}`} />
            </button>
          </Tooltip>
        );
      })}
    </div>
  );
}
