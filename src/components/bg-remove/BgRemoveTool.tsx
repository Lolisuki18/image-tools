"use client";

import { useCallback, useEffect, useRef } from "react";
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
import BgRemoveResultCard from "./BgRemoveResultCard";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ACCEPTED_LABEL = "JPG, PNG, WebP";

export default function BgRemoveTool() {
  const { item, processFile, reset } = useBackgroundRemover();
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

  // Cleanup blob URLs khi component unmount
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
    [processFile],
  );

  const { suggestion, handleFilesSelected, accept, dismiss } = useSmartSuggestion(handleRawFilesSelected);

  // Bàn giao từ Smart Auto-Suggest (13.1) hoặc Command Palette (13.2). File
  // được cache vào ref (không chỉ đọc 1 lần từ consumePendingHandoff) vì
  // React Strict Mode (dev) double-invoke effect theo kiểu setup→cleanup→
  // setup — cleanup của effect "reset khi unmount" ở trên chạy XEN GIỮA 2
  // lần setup này và gọi reset() (đưa `item` về null), nên lần setup thứ 2
  // (lần "thật", còn tồn tại) sẽ không còn gì để consume nếu không cache lại
  // — ref sống sót qua toàn bộ chu trình double-invoke này nên dùng để
  // "phát lại" processFile ở lần setup cuối cùng.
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
      {/* Chưa có ảnh nào → hiển thị upload zone. Banner gợi ý được đặt NGOÀI
          nhánh `!item` vì handoff/analyze có thể set `suggestion` đúng lúc
          `item` cũng vừa được set (processFile chạy đồng bộ) — bọc trong 1
          wrapper chung để banner không bị unmount giữa chừng. */}
      {!item && (
        <UploadZone
          onFilesSelected={handleFilesSelected}
          acceptedTypes={ACCEPTED_TYPES}
          acceptedLabel={ACCEPTED_LABEL}
        />
      )}

      {suggestion && <SmartSuggestBanner suggestion={suggestion} onAccept={accept} onDismiss={dismiss} />}

      {item && (
        <>
      {/* Trạng thái: đang tải model */}
      {item.status === "loading-model" && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="h-0.5 -mx-6 -mt-6 mb-5 bg-gradient-to-r from-primary to-sky-400" />
          <p className="text-sm font-semibold text-slate-700">
            Đang tải AI model lần đầu…
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Chỉ cần tải một lần (~12 MB). Từ lần sau sẽ xử lý ngay lập tức nhờ cache.
          </p>
          <ProgressBar
            value={item.modelProgress ?? 0}
            className="mt-4"
          />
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
            <p className="text-sm font-semibold text-slate-700">Đang phân tích và xóa nền…</p>
            <p className="text-xs text-slate-400">Thời gian tuỳ thuộc vào độ phức tạp của ảnh.</p>
          </div>
        </div>
      )}

      {/* Trạng thái: lỗi */}
      {item.status === "error" && (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4">
            <TriangleAlert size={18} className="mt-0.5 shrink-0 text-red-500" />
            <div>
              <p className="text-sm font-semibold text-red-700">Xóa nền thất bại</p>
              <p className="mt-0.5 text-sm text-red-600">
                {item.errorMessage ?? "Lỗi không xác định."}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="primary" size="sm" onClick={() => processFile(item.file)}>
              Thử lại
            </Button>
            <Button variant="ghost" size="sm" onClick={reset}>
              Chọn ảnh khác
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
          const resultUrl = item.resultUrl;
          const resultBlob = item.resultBlob;
          const resultSize = item.resultSize;
          const outputFileName = item.file.name.replace(/\.[^/.]+$/, "") + "_no-bg.png";
          const isPNGBigger = resultSize > item.originalSize;
          const sizeDiff = Math.abs(Math.round(((resultSize - item.originalSize) / item.originalSize) * 100));

          return (
            <SplitPane
              sidebar={
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                    <span>{formatBytes(item.originalSize)}</span>
                    <span className="text-slate-300">→</span>
                    <span className="font-medium text-slate-700">{formatBytes(resultSize)}</span>
                    <Badge variant={isPNGBigger ? "default" : "success"}>
                      {isPNGBigger ? `+${sizeDiff}%` : `-${sizeDiff}%`}
                    </Badge>
                  </div>
                  {isPNGBigger && (
                    <p className="text-xs italic text-slate-400">(PNG lossless + alpha channel)</p>
                  )}
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => saveBlob(resultBlob, outputFileName)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-primary to-primary-dark px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:shadow-md hover:shadow-primary/20 active:scale-95"
                    >
                      <Download size={14} />
                      Tải về PNG
                    </button>
                    <Button variant="ghost" size="sm" onClick={reset}>
                      <RefreshCw size={14} />
                      Thử ảnh khác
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
              Ảnh đang xử lý: <span className="font-semibold text-slate-800">{item.file.name}</span>
            </p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- blob URL preview */}
          <img
            src={item.originalUrl}
            alt="Preview ảnh gốc"
            className="block max-h-64 w-full object-contain"
          />
        </div>
      )}
        </>
      )}
    </div>
  );
}
