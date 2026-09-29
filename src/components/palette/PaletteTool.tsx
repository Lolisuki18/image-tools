"use client";

import { Loader2, TriangleAlert } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import SmartSuggestBanner from "@/components/upload/SmartSuggestBanner";
import ColorSwatchCard from "./ColorSwatchCard";
import { usePalette } from "./usePalette";
import { useSmartSuggestion } from "@/hooks/useSmartSuggestion";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/hooks/useLocale";

export default function PaletteTool() {
  const locale = useLocale();
  const { previewUrl, fileName, status, swatches, errorMessage, extractFromFile, reset } =
    usePalette();

  const handleFiles = (files: File[]) => {
    const file = files[0];
    if (!file) return;
    extractFromFile(file);
  };

  const { suggestion, handleFilesSelected, accept, dismiss } =
    useSmartSuggestion(handleFiles);

  if (!previewUrl) {
    return <UploadZone onFilesSelected={handleFilesSelected} />;
  }

  return (
    <div className="space-y-5">
      {suggestion && (
        <SmartSuggestBanner
          suggestion={suggestion}
          onAccept={accept}
          onDismiss={dismiss}
        />
      )}

      <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
          {/* eslint-disable-next-line @next/next/no-img-element -- blob URL preview */}
          <img
            src={previewUrl}
            alt={fileName ?? (locale === "en" ? "Uploaded image" : "Ảnh đã tải lên")}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-800">{fileName}</p>
          {status === "processing" && (
            <span className="mt-1 flex items-center gap-1.5 text-xs text-primary">
              <Loader2 size={12} className="animate-spin" />
              {locale === "en" ? "Extracting colors..." : "Đang lấy màu..."}
            </span>
          )}
          {status === "error" && (
            <span className="mt-1 flex items-center gap-1.5 text-xs text-red-500">
              <TriangleAlert size={12} />
              {errorMessage ??
                (locale === "en"
                  ? "Couldn't process this image"
                  : "Không thể xử lý ảnh này")}
            </span>
          )}
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={reset}
          className="shrink-0 text-slate-500 hover:text-primary"
        >
          {locale === "en" ? "Choose another image" : "Chọn ảnh khác"}
        </Button>
      </div>

      {status === "done" && swatches.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {swatches.map((swatch) => (
            <ColorSwatchCard key={swatch.id} swatch={swatch} />
          ))}
        </div>
      )}
    </div>
  );
}
