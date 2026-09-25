"use client";

type PresetOption = { label: string; value: number | null };

const OPTIONS: PresetOption[] = [
  { label: "Giữ nguyên", value: null },
  { label: "1920px", value: 1920 },
  { label: "1280px", value: 1280 },
  { label: "1080px", value: 1080 },
  { label: "720px", value: 720 },
];

type ResizePresetPickerProps = {
  value: number | null;
  onChange: (value: number | null) => void;
  disabled?: boolean;
};

export default function ResizePresetPicker({ value, onChange, disabled }: ResizePresetPickerProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {OPTIONS.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.label}
            type="button"
            disabled={disabled}
            onClick={() => onChange(opt.value)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
              active
                ? "bg-primary text-white shadow-sm"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
