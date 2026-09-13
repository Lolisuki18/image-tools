"use client";

type CompressionSettingsProps = {
  quality: number;
  onQualityChange: (quality: number) => void;
  disabled?: boolean;
};

export default function CompressionSettings({
  quality,
  onQualityChange,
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
    </div>
  );
}
