"use client";

import { useRef } from "react";
import { ImagePlus } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";

/** null: trong suốt; chuỗi: mã màu; File: ảnh nền. */
export type Background = string | File | null;

const COLORS = [
  { value: "#ffffff", vi: "Trắng", en: "White" },
  { value: "#e2e8f0", vi: "Xám nhạt", en: "Light gray" },
  { value: "#111827", vi: "Đen", en: "Black" },
  { value: "#1d4ed8", vi: "Xanh dương (ảnh thẻ)", en: "Blue (ID photo)" },
  { value: "#fbcfe8", vi: "Hồng nhạt", en: "Pink" },
  { value: "#bbf7d0", vi: "Xanh lá nhạt", en: "Light green" },
];

type BackgroundPickerProps = {
  value: Background;
  onChange: (value: Background) => void;
};

export default function BackgroundPicker({ value, onChange }: BackgroundPickerProps) {
  const isEn = useLocale() === "en";
  const inputRef = useRef<HTMLInputElement>(null);
  const customColor =
    typeof value === "string" && !COLORS.some((color) => color.value === value);
  const swatch = (active: boolean) =>
    `h-8 w-8 shrink-0 rounded-full border-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
      active ? "border-primary ring-2 ring-primary/30" : "border-slate-300"
    }`;

  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
        {isEn ? "New background" : "Nền mới"}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={value === null}
          aria-label={isEn ? "Transparent" : "Trong suốt"}
          title={isEn ? "Transparent" : "Trong suốt"}
          onClick={() => onChange(null)}
          className={`bg-checkerboard ${swatch(value === null)}`}
        />
        {COLORS.map((color) => (
          <button
            key={color.value}
            type="button"
            aria-pressed={value === color.value}
            aria-label={isEn ? color.en : color.vi}
            title={isEn ? color.en : color.vi}
            onClick={() => onChange(color.value)}
            className={swatch(value === color.value)}
            style={{ backgroundColor: color.value }}
          />
        ))}
        <input
          type="color"
          aria-label={isEn ? "Custom color" : "Màu tùy chọn"}
          title={isEn ? "Custom color" : "Màu tùy chọn"}
          value={customColor ? value : "#f59e0b"}
          onChange={(e) => onChange(e.target.value)}
          className={`cursor-pointer overflow-hidden p-0 ${swatch(customColor)}`}
        />
      </div>
      <button
        type="button"
        aria-pressed={value instanceof File}
        onClick={() => inputRef.current?.click()}
        className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs font-medium ${
          value instanceof File
            ? "border-primary text-primary"
            : "border-slate-200 text-slate-600 hover:border-primary/40 dark:border-slate-700 dark:text-slate-300"
        }`}
      >
        <ImagePlus size={14} className="shrink-0" />
        <span className="truncate">
          {value instanceof File
            ? value.name
            : isEn
              ? "Use an image as background"
              : "Dùng ảnh làm nền"}
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onChange(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}
