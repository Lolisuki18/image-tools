"use client";

import { useCarriedState } from "@/lib/carriedState";
import { FileSearch, Loader2, RotateCcw, TriangleAlert } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useOcrPdf } from "./useOcrPdf";
import { useLocale } from "@/hooks/useLocale";
import type { OcrLang } from "@/components/ocr/types";

const PDF_ACCEPTED_TYPES = ["application/pdf"];
const PDF_ACCEPTED_LABEL = "PDF";

const LANG_OPTIONS: { value: OcrLang; labelVi: string; labelEn: string }[] = [
  { value: "vie", labelVi: "Tiếng Việt", labelEn: "Vietnamese" },
  { value: "eng", labelVi: "English", labelEn: "English" },
  {
    value: "vie+eng",
    labelVi: "Cả hai (Việt + Anh)",
    labelEn: "Both (Vietnamese + English)",
  },
];

export default function OcrPdfTool() {
  const locale = useLocale();
  const {
    fileName,
    pageCount,
    status,
    progress,
    progressLabel,
    errorMessage,
    loadFile,
    clearAll,
    runOcrAndDownload,
  } = useOcrPdf();
  const [lang, setLang] = useCarriedState<OcrLang>("ocr-pdf.lang", "vie");

  const isBusy = status === "processing" || status === "loading";

  return (
    <div className="space-y-4">
      {!fileName && (
        <UploadZone
          onFilesSelected={loadFile}
          acceptedTypes={PDF_ACCEPTED_TYPES}
          acceptedLabel={PDF_ACCEPTED_LABEL}
        />
      )}

      {status === "loading" && (
        <div className="shimmer flex h-24 items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 text-sm text-slate-400">
          {locale === "en" ? "Loading PDF…" : "Đang tải PDF…"}
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          <TriangleAlert size={15} className="shrink-0" />
          {errorMessage}
        </div>
      )}

      {fileName && status !== "loading" && (
        <>
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <span
              className="min-w-0 flex-1 truncate text-sm text-slate-600"
              title={fileName}
            >
              {fileName}{" "}
              <span className="text-slate-400">
                ({pageCount} {locale === "en" ? "pages" : "trang"})
              </span>
            </span>
            <Button variant="ghost" size="sm" disabled={isBusy} onClick={clearAll}>
              <RotateCcw size={14} />
              {locale === "en" ? "Choose another file" : "Chọn file khác"}
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="text-sm font-medium text-slate-700" htmlFor="ocr-pdf-lang">
              {locale === "en" ? "Language:" : "Ngôn ngữ:"}
            </label>
            <select
              id="ocr-pdf-lang"
              value={lang}
              onChange={(e) => setLang(e.target.value as OcrLang)}
              disabled={isBusy}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {LANG_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {locale === "en" ? option.labelEn : option.labelVi}
                </option>
              ))}
            </select>

            <Button
              onClick={() => runOcrAndDownload(lang)}
              disabled={isBusy}
              size="sm"
              className="ml-auto"
            >
              {isBusy ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <FileSearch size={15} />
              )}
              {isBusy
                ? locale === "en"
                  ? "Processing..."
                  : "Đang xử lý..."
                : locale === "en"
                  ? "Run OCR & download"
                  : "Chạy OCR & tải PDF"}
            </Button>
          </div>

          {isBusy && (
            <div className="space-y-2">
              {progress && (
                <ProgressBar value={(progress.processed / progress.total) * 100} />
              )}
              <p className="text-xs text-slate-500">
                {progressLabel}
                {progress
                  ? ` (${progress.processed}/${progress.total} ${locale === "en" ? "pages" : "trang"})`
                  : ""}
              </p>
            </div>
          )}

          {status === "done" && (
            <p className="text-sm text-emerald-600">
              {locale === "en"
                ? "Done — the searchable PDF has been downloaded."
                : "Hoàn tất — file PDF có thể tìm kiếm đã được tải xuống."}
            </p>
          )}
        </>
      )}
    </div>
  );
}
