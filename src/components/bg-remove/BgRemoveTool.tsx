"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, TriangleAlert, ImageOff, Download, RefreshCw } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import SmartSuggestBanner from "@/components/upload/SmartSuggestBanner";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import SplitPane from "@/components/ui/SplitPane";
import ZoomToolbar from "@/components/ui/ZoomToolbar";
import { formatBytes } from "@/lib/format";
import { saveBlob } from "@/lib/saveBlob";
import { useZoomPan } from "@/hooks/useZoomPan";
import { useBackgroundRemover } from "./useBackgroundRemover";
import { useSmartSuggestion } from "@/hooks/useSmartSuggestion";
import { consumePendingHandoff } from "@/lib/pendingHandoff";
import { useLocale } from "@/hooks/useLocale";
import { replaceBackground } from "@/lib/imageReplaceBackground";
import BackgroundPicker, { type Background } from "./BackgroundPicker";
import BgRemoveResultCard from "./BgRemoveResultCard";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ACCEPTED_LABEL = "JPG, PNG, WebP, HEIC";

const T = {
  loadingModel: {
    vi: "Đang tải AI model lần đầu…",
    en: "Loading the AI model for the first time…",
  },
  loadingModelHint: {
    vi: "Chỉ cần tải một lần (~12 MB). Từ lần sau sẽ xử lý ngay lập tức nhờ cache.",
    en: "Only needs to load once (~12 MB). It'll be instant next time thanks to caching.",
  },
  processing: {
    vi: "Đang phân tích và xóa nền…",
    en: "Analyzing and removing the background…",
  },
  processingHint: {
    vi: "Thời gian tuỳ thuộc vào độ phức tạp của ảnh.",
    en: "Time depends on how complex the image is.",
  },
  failed: { vi: "Xóa nền thất bại", en: "Background removal failed" },
  unknownError: { vi: "Lỗi không xác định.", en: "Unknown error." },
  retry: { vi: "Thử lại", en: "Retry" },
  chooseAnother: { vi: "Chọn ảnh khác", en: "Choose another image" },
  losslessNote: {
    vi: "(PNG lossless + alpha channel)",
    en: "(PNG lossless + alpha channel)",
  },
  downloadPng: { vi: "Tải về PNG", en: "Download PNG" },
  downloadJpg: { vi: "Tải về JPG", en: "Download JPG" },
  backgroundFailed: {
    vi: "Không ghép được nền này, vui lòng thử nền khác.",
    en: "Couldn't apply this background, please try another one.",
  },
  tryAnother: { vi: "Thử ảnh khác", en: "Try another image" },
  processingLabel: { vi: "Ảnh đang xử lý:", en: "Processing image:" },
  originalAlt: { vi: "Preview ảnh gốc", en: "Original image preview" },
} as const;

export default function BgRemoveTool() {
  const locale = useLocale();
  const { item, processFile, reset } = useBackgroundRemover();
  const [background, setBackground] = useState<Background>(null);
  const [filled, setFilled] = useState<{
    cutout: Blob;
    background: Background;
    blob: Blob;
    url: string;
  } | null>(null);
  const [failedBackground, setFailedBackground] = useState<Background>(null);
  const cutout = item?.resultBlob;

  useEffect(() => {
    if (!cutout || background === null) return;
    let cancelled = false;
    replaceBackground(cutout, background).then(
      (blob) => {
        if (cancelled) return;
        setFilled({ cutout, background, blob, url: URL.createObjectURL(blob) });
      },
      () => {
        if (!cancelled) setFailedBackground(background);
      }
    );
    return () => {
      cancelled = true;
    };
  }, [cutout, background]);

  useEffect(() => {
    return () => {
      if (filled) URL.revokeObjectURL(filled.url);
    };
  }, [filled]);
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

  useEffect(() => {
    return () => {
      reset();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRawFilesSelected = useCallback(
    (files: File[]) => {
      if (files.length > 0) processFile(files[0]);
    },
    [processFile]
  );

  const { suggestion, handleFilesSelected, accept, dismiss } =
    useSmartSuggestion(handleRawFilesSelected);

  const handoffFileRef = useRef<File | null>(null);
  useEffect(() => {
    if (!handoffFileRef.current) {
      const handoff = consumePendingHandoff("remove-background");
      if (handoff && handoff.files.length > 0) handoffFileRef.current = handoff.files[0];
    }
    if (handoffFileRef.current) processFile(handoffFileRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-5">
      {!item && (
        <UploadZone
          onFilesSelected={handleFilesSelected}
          acceptedTypes={ACCEPTED_TYPES}
          acceptedLabel={ACCEPTED_LABEL}
        />
      )}

      {suggestion && (
        <SmartSuggestBanner
          suggestion={suggestion}
          onAccept={accept}
          onDismiss={dismiss}
        />
      )}

      {item && (
        <>
          {/* Trạng thái: đang tải model */}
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

          {/* Trạng thái: đang xử lý */}
          {item.status === "processing" && (
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-light">
                <Loader2 size={20} className="animate-spin text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-700">
                  {T.processing[locale]}
                </p>
                <p className="text-xs text-slate-400">{T.processingHint[locale]}</p>
              </div>
            </div>
          )}

          {/* Trạng thái: lỗi */}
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

          {/* Trạng thái: hoàn thành */}
          {item.status === "done" &&
            item.resultUrl &&
            item.resultBlob &&
            item.resultSize !== undefined &&
            (() => {
              const failed = background !== null && failedBackground === background;
              const ready =
                background !== null &&
                filled?.cutout === cutout &&
                filled?.background === background
                  ? filled
                  : null;
              // Chỉ khoá nút tải khi nền mới đang ghép, tránh tải nhầm bản nền cũ.
              const applying = background !== null && !ready && !failed;
              const resultUrl = ready?.url ?? item.resultUrl;
              const resultBlob = ready?.blob ?? item.resultBlob;
              const resultSize = resultBlob.size;
              const outputFileName =
                item.file.name.replace(/\.[^/.]+$/, "") +
                (ready ? "_new-bg.jpg" : "_no-bg.png");
              const isPNGBigger = resultSize > item.originalSize;
              const sizeDiff = Math.abs(
                Math.round(((resultSize - item.originalSize) / item.originalSize) * 100)
              );

              return (
                <SplitPane
                  sidebar={
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                        <span>{formatBytes(item.originalSize)}</span>
                        <span className="text-slate-300">→</span>
                        <span className="font-medium text-slate-700">
                          {formatBytes(resultSize)}
                        </span>
                        <Badge variant={isPNGBigger ? "default" : "success"}>
                          {isPNGBigger ? `+${sizeDiff}%` : `-${sizeDiff}%`}
                        </Badge>
                      </div>
                      <BackgroundPicker value={background} onChange={setBackground} />
                      {failed && (
                        <p role="alert" className="text-xs text-red-600">
                          {T.backgroundFailed[locale]}
                        </p>
                      )}
                      {isPNGBigger && !ready && (
                        <p className="text-xs italic text-slate-400">
                          {T.losslessNote[locale]}
                        </p>
                      )}
                      <div className="flex flex-col gap-2">
                        <button
                          type="button"
                          disabled={applying}
                          onClick={() => saveBlob(resultBlob, outputFileName)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-linear-to-r from-primary to-primary-dark px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:shadow-md hover:shadow-primary/20 active:scale-95 disabled:opacity-50"
                        >
                          <Download size={14} />
                          {ready ? T.downloadJpg[locale] : T.downloadPng[locale]}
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
                      <BgRemoveResultCard
                        item={{ ...item, resultUrl, resultBlob, resultSize }}
                        interactive={!panMode}
                      />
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
              );
            })()}

          {/* Preview ảnh gốc khi đang loading (idle/loading-model/processing) */}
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
