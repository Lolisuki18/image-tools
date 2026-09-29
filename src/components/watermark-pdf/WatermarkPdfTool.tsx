"use client";

import { Loader2, RotateCcw, Stamp, TriangleAlert } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import { Button } from "@/components/ui/Button";
import WatermarkConfigPanel from "@/components/watermark/WatermarkConfigPanel";
import { useWatermarkPdf } from "./useWatermarkPdf";
import { useLocale } from "@/hooks/useLocale";

const PDF_ACCEPTED_TYPES = ["application/pdf"];
const PDF_ACCEPTED_LABEL = "PDF";

export default function WatermarkPdfTool() {
  const locale = useLocale();
  const {
    fileName,
    pageCount,
    logoFile,
    setLogoFile,
    config,
    setConfig,
    status,
    errorMessage,
    loadFile,
    clearAll,
    applyAndDownload,
  } = useWatermarkPdf();

  const canApply =
    Boolean(fileName) &&
    status !== "exporting" &&
    status !== "loading" &&
    status !== "error" &&
    (config.mode === "text" ? config.text.trim().length > 0 : Boolean(logoFile));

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
            <Button variant="ghost" size="sm" onClick={clearAll}>
              <RotateCcw size={14} />
              {locale === "en" ? "Choose another file" : "Chọn file khác"}
            </Button>
          </div>

          <WatermarkConfigPanel
            config={config}
            onConfigChange={setConfig}
            logoFile={logoFile}
            onLogoFileChange={setLogoFile}
            disabled={status === "exporting"}
          />

          <Button
            variant="primary"
            size="md"
            disabled={!canApply}
            onClick={applyAndDownload}
            className="w-full justify-center gap-1.5"
          >
            {status === "exporting" ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Stamp size={16} />
            )}
            {locale === "en" ? "Apply watermark & download" : "Đóng dấu & tải PDF"}
          </Button>
        </>
      )}
    </div>
  );
}
