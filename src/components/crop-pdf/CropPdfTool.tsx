"use client";

import { Crop, Download, Loader2, RotateCcw, TriangleAlert } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import { Button } from "@/components/ui/Button";
import RectSelectOverlay from "@/components/censor-blur/RectSelectOverlay";
import { useCropPdf } from "./useCropPdf";
import { useLocale } from "@/hooks/useLocale";

const PDF_ACCEPTED_TYPES = ["application/pdf"];
const PDF_ACCEPTED_LABEL = "PDF";

export default function CropPdfTool() {
  const locale = useLocale();
  const {
    fileName,
    pageCount,
    previewUrl,
    previewSize,
    setPreviewSize,
    rect,
    setRect,
    status,
    errorMessage,
    loadFile,
    clearAll,
    cropAndDownload,
  } = useCropPdf();

  const canCrop = Boolean(rect) && status !== "cropping" && status !== "loading";

  return (
    <div className="space-y-4">
      {!previewUrl && (
        <UploadZone
          onFilesSelected={loadFile}
          acceptedTypes={PDF_ACCEPTED_TYPES}
          acceptedLabel={PDF_ACCEPTED_LABEL}
        />
      )}

      {status === "loading" && (
        <div className="shimmer flex h-48 items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 text-sm text-slate-400">
          {locale === "en" ? "Loading PDF…" : "Đang tải PDF…"}
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          <TriangleAlert size={15} className="shrink-0" />
          {errorMessage}
        </div>
      )}

      {previewUrl && (
        <>
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <span
              className="min-w-0 flex-1 truncate text-sm text-slate-600"
              title={fileName ?? undefined}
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

          <p className="text-xs text-slate-500 dark:text-slate-400">
            {locale === "en"
              ? "Drag a box on the preview below to pick the area to keep — it will be applied to every page at the same relative position."
              : "Kéo một khung trên ảnh xem trước bên dưới để chọn vùng muốn giữ lại — khung này sẽ được áp dụng cho mọi trang ở cùng vị trí tương đối."}
          </p>

          <div
            className="relative mx-auto w-full max-w-md overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
            style={
              previewSize
                ? { aspectRatio: `${previewSize.width} / ${previewSize.height}` }
                : undefined
            }
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- data URL preview, no benefit from next/image optimization */}
            <img
              src={previewUrl}
              alt={locale === "en" ? "Page 1 preview" : "Xem trước trang 1"}
              className="h-full w-full object-contain"
              onLoad={(e) => {
                const img = e.currentTarget;
                setPreviewSize({ width: img.naturalWidth, height: img.naturalHeight });
              }}
            />
            {previewSize && (
              <RectSelectOverlay
                rects={rect ? [rect] : []}
                onRectsChange={(newRects) =>
                  setRect(newRects.length > 0 ? newRects[newRects.length - 1] : null)
                }
                containerWidth={previewSize.width}
                containerHeight={previewSize.height}
              />
            )}
          </div>

          <Button
            variant="primary"
            size="md"
            disabled={!canCrop}
            onClick={cropAndDownload}
            className="w-full justify-center gap-1.5"
          >
            {status === "cropping" ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Crop size={16} />
            )}
            {locale === "en" ? "Crop & download PDF" : "Cắt & tải PDF"}
          </Button>
          {!rect && (
            <p className="flex items-center gap-1.5 text-center text-xs text-slate-400">
              <Download size={12} />
              {locale === "en"
                ? "Draw a box above first."
                : "Hãy kéo khung ở trên trước."}
            </p>
          )}
        </>
      )}
    </div>
  );
}
