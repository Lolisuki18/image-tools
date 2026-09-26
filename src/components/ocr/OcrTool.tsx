"use client";

import { useState } from "react";
import { Copy, Check, Loader2, ScanText, TriangleAlert } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import SmartSuggestBanner from "@/components/upload/SmartSuggestBanner";
import { useOcr } from "./useOcr";
import { useCopyToClipboard } from "@/lib/useCopyToClipboard";
import { useSmartSuggestion } from "@/hooks/useSmartSuggestion";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { OcrLang } from "./types";

const LANG_OPTIONS: { value: OcrLang; label: string }[] = [
  { value: "vie", label: "Tiếng Việt" },
  { value: "eng", label: "English" },
  { value: "vie+eng", label: "Cả hai (Việt + Anh)" },
];

export default function OcrTool() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [lang, setLang] = useState<OcrLang>("vie");
  const { status, progress, progressLabel, resultText, errorMessage, recognize, reset } =
    useOcr();
  const { copiedValue, copy } = useCopyToClipboard();

  const handleFiles = (files: File[]) => {
    const nextFile = files[0];
    if (!nextFile) return;
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(nextFile);
    });
    setFile(nextFile);
    reset();
  };

  const { suggestion, handleFilesSelected, accept, dismiss } = useSmartSuggestion(handleFiles);

  const handleReset = () => {
    setFile(null);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    reset();
  };

  const isBusy = status === "loading-model" || status === "recognizing";

  if (!file || !previewUrl) {
    return <UploadZone onFilesSelected={handleFilesSelected} />;
  }

  return (
    <div className="space-y-5">
      {suggestion && <SmartSuggestBanner suggestion={suggestion} onAccept={accept} onDismiss={dismiss} />}

      <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
          {/* eslint-disable-next-line @next/next/no-img-element -- blob URL preview */}
          <img src={previewUrl} alt={file.name} className="h-full w-full object-cover" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-800">{file.name}</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleReset}
          disabled={isBusy}
          className="shrink-0 text-slate-500 hover:text-primary"
        >
          Chọn ảnh khác
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="text-sm font-medium text-slate-700" htmlFor="ocr-lang">
          Ngôn ngữ:
        </label>
        <select
          id="ocr-lang"
          value={lang}
          onChange={(e) => setLang(e.target.value as OcrLang)}
          disabled={isBusy}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {LANG_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <Button onClick={() => recognize(file, lang)} disabled={isBusy} size="sm" className="ml-auto">
          {isBusy ? <Loader2 size={15} className="animate-spin" /> : <ScanText size={15} />}
          {isBusy ? "Đang quét..." : "Quét chữ"}
        </Button>
      </div>

      {isBusy && (
        <div className="space-y-2">
          <ProgressBar value={progress} />
          <p className="text-xs text-slate-500">{progressLabel}</p>
        </div>
      )}

      {status === "error" && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-600">
          <TriangleAlert size={15} className="shrink-0" />
          {errorMessage ?? "Không thể nhận diện chữ trong ảnh này"}
        </div>
      )}

      {status === "done" && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-700">Kết quả:</p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => copy(resultText)}
              disabled={!resultText}
            >
              {copiedValue === resultText ? <Check size={13} /> : <Copy size={13} />}
              {copiedValue === resultText ? "Đã sao chép" : "Sao chép"}
            </Button>
          </div>
          <textarea
            readOnly
            value={resultText || "(Không nhận diện được chữ nào trong ảnh này)"}
            rows={8}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700 focus:outline-none"
          />
        </div>
      )}
    </div>
  );
}
