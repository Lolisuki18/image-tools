"use client";

import { useRef, type CSSProperties } from "react";
import { Image as ImageIcon, X } from "lucide-react";
import type { WatermarkConfig, GridPosition } from "@/lib/imageCanvas";
import PositionGridPicker from "./PositionGridPicker";
import { useLocale } from "@/hooks/useLocale";

// Track CSS của input[type="range"] đọc biến --range-progress để tô phần đã
// trượt qua — không truyền thì mặc định tô hết (xem globals.css), nên phải
// tự tính % theo min/max thực tế để track phản ánh đúng giá trị hiện tại.
function rangeProgressStyle(value: number, min: number, max: number): CSSProperties {
  const percent = ((value - min) / (max - min)) * 100;
  return { "--range-progress": `${percent}%` } as CSSProperties;
}

type WatermarkConfigPanelProps = {
  config: WatermarkConfig;
  onConfigChange: (config: WatermarkConfig) => void;
  logoFile: File | null;
  onLogoFileChange: (file: File | null) => void;
  disabled?: boolean;
};

export default function WatermarkConfigPanel({
  config,
  onConfigChange,
  logoFile,
  onLogoFileChange,
  disabled,
}: WatermarkConfigPanelProps) {
  const locale = useLocale();
  const logoInputRef = useRef<HTMLInputElement>(null);

  const switchMode = (mode: WatermarkConfig["mode"]) => {
    if (mode === config.mode) return;
    if (mode === "logo") {
      onConfigChange({
        mode: "logo",
        position: config.position,
        opacity: config.opacity,
        scalePercent: 20,
      });
    } else {
      onConfigChange({
        mode: "text",
        position: config.position,
        opacity: config.opacity,
        text: "© Your Brand",
        color: "#ffffff",
        fontSizePercent: 5,
      });
    }
  };

  return (
    <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      {/* Mode toggle */}
      <div className="flex gap-2">
        <button
          type="button"
          disabled={disabled}
          onClick={() => switchMode("logo")}
          className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
            config.mode === "logo"
              ? "bg-primary text-white shadow-sm"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          {locale === "en" ? "Image logo" : "Logo ảnh"}
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => switchMode("text")}
          className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
            config.mode === "text"
              ? "bg-primary text-white shadow-sm"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          {locale === "en" ? "Text" : "Văn bản"}
        </button>
      </div>

      {config.mode === "logo" ? (
        <div className="space-y-3">
          <p className="text-sm font-semibold text-slate-700">
            {locale === "en" ? "Logo (a transparent PNG is recommended)" : "Logo (nên dùng PNG nền trong suốt)"}
          </p>
          {logoFile ? (
            <div className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-600">
              <ImageIcon size={15} className="shrink-0 text-slate-400" />
              <span className="truncate">{logoFile.name}</span>
              <button
                type="button"
                onClick={() => onLogoFileChange(null)}
                aria-label={locale === "en" ? "Remove logo" : "Xóa logo"}
                title={locale === "en" ? "Remove logo" : "Xóa logo"}
                className="ml-auto shrink-0 text-slate-400 hover:text-red-500"
              >
                <X size={15} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={disabled}
              onClick={() => logoInputRef.current?.click()}
              className="w-full rounded-lg border-2 border-dashed border-slate-300 px-3 py-3 text-sm text-slate-500 transition-colors hover:border-primary/50 hover:bg-primary-light/40 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {locale === "en" ? "Choose logo image" : "Chọn ảnh logo"}
            </button>
          )}
          <input
            ref={logoInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0] ?? null;
              onLogoFileChange(file);
              e.target.value = "";
            }}
          />

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700">
              {locale === "en"
                ? `Size: ${config.scalePercent}% of image width`
                : `Kích thước: ${config.scalePercent}% chiều rộng ảnh`}
            </label>
            <input
              type="range"
              min={5}
              max={60}
              value={config.scalePercent}
              disabled={disabled}
              onChange={(e) => onConfigChange({ ...config, scalePercent: Number(e.target.value) })}
              style={rangeProgressStyle(config.scalePercent, 5, 60)}
              className="w-full"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700">
              {locale === "en" ? "Content" : "Nội dung"}
            </label>
            <input
              type="text"
              value={config.text}
              disabled={disabled}
              onChange={(e) => onConfigChange({ ...config, text: e.target.value })}
              placeholder={locale === "en" ? "© Brand name" : "© Tên thương hiệu"}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex items-center gap-3">
            <label className="text-sm font-semibold text-slate-700">
              {locale === "en" ? "Text color" : "Màu chữ"}
            </label>
            <input
              type="color"
              value={config.color}
              disabled={disabled}
              onChange={(e) => onConfigChange({ ...config, color: e.target.value })}
              className="h-8 w-12 cursor-pointer rounded border border-slate-200"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700">
              {locale === "en"
                ? `Font size: ${config.fontSizePercent}% of image height`
                : `Cỡ chữ: ${config.fontSizePercent}% chiều cao ảnh`}
            </label>
            <input
              type="range"
              min={2}
              max={15}
              value={config.fontSizePercent}
              disabled={disabled}
              onChange={(e) => onConfigChange({ ...config, fontSizePercent: Number(e.target.value) })}
              style={rangeProgressStyle(config.fontSizePercent, 2, 15)}
              className="w-full"
            />
          </div>
        </div>
      )}

      <div className="space-y-1.5">
        <label className="text-sm font-semibold text-slate-700">
          {locale === "en" ? `Opacity: ${config.opacity}%` : `Độ mờ: ${config.opacity}%`}
        </label>
        <input
          type="range"
          min={10}
          max={100}
          value={config.opacity}
          disabled={disabled}
          onChange={(e) => onConfigChange({ ...config, opacity: Number(e.target.value) })}
          style={rangeProgressStyle(config.opacity, 10, 100)}
          className="w-full"
        />
      </div>

      <div className="space-y-1.5">
        <p className="text-sm font-semibold text-slate-700">{locale === "en" ? "Position" : "Vị trí"}</p>
        <PositionGridPicker
          value={config.position}
          onChange={(position: GridPosition) => onConfigChange({ ...config, position })}
          disabled={disabled}
        />
      </div>
    </div>
  );
}
