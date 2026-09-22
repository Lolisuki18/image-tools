"use client";

import type { ImageFormat } from "./types";

const FORMAT_OPTIONS: { value: ImageFormat; label: string }[] = [
  { value: "jpeg", label: "JPG" },
  { value: "png", label: "PNG" },
  { value: "webp", label: "WebP" },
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
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-sm font-medium text-slate-700">Định dạng đích</p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {FORMAT_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            disabled={disabled}
            onClick={() => onTargetFormatChange(option.value)}
            className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
              targetFormat === option.value
                ? "border-blue-600 bg-blue-50 text-blue-700"
                : "border-slate-200 text-slate-600 hover:border-blue-300"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {targetFormat !== "png" && (
        <div className="mt-4 border-t border-slate-100 pt-4">
          <div className="flex items-center justify-between">
            <label htmlFor="quality" className="text-sm font-medium text-slate-700">
              Chất lượng ảnh xuất ra
            </label>
            <span className="text-sm font-semibold text-blue-600">{quality}%</span>
          </div>
          <input
            id="quality"
            type="range"
            min={10}
            max={100}
            step={5}
            value={quality}
            disabled={disabled}
            onChange={(e) => onQualityChange(Number(e.target.value))}
            className="mt-3 w-full accent-blue-600 disabled:opacity-50"
          />
        </div>
      )}
    </div>
  );
}
