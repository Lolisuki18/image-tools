"use client";

type BgOption = { id: string; label: string; color: string | null };

const BG_OPTIONS: BgOption[] = [
  { id: "none", label: "Trong suốt", color: null },
  { id: "pink", label: "Hồng pastel", color: "#fbcfe8" },
  { id: "blue", label: "Xanh dương pastel", color: "#bfdbfe" },
  { id: "green", label: "Xanh lá pastel", color: "#bbf7d0" },
  { id: "yellow", label: "Vàng pastel", color: "#fef08a" },
  { id: "purple", label: "Tím pastel", color: "#e9d5ff" },
  { id: "gray", label: "Xám nhạt", color: "#e2e8f0" },
];

type AvatarBackgroundPickerProps = {
  bgColor: string | null;
  onBgColorChange: (color: string | null) => void;
  borderEnabled: boolean;
  onBorderEnabledChange: (enabled: boolean) => void;
  disabled?: boolean;
};

export default function AvatarBackgroundPicker({
  bgColor,
  onBgColorChange,
  borderEnabled,
  onBorderEnabledChange,
  disabled,
}: AvatarBackgroundPickerProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <p className="text-sm font-semibold text-slate-700">Màu nền</p>
        <div className="flex flex-wrap gap-2">
          {BG_OPTIONS.map((opt) => {
            const active = opt.color === bgColor;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={disabled}
                onClick={() => onBgColorChange(opt.color)}
                title={opt.label}
                aria-label={opt.label}
                className={`h-8 w-8 shrink-0 rounded-full border-2 transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                  active ? "border-primary ring-2 ring-primary/30" : "border-slate-200"
                } ${opt.color ? "" : "bg-checkerboard"}`}
                style={opt.color ? { backgroundColor: opt.color } : undefined}
              />
            );
          })}
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
        <input
          type="checkbox"
          checked={borderEnabled}
          onChange={(e) => onBorderEnabledChange(e.target.checked)}
          disabled={disabled}
          className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
        />
        Thêm viền trắng quanh ảnh
      </label>
    </div>
  );
}
