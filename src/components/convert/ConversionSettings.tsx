"use client";

import type { ImageFormat } from "./types";

const FORMAT_OPTIONS: { value: ImageFormat; label: string; desc: string }[] = [
  { value: "jpeg", label: "JPG",  desc: "Nhỏ gọn" },
  { value: "png",  label: "PNG",  desc: "Trong suốt" },
  { value: "webp", label: "WebP", desc: "Tốt nhất" },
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
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Gradient accent top */}
      <div className="h-0.5 bg-gradient-to-r from-primary to-violet-400" />

      <div className="p-5">
        {/* Format selector — styled pill buttons */}
        <p className="text-sm font-semibold text-slate-700">Định dạng đích</p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {FORMAT_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              disabled={disabled}
              onClick={() => onTargetFormatChange(option.value)}
              className={`flex flex-col items-center rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                targetFormat === option.value
                  ? "border-primary bg-primary-light text-primary shadow-sm"
                  : "border-slate-200 text-slate-600 hover:border-primary/40 hover:bg-primary-light/40"
              }`}
            >
              <span>{option.label}</span>
              <span className="mt-0.5 text-[10px] font-normal opacity-60">
                {option.desc}
              </span>
            </button>
          ))}
        </div>

        {/* Quality slider (only for lossy formats) */}
        {targetFormat !== "png" && (
          <div className="mt-5 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between">
              <label htmlFor="convert-quality" className="text-sm font-semibold text-slate-700">
                Chất lượng ảnh xuất ra
              </label>
              <span className="text-sm font-bold text-primary">{quality}%</span>
            </div>
            <input
              id="convert-quality"
              type="range"
              min={10}
              max={100}
              step={5}
              value={quality}
              disabled={disabled}
              onChange={(e) => onQualityChange(Number(e.target.value))}
              className="mt-3 w-full disabled:cursor-not-allowed disabled:opacity-50"
            />
            <div className="mt-1.5 flex justify-between text-xs text-slate-400">
              <span>Nén nhiều hơn</span>
              <span>Chất lượng cao hơn</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
