"use client";

import { useId, useRef } from "react";
import type { QRStyleOptions } from "../types";
import { Image as ImageIcon, Upload, Trash2 } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";

type LogoUploaderProps = {
  options: QRStyleOptions;
  onChange: (options: QRStyleOptions) => void;
};

export default function LogoUploader({ options, onChange }: LogoUploaderProps) {
  const locale = useLocale();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileInputId = useId();

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      // Đọc kích thước ảnh để tính aspect ratio
      const img = new Image();
      img.onload = () => {
        const aspect = img.naturalWidth / img.naturalHeight || 1;
        onChange({
          ...options,
          logoUrl: dataUrl,
          logoAspectRatio: aspect,
          errorCorrectionLevel: "H", // Tự động nâng cấp mức H
        });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleRemoveLogo = () => {
    onChange({
      ...options,
      logoUrl: undefined,
      logoAspectRatio: undefined,
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
        <ImageIcon size={14} className="text-primary" />
        {locale === "en" ? "Add a center logo" : "Chèn Logo ở trung tâm"}
      </div>

      <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 p-3.5">
        {options.logoUrl ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative h-12 w-12 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1.5 shadow-sm flex items-center justify-center overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={options.logoUrl}
                  alt="Logo preview"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  {locale === "en" ? "Logo applied" : "Logo đã được áp dụng"}
                </p>
                <p className="text-[11px] text-slate-400 dark:text-slate-400">
                  {locale === "en"
                    ? "Automatically centered & keeps its aspect ratio"
                    : "Tự động căn giữa & bảo toàn tỷ lệ khung hình"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleRemoveLogo}
              className="flex items-center gap-1 rounded-lg border border-red-200 dark:border-red-900/50 bg-white dark:bg-red-950/30 px-2.5 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 shadow-sm hover:bg-red-50 dark:hover:bg-red-950/60 active:scale-95 transition-all"
            >
              <Trash2 size={13} />
              {locale === "en" ? "Remove logo" : "Xóa logo"}
            </button>
          </div>
        ) : (
          <div>
            <div
              onClick={() => fileInputRef.current?.click()}
              className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700/80 bg-white dark:bg-slate-900/60 p-4 text-center transition-all hover:border-primary/60 hover:bg-primary-light/30 dark:hover:bg-blue-950/30"
            >
              <Upload size={22} className="text-slate-400 dark:text-slate-400 mb-1.5" />
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {locale === "en"
                  ? "Upload a logo from your device"
                  : "Tải ảnh Logo từ máy tính / điện thoại"}
              </p>
              <p className="text-[11px] text-slate-400 dark:text-slate-400 mt-0.5">
                {locale === "en"
                  ? "PNG, JPG, SVG, WebP (a transparent PNG is recommended)"
                  : "Định dạng PNG, JPG, SVG, WebP (Khuyên dùng PNG nền trong suốt)"}
              </p>
            </div>
          </div>
        )}

        <input
          id={fileInputId}
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/svg+xml,image/webp"
          className="hidden"
          onChange={handleFileUpload}
        />
      </div>
    </div>
  );
}
