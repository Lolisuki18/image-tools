"use client";

import { useState } from "react";
import BubbleRangeSlider from "@/components/ui/BubbleRangeSlider";
import { useLocale } from "@/hooks/useLocale";

type CompressionSettingsProps = {
  quality: number;
  onQualityChange: (quality: number) => void;
  convertToWebP: boolean;
  onConvertToWebPChange: (value: boolean) => void;
  targetKB: number | null;
  onTargetKBChange: (value: number | null) => void;
  disabled?: boolean;
};

const TARGET_PRESETS_KB = [100, 200, 500, 1024];
const DEFAULT_TARGET_KB = 200;
const MIN_TARGET_KB = 10;

function qualityColor(q: number) {
  if (q <= 40) return "text-red-500";
  if (q <= 65) return "text-amber-500";
  return "text-success";
}

export default function CompressionSettings({
  quality,
  onQualityChange,
  convertToWebP,
  onConvertToWebPChange,
  targetKB,
  onTargetKBChange,
  disabled,
}: CompressionSettingsProps) {
  const locale = useLocale();
  const isEn = locale === "en";
  const [targetText, setTargetText] = useState(String(targetKB ?? DEFAULT_TARGET_KB));
  const parsedTarget = Number(targetText);
  const targetValid = Number.isFinite(parsedTarget) && parsedTarget >= MIN_TARGET_KB;

  const changeTarget = (text: string) => {
    setTargetText(text);
    const value = Number(text);
    // Đang gõ dở (rỗng, "2"…) thì giữ mức cũ, tránh nén lại với con số vô lý.
    if (Number.isFinite(value) && value >= MIN_TARGET_KB) onTargetKBChange(value);
  };
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/90 shadow-sm">
      {/* Gradient accent top */}
      <div className="h-0.5 bg-linear-to-r from-primary via-blue-400 to-sky-400" />

      <div className="p-5">
        <div
          role="group"
          aria-label={isEn ? "Compress by" : "Nén theo"}
          className="mb-5 flex rounded-xl bg-slate-100 p-1 dark:bg-slate-950/60"
        >
          {[false, true].map((bySize) => {
            const active = (targetKB !== null) === bySize;
            return (
              <button
                key={String(bySize)}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onTargetKBChange(
                    bySize ? (targetValid ? parsedTarget : DEFAULT_TARGET_KB) : null
                  )
                }
                className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  active
                    ? "bg-white text-primary shadow-sm dark:bg-slate-800 dark:text-blue-300"
                    : "text-slate-600 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                {bySize
                  ? isEn
                    ? "By file size"
                    : "Theo dung lượng"
                  : isEn
                    ? "By quality"
                    : "Theo chất lượng"}
              </button>
            );
          })}
        </div>

        {targetKB !== null ? (
          <div>
            <label
              htmlFor="target-kb"
              className="text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              {isEn ? "Maximum size per image (KB)" : "Mỗi ảnh tối đa (KB)"}
            </label>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <input
                id="target-kb"
                type="number"
                inputMode="numeric"
                min={MIN_TARGET_KB}
                value={targetText}
                onChange={(e) => changeTarget(e.target.value)}
                aria-invalid={!targetValid}
                className="w-28 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-800 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              {TARGET_PRESETS_KB.map((kb) => (
                <button
                  key={kb}
                  type="button"
                  onClick={() => changeTarget(String(kb))}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                    targetKB === kb
                      ? "bg-primary text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  }`}
                >
                  {kb >= 1024 ? `${kb / 1024} MB` : `${kb} KB`}
                </button>
              ))}
            </div>
            <p
              className={`mt-2 text-xs ${targetValid ? "text-slate-500 dark:text-slate-400" : "text-red-600 dark:text-red-400"}`}
            >
              {targetValid
                ? isEn
                  ? "Keeps the best quality that fits. Very large images may be scaled down, and PNGs without transparency are saved as JPG."
                  : "Giữ chất lượng cao nhất còn vừa mức này. Ảnh quá lớn có thể bị thu nhỏ; PNG không trong suốt sẽ được lưu thành JPG."
                : isEn
                  ? `Enter at least ${MIN_TARGET_KB} KB.`
                  : `Nhập ít nhất ${MIN_TARGET_KB} KB.`}
            </p>
          </div>
        ) : (
          <>
            {/* Quality slider */}
            <div className="flex items-center justify-between">
              <label
                htmlFor="quality"
                className="text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                {locale === "en" ? "Compression quality" : "Mức chất lượng nén"}
              </label>
              <span
                className={`text-sm font-bold transition-colors duration-300 ${qualityColor(quality)}`}
              >
                {quality}%
              </span>
            </div>

            <div className="mt-3">
              <BubbleRangeSlider
                id="quality"
                min={10}
                max={95}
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
          </>
        )}

        {/* WebP toggle */}
        <div className="mt-5 flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80 pt-4">
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              {locale === "en" ? "Convert to WebP" : "Chuyển sang WebP"}
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              {locale === "en" ? "Recommended for PNG" : "Khuyến nghị cho PNG"}
            </p>
          </div>

          {/* Custom toggle switch */}
          <button
            type="button"
            role="switch"
            aria-checked={convertToWebP}
            disabled={disabled}
            onClick={() => onConvertToWebPChange(!convertToWebP)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
              convertToWebP ? "bg-primary" : "bg-slate-200 dark:bg-slate-800"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition-transform duration-200 ease-in-out ${
                convertToWebP ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
