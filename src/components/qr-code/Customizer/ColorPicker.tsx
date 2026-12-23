"use client";

import { useId } from "react";
import type { QRStyleOptions } from "../types";
import { Palette, Sparkles } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";

type ColorPickerProps = {
  options: QRStyleOptions;
  onChange: (options: QRStyleOptions) => void;
};

const COLOR_PRESETS = [
  { nameVi: "Cổ điển", nameEn: "Classic", fg: "#000000", bg: "#ffffff" },
  { nameVi: "Xanh công nghệ", nameEn: "Tech blue", fg: "#0284c7", bg: "#f0f9ff" },
  { nameVi: "Xanh navy", nameEn: "Navy blue", fg: "#1e3a8a", bg: "#ffffff" },
  { nameVi: "Tím hoàng gia", nameEn: "Royal purple", fg: "#7c3aed", bg: "#f5f3ff" },
  { nameVi: "Xanh lục bảo", nameEn: "Emerald green", fg: "#059669", bg: "#ecfdf5" },
  { nameVi: "Đỏ Ruby", nameEn: "Ruby red", fg: "#dc2626", bg: "#fef2f2" },
  { nameVi: "Cam Sunset", nameEn: "Sunset orange", fg: "#ea580c", bg: "#fff7ed" },
  { nameVi: "Than chì", nameEn: "Charcoal", fg: "#334155", bg: "#f8fafc" },
];

export default function ColorPicker({ options, onChange }: ColorPickerProps) {
  const locale = useLocale();
  const fgColorId = useId();
  const bgColorId = useId();
  const transId = useId();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
        <Palette size={14} className="text-primary" />
        {locale === "en" ? "Colors & palette" : "Màu sắc & Phối màu"}
      </div>

      {/* Preset Palettes */}
      <div>
        <div className="mb-2 flex items-center gap-1 text-xs font-medium text-slate-600">
          <Sparkles size={13} className="text-amber-500" />
          {locale === "en" ? "Suggested palettes" : "Phối màu gợi ý"}
        </div>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {COLOR_PRESETS.map((preset) => {
            const name = locale === "en" ? preset.nameEn : preset.nameVi;
            return (
              <button
                key={preset.nameVi}
                type="button"
                onClick={() =>
                  onChange({
                    ...options,
                    foregroundColor: preset.fg,
                    backgroundColor: preset.bg,
                    transparentBackground: false,
                  })
                }
                title={name}
                aria-label={
                  locale === "en"
                    ? `Apply the ${name} palette`
                    : `Áp dụng phối màu ${name}`
                }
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
                  {name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tùy chỉnh màu chi tiết */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {/* Màu chấm QR */}
        <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 p-3">
          <label
            htmlFor={fgColorId}
            className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            {locale === "en" ? "QR dot color (code)" : "Màu chấm QR (Mã)"}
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
              aria-label={locale === "en" ? "QR dot color (hex)" : "Mã màu chấm QR (hex)"}
              value={options.foregroundColor}
              onChange={(e) => onChange({ ...options, foregroundColor: e.target.value })}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-700 dark:text-slate-200 shadow-sm"
            />
          </div>
        </div>

        {/* Màu nền */}
        <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 p-3">
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor={bgColorId}
              className="text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              {locale === "en" ? "Background color" : "Màu nền"}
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
              <label
                htmlFor={transId}
                className="cursor-pointer text-xs text-slate-600 dark:text-slate-400 font-medium"
              >
                {locale === "en" ? "Transparent" : "Trong suốt"}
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
              aria-label={locale === "en" ? "Background color (hex)" : "Mã màu nền (hex)"}
              disabled={options.transparentBackground}
              value={
                options.transparentBackground
                  ? locale === "en"
                    ? "Transparent (None)"
                    : "Trong suốt (None)"
                  : options.backgroundColor
              }
              onChange={(e) => onChange({ ...options, backgroundColor: e.target.value })}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-700 dark:text-slate-200 shadow-sm disabled:bg-slate-100 disabled:text-slate-400 dark:disabled:bg-slate-900/50 dark:disabled:text-slate-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
