"use client";

import { useId } from "react";
import type { QRStyleOptions } from "../types";
import { Palette, Sparkles } from "lucide-react";

type ColorPickerProps = {
  options: QRStyleOptions;
  onChange: (options: QRStyleOptions) => void;
};

const COLOR_PRESETS = [
  { name: "Cổ điển", fg: "#000000", bg: "#ffffff" },
  { name: "Xanh công nghệ", fg: "#0284c7", bg: "#f0f9ff" },
  { name: "Xanh navy", fg: "#1e3a8a", bg: "#ffffff" },
  { name: "Tím hoàng gia", fg: "#7c3aed", bg: "#f5f3ff" },
  { name: "Xanh lục bảo", fg: "#059669", bg: "#ecfdf5" },
  { name: "Đỏ Ruby", fg: "#dc2626", bg: "#fef2f2" },
  { name: "Cam Sunset", fg: "#ea580c", bg: "#fff7ed" },
  { name: "Than chì", fg: "#334155", bg: "#f8fafc" },
];

export default function ColorPicker({ options, onChange }: ColorPickerProps) {
  const fgColorId = useId();
  const bgColorId = useId();
  const transId = useId();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
        <Palette size={14} className="text-primary" />
        Màu sắc & Phối màu
      </div>

      {/* Preset Palettes */}
      <div>
        <div className="mb-2 flex items-center gap-1 text-xs font-medium text-slate-600">
          <Sparkles size={13} className="text-amber-500" />
          Phối màu gợi ý
        </div>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {COLOR_PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() =>
                onChange({
                  ...options,
                  foregroundColor: preset.fg,
                  backgroundColor: preset.bg,
                  transparentBackground: false,
                })
              }
              title={preset.name}
              aria-label={`Áp dụng phối màu ${preset.name}`}
              className={`flex flex-col items-center gap-1 rounded-xl border p-1.5 transition-all hover:scale-105 active:scale-95 ${
                options.foregroundColor === preset.fg &&
                options.backgroundColor === preset.bg &&
                !options.transparentBackground
                  ? "border-primary ring-2 ring-primary/20 shadow-sm"
                  : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-slate-700"
              }`}
            >
              <div
                className="h-6 w-full rounded-md border border-slate-200/50 dark:border-white/10 shadow-inner flex items-center justify-center"
                style={{ backgroundColor: preset.bg }}
              >
                <div
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: preset.fg }}
                />
              </div>
              <span className="text-[10px] font-medium text-slate-600 dark:text-slate-400 truncate max-w-full">
                {preset.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Tùy chỉnh màu chi tiết */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {/* Màu chấm QR */}
        <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 p-3">
          <label htmlFor={fgColorId} className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
            Màu chấm QR (Mã)
          </label>
          <div className="flex items-center gap-2">
            <input
              id={fgColorId}
              type="color"
              value={options.foregroundColor}
              onChange={(e) => onChange({ ...options, foregroundColor: e.target.value })}
              className="h-8 w-10 cursor-pointer rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5"
            />
            <input
              type="text"
              value={options.foregroundColor}
              onChange={(e) => onChange({ ...options, foregroundColor: e.target.value })}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-700 dark:text-slate-200 shadow-sm"
            />
          </div>
        </div>

        {/* Màu nền */}
        <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 p-3">
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor={bgColorId} className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Màu nền
            </label>
            <div className="flex items-center gap-1.5">
              <input
                id={transId}
                type="checkbox"
                checked={options.transparentBackground}
                onChange={(e) =>
                  onChange({ ...options, transparentBackground: e.target.checked })
                }
                className="h-3.5 w-3.5 rounded border-slate-300 dark:border-slate-700 text-primary focus:ring-primary"
              />
              <label htmlFor={transId} className="cursor-pointer text-xs text-slate-600 dark:text-slate-400 font-medium">
                Trong suốt
              </label>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              id={bgColorId}
              type="color"
              disabled={options.transparentBackground}
              value={options.backgroundColor}
              onChange={(e) => onChange({ ...options, backgroundColor: e.target.value })}
              className="h-8 w-10 cursor-pointer rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5 disabled:cursor-not-allowed disabled:opacity-40"
            />
            <input
              type="text"
              disabled={options.transparentBackground}
              value={options.transparentBackground ? "Trong suốt (None)" : options.backgroundColor}
              onChange={(e) => onChange({ ...options, backgroundColor: e.target.value })}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-700 dark:text-slate-200 shadow-sm disabled:bg-slate-100 disabled:text-slate-400 dark:disabled:bg-slate-900/50 dark:disabled:text-slate-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
