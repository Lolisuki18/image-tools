"use client";

import { useRef, useState } from "react";
import { Image as ImageIcon, Loader2, PenTool, RotateCcw, TriangleAlert, X } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import { Button } from "@/components/ui/Button";
import PositionGridPicker from "@/components/watermark/PositionGridPicker";
import SignaturePad from "./SignaturePad";
import { useSignPdf } from "./useSignPdf";
import { useLocale } from "@/hooks/useLocale";
import type { CSSProperties } from "react";

const PDF_ACCEPTED_TYPES = ["application/pdf"];
const PDF_ACCEPTED_LABEL = "PDF";

function rangeProgressStyle(value: number, min: number, max: number): CSSProperties {
  const percent = ((value - min) / (max - min)) * 100;
  return { "--range-progress": `${percent}%` } as CSSProperties;
}

export default function SignPdfTool() {
  const locale = useLocale();
  const {
    fileName,
    pageCount,
    pageIndex,
    setPageIndex,
    position,
    setPosition,
    scalePercent,
    setScalePercent,
    signatureFile,
    setSignatureFile,
    status,
    errorMessage,
    loadFile,
    clearAll,
    applyAndDownload,
  } = useSignPdf();

  const [mode, setMode] = useState<"draw" | "upload">("draw");
  const uploadInputRef = useRef<HTMLInputElement>(null);

  const canApply = Boolean(fileName) && Boolean(signatureFile) && status !== "exporting" && status !== "loading" && status !== "error";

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
            <span className="min-w-0 flex-1 truncate text-sm text-slate-600" title={fileName}>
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

          <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex gap-2">
              <button
                type="button"
                disabled={status === "exporting"}
                onClick={() => {
                  setMode("draw");
                  setSignatureFile(null);
                }}
                className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                  mode === "draw" ? "bg-primary text-white shadow-sm" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {locale === "en" ? "Draw signature" : "Vẽ chữ ký"}
              </button>
              <button
                type="button"
                disabled={status === "exporting"}
                onClick={() => {
                  setMode("upload");
                  setSignatureFile(null);
                }}
                className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                  mode === "upload" ? "bg-primary text-white shadow-sm" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {locale === "en" ? "Upload image" : "Tải ảnh chữ ký"}
              </button>
            </div>

            {mode === "draw" ? (
              <SignaturePad
                disabled={status === "exporting"}
                onChange={(blob) => {
                  if (!blob) {
                    setSignatureFile(null);
                    return;
                  }
                  setSignatureFile(new File([blob], "signature.png", { type: "image/png" }));
                }}
              />
            ) : (
              <div className="space-y-2">
                {signatureFile ? (
                  <div className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-600">
                    <ImageIcon size={15} className="shrink-0 text-slate-400" />
                    <span className="truncate">{signatureFile.name}</span>
                    <button
                      type="button"
                      onClick={() => setSignatureFile(null)}
                      aria-label={locale === "en" ? "Remove image" : "Xóa ảnh"}
                      className="ml-auto shrink-0 text-slate-400 hover:text-red-500"
                    >
                      <X size={15} />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={status === "exporting"}
                    onClick={() => uploadInputRef.current?.click()}
                    className="w-full rounded-lg border-2 border-dashed border-slate-300 px-3 py-3 text-sm text-slate-500 transition-colors hover:border-primary/50 hover:bg-primary-light/40 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {locale === "en" ? "Choose a signature image (PNG/JPEG)" : "Chọn ảnh chữ ký (PNG/JPEG)"}
                  </button>
                )}
                <input
                  ref={uploadInputRef}
                  type="file"
                  accept="image/png,image/jpeg"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0] ?? null;
                    setSignatureFile(file);
                    e.target.value = "";
                  }}
                />
              </div>
            )}

            <div className="space-y-1.5">
              <p className="text-sm font-semibold text-slate-700">{locale === "en" ? "Position" : "Vị trí"}</p>
              <PositionGridPicker value={position} onChange={setPosition} disabled={status === "exporting"} />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">
                {locale === "en" ? `Size: ${scalePercent}% of page width` : `Kích thước: ${scalePercent}% chiều rộng trang`}
              </label>
              <input
                type="range"
                min={10}
                max={60}
                value={scalePercent}
                disabled={status === "exporting"}
                onChange={(e) => setScalePercent(Number(e.target.value))}
                style={rangeProgressStyle(scalePercent, 10, 60)}
                className="w-full"
              />
            </div>

            {pageCount > 1 && (
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">
                  {locale === "en" ? "Sign on page" : "Ký ở trang"}
                </label>
                <input
                  type="number"
                  min={1}
                  max={pageCount}
                  value={pageIndex + 1}
                  disabled={status === "exporting"}
                  onChange={(e) => {
                    const value = Math.min(pageCount, Math.max(1, Number(e.target.value) || 1));
                    setPageIndex(value - 1);
                  }}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            )}
          </div>

          <Button
            variant="primary"
            size="md"
            disabled={!canApply}
            onClick={applyAndDownload}
            className="w-full justify-center gap-1.5"
          >
            {status === "exporting" ? <Loader2 size={16} className="animate-spin" /> : <PenTool size={16} />}
            {locale === "en" ? "Insert signature & download" : "Chèn chữ ký & tải PDF"}
          </Button>
        </>
      )}
    </div>
  );
}
