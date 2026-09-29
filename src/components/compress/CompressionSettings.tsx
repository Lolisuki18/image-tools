"use client";

import BubbleRangeSlider from "@/components/ui/BubbleRangeSlider";
import { useLocale } from "@/hooks/useLocale";

type CompressionSettingsProps = {
  quality: number;
  onQualityChange: (quality: number) => void;
  convertToWebP: boolean;
  onConvertToWebPChange: (value: boolean) => void;
  disabled?: boolean;
};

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
  disabled,
}: CompressionSettingsProps) {
  const locale = useLocale();
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/90 shadow-sm">
      {/* Gradient accent top */}
      <div className="h-0.5 bg-linear-to-r from-primary via-blue-400 to-sky-400" />

      <div className="p-5">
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
