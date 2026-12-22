"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import {
  Loader2,
  TriangleAlert,
  ImageOff,
  Download,
  RefreshCw,
  ChevronsLeftRight,
  Info,
} from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Button } from "@/components/ui/Button";
import SplitPane from "@/components/ui/SplitPane";
import ZoomToolbar from "@/components/ui/ZoomToolbar";
import BeforeAfterSlider from "@/components/ui/BeforeAfterSlider";
import RectSelectOverlay from "@/components/censor-blur/RectSelectOverlay";
import { saveBlob } from "@/lib/saveBlob";
import { useZoomPan } from "@/hooks/useZoomPan";
import { useBlurBackground } from "./useBlurBackground";
import { useLocale } from "@/hooks/useLocale";
import { FORMAT_EXTENSION } from "@/lib/imageConversion";
import { resolveImageFormat } from "@/lib/imageCanvas";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ACCEPTED_LABEL = "JPG, PNG, WebP, HEIC";

function rangeProgressStyle(value: number, min: number, max: number): CSSProperties {
  const percent = ((value - min) / (max - min)) * 100;
  return { "--range-progress": `${percent}%` } as CSSProperties;
}

const T = {
  loadingModel: {
    vi: "Đang tải AI model lần đầu…",
    en: "Loading the AI model for the first time…",
  },
  loadingModelHint: {
    vi: "Chỉ cần tải một lần (~12 MB). Từ lần sau sẽ xử lý ngay lập tức nhờ cache.",
    en: "Only needs to load once (~12 MB). It'll be instant next time thanks to caching.",
  },
  processing: { vi: "Đang phân tích chủ thể…", en: "Analyzing the subject…" },
  processingHint: {
    vi: "Thời gian tuỳ thuộc vào độ phức tạp của ảnh.",
    en: "Time depends on how complex the image is.",
  },
  compositing: { vi: "Đang ghép hiệu ứng mờ…", en: "Compositing the blur effect…" },
  failed: { vi: "Làm mờ nền thất bại", en: "Background blur failed" },
  unknownError: { vi: "Lỗi không xác định.", en: "Unknown error." },
  retry: { vi: "Thử lại", en: "Retry" },
  chooseAnother: { vi: "Chọn ảnh khác", en: "Choose another image" },
  download: { vi: "Tải ảnh về", en: "Download image" },
  tryAnother: { vi: "Thử ảnh khác", en: "Try another image" },
  processingLabel: { vi: "Ảnh đang xử lý:", en: "Processing image:" },
  originalAlt: { vi: "Preview ảnh gốc", en: "Original image preview" },
  blurAmount: { vi: "Cường độ mờ", en: "Blur amount" },
  protectHeading: { vi: "Giữ nét thêm 1 vùng khác?", en: "Keep another area sharp?" },
  protectNote: {
    vi: "AI chỉ tự nhận diện 1 chủ thể chính. Nếu còn vùng khác bạn muốn giữ nét (ví dụ bó hoa, biển hiệu...), kéo khung lên đúng vùng đó bên dưới.",
    en: "The AI only auto-detects one main subject. If there's another area you want to keep sharp (e.g. flowers, a sign...), drag a box over it below.",
  },
  protectClear: { vi: "Xóa các khung đã chọn", en: "Clear selected boxes" },
} as const;

export default function BlurBackgroundTool() {
  const locale = useLocale();
  const {
    item,
    blurAmount,
    setBlurAmount,
    protectRects,
    setProtectRects,
    previewSize,
    processFile,
    reset,
  } = useBlurBackground();
  const {
    containerRef: zoomContainerRef,
    contentRef: zoomContentRef,
    zoom,
    reset: resetZoom,
    zoomIn,
    zoomOut,
    panMode,
    togglePanMode,
  } = useZoomPan();
  const protectCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    return () => {
      reset();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const canvas = protectCanvasRef.current;
    if (!canvas || !item?.originalUrl || !previewSize) return;
    canvas.width = previewSize.width;
    canvas.height = previewSize.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const img = new Image();
    img.onload = () => ctx.drawImage(img, 0, 0, previewSize.width, previewSize.height);
    img.src = item.originalUrl;
  }, [item?.originalUrl, item?.status, previewSize]);

  return (
    <div className="space-y-5">
      {!item && (
        <UploadZone
          onFilesSelected={(files) => files.length > 0 && processFile(files[0])}
          acceptedTypes={ACCEPTED_TYPES}
          acceptedLabel={ACCEPTED_LABEL}
        />
      )}

      {item && (
        <>
          {item.status === "loading-model" && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="h-0.5 -mx-6 -mt-6 mb-5 bg-linear-to-r from-primary to-sky-400" />
              <p className="text-sm font-semibold text-slate-700">
                {T.loadingModel[locale]}
              </p>
              <p className="mt-1 text-xs text-slate-500">{T.loadingModelHint[locale]}</p>
              <ProgressBar value={item.modelProgress ?? 0} className="mt-4" />
              <p className="mt-2 text-right text-xs font-medium text-primary">
                {item.modelProgress ?? 0}%
              </p>
            </div>
          )}

          {(item.status === "processing" ||
            (item.status === "compositing" && !item.resultUrl)) && (
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-light">
                <Loader2 size={20} className="animate-spin text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-700">
                  {item.status === "compositing"
                    ? T.compositing[locale]
                    : T.processing[locale]}
                </p>
                {item.status === "processing" && (
                  <p className="text-xs text-slate-400">{T.processingHint[locale]}</p>
                )}
              </div>
            </div>
          )}

          {item.status === "error" && (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4">
                <TriangleAlert size={18} className="mt-0.5 shrink-0 text-red-500" />
                <div>
                  <p className="text-sm font-semibold text-red-700">{T.failed[locale]}</p>
                  <p className="mt-0.5 text-sm text-red-600">
                    {item.errorMessage ?? T.unknownError[locale]}
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => processFile(item.file)}
                >
                  {T.retry[locale]}
                </Button>
                <Button variant="ghost" size="sm" onClick={reset}>
                  {T.chooseAnother[locale]}
                </Button>
              </div>
            </div>
          )}

          {(item.status === "done" || item.status === "compositing") &&
            item.resultUrl &&
            item.resultBlob && (
              <SplitPane
                sidebar={
                  <div className="space-y-5">
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-slate-700">
                        {T.blurAmount[locale]}: {blurAmount}%
                      </label>
                      <input
                        type="range"
                        min={10}
                        max={100}
                        value={blurAmount}
                        onChange={(e) => setBlurAmount(Number(e.target.value))}
                        style={rangeProgressStyle(blurAmount, 10, 100)}
                        className="w-full"
                      />
                    </div>

                    <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <p className="text-sm font-semibold text-slate-700">
                        {T.protectHeading[locale]}
                      </p>
                      <div className="flex items-start gap-1.5 text-xs text-slate-500">
                        <Info size={13} className="mt-0.5 shrink-0" />
                        <span>{T.protectNote[locale]}</span>
                      </div>
                      {previewSize && (
                        <div className="relative mx-auto w-full max-w-65 overflow-hidden rounded-lg border border-slate-200 bg-checkerboard">
                          <canvas
                            ref={protectCanvasRef}
                            className="block h-auto w-full"
                          />
                          <RectSelectOverlay
                            rects={protectRects}
                            onRectsChange={setProtectRects}
                            containerWidth={previewSize.width}
                            containerHeight={previewSize.height}
                          />
                        </div>
                      )}
                      {protectRects.length > 0 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setProtectRects([])}
                          className="text-slate-400 hover:text-red-500"
                        >
                          {T.protectClear[locale]}
                        </Button>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          saveBlob(
                            item.resultBlob!,
                            `${item.file.name.replace(/\.[^/.]+$/, "")}_blurred-bg.${FORMAT_EXTENSION[resolveImageFormat(item.file.type)]}`
                          )
                        }
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-linear-to-r from-primary to-primary-dark px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:shadow-md hover:shadow-primary/20 active:scale-95"
                      >
                        <Download size={14} />
                        {T.download[locale]}
                      </button>
                      <Button variant="ghost" size="sm" onClick={reset}>
                        <RefreshCw size={14} />
                        {T.tryAnother[locale]}
                      </Button>
                    </div>
                  </div>
                }
              >
                <div
                  ref={zoomContainerRef}
                  className="relative h-[70vh] w-full touch-none overflow-hidden rounded-2xl border border-slate-200 bg-checkerboard"
                >
                  <div ref={zoomContentRef} className="h-full w-full origin-top-left">
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                      <div className="h-0.5 bg-linear-to-r from-primary to-sky-400" />
                      <div className="flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-slate-500">
                        <ChevronsLeftRight size={14} />
                        {locale === "en"
                          ? "Drag to compare before / after"
                          : "Kéo để so sánh trước / sau"}
                      </div>
                      <BeforeAfterSlider
                        beforeUrl={item.originalUrl}
                        afterUrl={item.resultUrl}
                        beforeLabel={locale === "en" ? "Original" : "Gốc"}
                        afterLabel={
                          locale === "en" ? "Blurred background" : "Nền đã làm mờ"
                        }
                        interactive={!panMode}
                      />
                    </div>
                  </div>
                  <ZoomToolbar
                    zoom={zoom}
                    onZoomIn={zoomIn}
                    onZoomOut={zoomOut}
                    onReset={resetZoom}
                    panMode={panMode}
                    onTogglePanMode={togglePanMode}
                  />
                </div>
              </SplitPane>
            )}

          {(item.status === "idle" ||
            item.status === "loading-model" ||
            item.status === "processing") && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
                <ImageOff size={15} className="shrink-0 text-slate-400" />
                <p className="text-sm font-medium text-slate-600">
                  {T.processingLabel[locale]}{" "}
                  <span className="font-semibold text-slate-800">{item.file.name}</span>
                </p>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element -- blob URL preview */}
              <img
                src={item.originalUrl}
                alt={T.originalAlt[locale]}
                className="block max-h-64 w-full object-contain"
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
