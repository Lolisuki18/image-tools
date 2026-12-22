"use client";

import { useCarriedState } from "@/lib/carriedState";
import { useRef } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Loader2,
  PenTool,
  RotateCcw,
  TriangleAlert,
  X,
} from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import { Button } from "@/components/ui/Button";
import PositionGridPicker from "@/components/watermark/PositionGridPicker";
import SavedSignature from "./SavedSignature";
import SignaturePad from "./SignaturePad";
import SignPdfPreview, { MAX_SCALE_PERCENT, MIN_SCALE_PERCENT } from "./SignPdfPreview";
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
    fileBytes,
    pageCount,
    selectedPages,
    togglePage,
    isAllPagesSelected,
    setAllPagesSelected,
    previewPageIndex,
    setPreviewPageIndex,
    position,
    setPosition,
    customPosition,
    setCustomPosition,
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

  const [mode, setMode] = useCarriedState<"draw" | "upload">("sign.mode", "draw");
  const uploadInputRef = useRef<HTMLInputElement>(null);

  const canApply =
    Boolean(fileName) &&
    Boolean(signatureFile) &&
    status !== "exporting" &&
    status !== "loading" &&
    status !== "error";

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

          <div className="grid gap-4 sm:grid-cols-2">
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
                    mode === "draw"
                      ? "bg-primary text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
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
                    mode === "upload"
                      ? "bg-primary text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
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
                    setSignatureFile(
                      new File([blob], "signature.png", { type: "image/png" })
                    );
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
                      {locale === "en"
                        ? "Choose a signature image (PNG/JPEG)"
                        : "Chọn ảnh chữ ký (PNG/JPEG)"}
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

              <SavedSignature
                signatureFile={signatureFile}
                disabled={status === "exporting"}
                onUse={(file) => {
                  setMode("upload");
                  setSignatureFile(file);
                }}
              />

              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-slate-700">
                  {locale === "en" ? "Position" : "Vị trí"}
                </p>
                <PositionGridPicker
                  value={customPosition ? null : position}
                  onChange={(next) => {
                    setPosition(next);
                    setCustomPosition(null);
                  }}
                  disabled={status === "exporting"}
                />
                <p className="text-xs text-slate-500">
                  {locale === "en"
                    ? "Or drag the signature on the preview; pull its corner to resize."
                    : "Hoặc kéo chữ ký ngay trên bản xem trước; kéo góc để đổi cỡ."}
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">
                  {locale === "en"
                    ? `Size: ${scalePercent}% of page width`
                    : `Kích thước: ${scalePercent}% chiều rộng trang`}
                </label>
                <input
                  type="range"
                  min={MIN_SCALE_PERCENT}
                  max={MAX_SCALE_PERCENT}
                  value={scalePercent}
                  disabled={status === "exporting"}
                  onChange={(e) => setScalePercent(Number(e.target.value))}
                  style={rangeProgressStyle(
                    scalePercent,
                    MIN_SCALE_PERCENT,
                    MAX_SCALE_PERCENT
                  )}
                  className="w-full"
                />
              </div>

              {pageCount > 1 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold text-slate-700">
                      {locale === "en" ? "Sign on pages" : "Ký ở các trang"}
                    </label>
                    <button
                      type="button"
                      disabled={status === "exporting"}
                      onClick={() => setAllPagesSelected(!isAllPagesSelected)}
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                        isAllPagesSelected
                          ? "bg-primary text-white shadow-sm"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {locale === "en" ? "All pages" : "Toàn bộ trang"}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {Array.from({ length: pageCount }, (_, i) => i).map((i) => {
                      const active = selectedPages.includes(i);
                      return (
                        <button
                          key={i}
                          type="button"
                          disabled={status === "exporting"}
                          onClick={() => togglePage(i)}
                          title={locale === "en" ? `Page ${i + 1}` : `Trang ${i + 1}`}
                          className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                            active
                              ? "bg-primary text-white shadow-sm"
                              : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                          } ${previewPageIndex === i ? "ring-2 ring-primary/40 ring-offset-1" : ""}`}
                        >
                          {i + 1}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs text-slate-400">
                    {locale === "en"
                      ? "Click a page number to toggle it — unselected pages stay untouched, no signature added."
                      : "Bấm vào số trang để chọn/bỏ chọn — các trang không chọn sẽ giữ nguyên, không bị ký."}
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <p className="text-center text-sm font-semibold text-slate-700">
                {locale === "en" ? "Preview" : "Xem trước"}
              </p>
              {fileBytes && (
                <SignPdfPreview
                  fileBytes={fileBytes}
                  fileName={fileName}
                  pageIndex={previewPageIndex}
                  position={position}
                  customPosition={customPosition}
                  onCustomPositionChange={setCustomPosition}
                  scalePercent={scalePercent}
                  onScalePercentChange={setScalePercent}
                  disabled={status === "exporting"}
                  signatureFile={signatureFile}
                  isPageSelected={selectedPages.includes(previewPageIndex)}
                />
              )}
              {pageCount > 1 && (
                <div className="flex items-center justify-center gap-3">
                  <button
                    type="button"
                    disabled={previewPageIndex === 0}
                    onClick={() => setPreviewPageIndex(Math.max(0, previewPageIndex - 1))}
                    aria-label={locale === "en" ? "Previous page" : "Trang trước"}
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <span className="text-xs font-medium text-slate-500">
                    {locale === "en" ? "Page" : "Trang"} {previewPageIndex + 1}/
                    {pageCount}
                  </span>
                  <button
                    type="button"
                    disabled={previewPageIndex === pageCount - 1}
                    onClick={() =>
                      setPreviewPageIndex(Math.min(pageCount - 1, previewPageIndex + 1))
                    }
                    aria-label={locale === "en" ? "Next page" : "Trang sau"}
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </div>
          </div>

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
              <PenTool size={16} />
            )}
            {locale === "en" ? "Insert signature & download" : "Chèn chữ ký & tải PDF"}
          </Button>
        </>
      )}
    </div>
  );
}
