"use client";

import type { ImageFormat } from "./types";
import BubbleRangeSlider from "@/components/ui/BubbleRangeSlider";
import { useLocale } from "@/hooks/useLocale";

const FORMAT_OPTIONS: {
  value: ImageFormat;
  label: string;
  descVi: string;
  descEn: string;
}[] = [
  { value: "jpeg", label: "JPG", descVi: "Nhỏ gọn", descEn: "Compact" },
  { value: "png", label: "PNG", descVi: "Trong suốt", descEn: "Transparent" },
  { value: "webp", label: "WebP", descVi: "Nhẹ, cho web", descEn: "Small, for web" },
];

type ConversionSettingsProps = {
  targetFormat: ImageFormat;
  onTargetFormatChange: (format: ImageFormat) => void;
  quality: number;
  onQualityChange: (quality: number) => void;
  disabled?: boolean;
};

export default function ConversionSettings({
  targetFormat,
  onTargetFormatChange,
  quality,
  onQualityChange,
  disabled,
}: ConversionSettingsProps) {
  const locale = useLocale();
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/90 shadow-sm">
      {/* Gradient accent top */}
      <div className="h-0.5 bg-gradient-to-r from-primary via-blue-400 to-sky-400" />

      <div className="p-5">
        {/* Format selector — iOS-style segmented control với pill trượt ngầm */}
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          {locale === "en" ? "Target format" : "Định dạng đích"}
        </p>
        <div className="relative mt-3 flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-950/60">
          <div
            aria-hidden
            className="absolute inset-y-1 left-1 rounded-lg bg-white shadow-sm transition-transform duration-300 ease-out dark:bg-slate-800"
            style={{
              width: `calc((100% - 0.5rem) / ${FORMAT_OPTIONS.length})`,
              transform: `translateX(${FORMAT_OPTIONS.findIndex((o) => o.value === targetFormat) * 100}%)`,
            }}
          />
          {FORMAT_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              disabled={disabled}
              onClick={() => onTargetFormatChange(option.value)}
              className={`relative z-10 flex flex-1 flex-col items-center rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                targetFormat === option.value
                  ? "text-primary dark:text-blue-300"
                  : "text-slate-600 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              <span>{option.label}</span>
              <span className="mt-0.5 text-[10px] font-normal opacity-60">
                {locale === "en" ? option.descEn : option.descVi}
              </span>
            </button>
          ))}
        </div>

        {/* Quality slider (only for lossy formats) */}
        {targetFormat !== "png" && (
          <div className="mt-5 border-t border-slate-100 dark:border-slate-800/80 pt-4">
            <div className="flex items-center justify-between">
              <label
                htmlFor="convert-quality"
                className="text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                {locale === "en" ? "Output quality" : "Chất lượng ảnh xuất ra"}
              </label>
              <span className="text-sm font-bold text-primary">{quality}%</span>
            </div>
            <div className="mt-3">
              <BubbleRangeSlider
                id="convert-quality"
                min={10}
                max={100}
                step={5}
                value={quality}
                disabled={disabled}
                onChange={onQualityChange}
              />
            </div>
            <div className="mt-1.5 flex justify-between text-xs text-slate-400 dark:text-slate-500">
              <span>{locale === "en" ? "More compression" : "Nén nhiều hơn"}</span>
              <span>{locale === "en" ? "Higher quality" : "Chất lượng cao hơn"}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
