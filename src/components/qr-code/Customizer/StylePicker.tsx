"use client";

import type {
  CornerEyeStyle,
  DotStyle,
  ErrorCorrectionLevel,
  QRStyleOptions,
} from "../types";
import { Shapes, ShieldCheck } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";

type StylePickerProps = {
  options: QRStyleOptions;
  onChange: (options: QRStyleOptions) => void;
};

export default function StylePicker({ options, onChange }: StylePickerProps) {
  const locale = useLocale();
  const dotStyles: { id: DotStyle; label: string; desc: string }[] =
    locale === "en"
      ? [
          { id: "square", label: "Classic square", desc: "Traditional squares" },
          { id: "dots", label: "Round dots", desc: "Modern, refined" },
          { id: "rounded", label: "Soft rounded", desc: "Smooth, sleek" },
        ]
      : [
          { id: "square", label: "Vuông cổ điển", desc: "Hình vuông truyền thống" },
          { id: "dots", label: "Chấm tròn", desc: "Hiện đại, tinh tế" },
          { id: "rounded", label: "Bo góc mềm", desc: "Mềm mại, thanh thoát" },
        ];

  const eyeStyles: { id: CornerEyeStyle; label: string; desc: string }[] =
    locale === "en"
      ? [
          { id: "square", label: "Square", desc: "Standard square eyes" },
          { id: "rounded", label: "Rounded", desc: "Slightly rounded eyes" },
          { id: "circle", label: "Circle", desc: "Concentric round eyes" },
        ]
      : [
          { id: "square", label: "Vuông", desc: "Mắt vuông tiêu chuẩn" },
          { id: "rounded", label: "Bo tròn", desc: "Mắt bo góc nhẹ" },
          { id: "circle", label: "Hình tròn", desc: "Mắt tròn đồng tâm" },
        ];

  const ecLevels: { id: ErrorCorrectionLevel; label: string; percent: string }[] =
    locale === "en"
      ? [
          { id: "L", label: "Low (L)", percent: "~7%" },
          { id: "M", label: "Medium (M)", percent: "~15%" },
          { id: "Q", label: "High (Q)", percent: "~25%" },
          { id: "H", label: "Max (H)", percent: "~30%" },
        ]
      : [
          { id: "L", label: "Thấp (L)", percent: "~7%" },
          { id: "M", label: "Vừa (M)", percent: "~15%" },
          { id: "Q", label: "Cao (Q)", percent: "~25%" },
          { id: "H", label: "Tối đa (H)", percent: "~30%" },
        ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
        <Shapes size={14} className="text-primary" />
        {locale === "en" ? "Style & corner eyes" : "Kiểu dáng & Mắt định vị"}
      </div>

      {/* Kiểu chấm QR */}
      <div>
        <label className="mb-2 block text-xs font-semibold text-slate-700">
          {locale === "en" ? "Dot styles" : "Kiểu điểm ảnh (Dot Styles)"}
        </label>
        <div className="grid grid-cols-3 gap-2">
          {dotStyles.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange({ ...options, dotStyle: item.id })}
              className={`rounded-xl border p-2.5 text-left transition-all ${
                options.dotStyle === item.id
                  ? "border-primary bg-primary-light text-primary shadow-sm dark:bg-blue-950/50 dark:border-blue-500 dark:text-blue-300"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800/40"
              }`}
            >
              <div className="text-xs font-bold">{item.label}</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                {item.desc}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Kiểu mắt định vị */}
      <div>
        <label className="mb-2 block text-xs font-semibold text-slate-700 dark:text-slate-200">
          {locale === "en" ? "Corner eye styles" : "Kiểu 3 mắt định vị (Corner Eyes)"}
        </label>
        <div className="grid grid-cols-3 gap-2">
          {eyeStyles.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange({ ...options, cornerEyeStyle: item.id })}
              className={`rounded-xl border p-2.5 text-left transition-all ${
                options.cornerEyeStyle === item.id
                  ? "border-primary bg-primary-light text-primary shadow-sm dark:bg-blue-950/50 dark:border-blue-500 dark:text-blue-300"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800/40"
              }`}
            >
              <div className="text-xs font-bold">{item.label}</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                {item.desc}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Mức độ sửa lỗi */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <ShieldCheck size={14} className="text-primary" />
            {locale === "en"
              ? "Error correction level"
              : "Mức sửa lỗi (Error Correction)"}
          </label>
          {options.logoUrl && (
            <span className="text-[11px] font-medium text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-200/50 dark:border-emerald-800/50">
              {locale === "en"
                ? "Locked to H level with a logo"
                : "Khóa mức H khi có Logo"}
            </span>
          )}
        </div>
        <div className="grid grid-cols-4 gap-2">
          {ecLevels.map((lvl) => {
            const isSelected = options.logoUrl
              ? lvl.id === "H"
              : options.errorCorrectionLevel === lvl.id;

            return (
              <button
                key={lvl.id}
                type="button"
                disabled={Boolean(options.logoUrl)}
                onClick={() => onChange({ ...options, errorCorrectionLevel: lvl.id })}
                className={`rounded-xl border py-2 px-1 text-center transition-all ${
                  isSelected
                    ? "border-primary bg-primary-light text-primary font-bold shadow-sm dark:bg-blue-950/50 dark:border-blue-500 dark:text-blue-300"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800/40"
                } disabled:opacity-60 disabled:cursor-not-allowed`}
              >
                <div className="text-xs">{lvl.label}</div>
                <div className="text-[10px] text-slate-400 dark:text-slate-400 mt-0.5">
                  {lvl.percent}
                </div>
              </button>
            );
          })}
        </div>
        <p className="mt-1.5 text-[11px] text-slate-500">
          {locale === "en"
            ? "A higher error-correction level keeps the QR code scannable even if it's partly obscured, dirty, or has a logo in the center."
            : "Mức sửa lỗi cao giúp mã QR vẫn quét được ngay cả khi bị che mờ, dính vết bẩn hoặc chèn logo ở trung tâm."}
        </p>
      </div>
    </div>
  );
}
