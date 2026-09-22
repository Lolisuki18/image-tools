"use client";

type CompressionSettingsProps = {
  quality: number;
  onQualityChange: (quality: number) => void;
  convertToWebP: boolean;
  onConvertToWebPChange: (value: boolean) => void;
  disabled?: boolean;
};

export default function CompressionSettings({
  quality,
  onQualityChange,
  convertToWebP,
  onConvertToWebPChange,
  disabled,
}: CompressionSettingsProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <label htmlFor="quality" className="text-sm font-medium text-slate-700">
          Mức chất lượng nén
        </label>
        <span className="text-sm font-semibold text-blue-600">{quality}%</span>
      </div>
      <input
        id="quality"
        type="range"
        min={10}
        max={95}
        step={5}
        value={quality}
        disabled={disabled}
        onChange={(e) => onQualityChange(Number(e.target.value))}
        className="mt-3 w-full accent-blue-600 disabled:opacity-50"
      />
      <div className="mt-1 flex justify-between text-xs text-slate-400">
        <span>Nén nhiều hơn</span>
        <span>Chất lượng cao hơn</span>
      </div>

      <label className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-4 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={convertToWebP}
          disabled={disabled}
          onChange={(e) => onConvertToWebPChange(e.target.checked)}
          className="h-4 w-4 accent-blue-600 disabled:opacity-50"
        />
        Chuyển sang WebP để nén tốt hơn (khuyến nghị cho PNG)
      </label>
    </div>
  );
}
