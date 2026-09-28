"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ReactCrop, {
  centerCrop,
  convertToPixelCrop,
  makeAspectCrop,
  type Crop,
  type PixelCrop,
} from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { Loader2, PackageOpen, RefreshCw, TriangleAlert } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import SmartSuggestBanner from "@/components/upload/SmartSuggestBanner";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useSmartSuggestion } from "@/hooks/useSmartSuggestion";
import type { CropRectPx } from "@/lib/imageCanvas";
import GridPresetPicker from "./GridPresetPicker";
import { useGridSplitter } from "./useGridSplitter";
import { GRID_LAYOUTS, type GridPresetId } from "./types";
import { useLocale } from "@/hooks/useLocale";

const GRID_ASPECT = 1;

export default function GridSplitterTool() {
  const locale = useLocale();
  const [file, setFile] = useState<File | null>(null);
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number } | null>(null);
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [preset, setPreset] = useState<GridPresetId>("3x3");
  const imgRef = useRef<HTMLImageElement>(null);
  const { exportState, exportErrorMessage, exportProgress, exportAndDownload } = useGridSplitter();

  useEffect(() => {
    return () => {
      if (imgSrc) URL.revokeObjectURL(imgSrc);
    };
  }, [imgSrc]);

  const reset = useCallback(() => {
    setFile(null);
    setImgSrc((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setNaturalSize(null);
    setCrop(undefined);
    setCompletedCrop(undefined);
    setPreset("3x3");
  }, []);

  const handleRawFilesSelected = useCallback(
    (files: File[]) => {
      // Tool này chỉ xử lý 1 ảnh/lần.
      const [selected] = files;
      if (!selected) return;
      reset();
      setFile(selected);
      setImgSrc(URL.createObjectURL(selected));
    },
    [reset]
  );

  const { suggestion, handleFilesSelected, accept, dismiss } = useSmartSuggestion(handleRawFilesSelected);

  const seedCrop = useCallback((displayWidth: number, displayHeight: number) => {
    const next = centerCrop(
      makeAspectCrop({ unit: "%", width: 90 }, GRID_ASPECT, displayWidth, displayHeight),
      displayWidth,
      displayHeight
    );
    setCrop(next);
    // ReactCrop chỉ gọi onComplete sau khi người dùng thực sự kéo/nudge — quy
    // đổi ngay ở đây để có completedCrop mặc định, tránh nút chia ảnh bị disable.
    setCompletedCrop(convertToPixelCrop(next, displayWidth, displayHeight));
  }, []);

  const onImageLoad = useCallback(
    (e: React.SyntheticEvent<HTMLImageElement>) => {
      const img = e.currentTarget;
      setNaturalSize({ width: img.naturalWidth, height: img.naturalHeight });
      seedCrop(img.width, img.height);
    },
    [seedCrop]
  );

  const handleSplit = useCallback(() => {
    // Bước crop vuông không thể bị bỏ qua về mặt cấu trúc — hàm này chỉ được
    // gọi với cropRect lấy từ completedCrop, không bao giờ dùng kích thước
    // ảnh gốc trực tiếp.
    if (
      !file ||
      !completedCrop ||
      !naturalSize ||
      !imgRef.current?.width ||
      !imgRef.current?.height ||
      completedCrop.width <= 0 ||
      completedCrop.height <= 0
    ) {
      return;
    }
    const scaleX = naturalSize.width / imgRef.current.width;
    const scaleY = naturalSize.height / imgRef.current.height;
    const cropRect: CropRectPx = {
      x: Math.round(completedCrop.x * scaleX),
      y: Math.round(completedCrop.y * scaleY),
      width: Math.round(completedCrop.width * scaleX),
      height: Math.round(completedCrop.height * scaleY),
    };
    exportAndDownload(file, cropRect, preset);
  }, [file, completedCrop, naturalSize, preset, exportAndDownload]);

  if (!file || !imgSrc) {
    return <UploadZone onFilesSelected={handleFilesSelected} />;
  }

  const canSplit =
    Boolean(completedCrop) &&
    (completedCrop?.width ?? 0) > 0 &&
    (completedCrop?.height ?? 0) > 0 &&
    exportState !== "exporting";

  const { cols, rows } = GRID_LAYOUTS[preset];
  const showGridOverlay = completedCrop && completedCrop.width > 0 && completedCrop.height > 0;

  return (
    <div className="space-y-5">
      {suggestion && <SmartSuggestBanner suggestion={suggestion} onAccept={accept} onDismiss={dismiss} />}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="truncate text-sm font-medium text-slate-600">{file.name}</p>
        <Button variant="ghost" size="sm" onClick={reset}>
          <RefreshCw size={14} />
          {locale === "en" ? "Choose another image" : "Chọn ảnh khác"}
        </Button>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-slate-700">
          {locale === "en" ? "Step 1: Select a square area" : "Bước 1: Chọn vùng vuông"}
        </p>
        <div className="relative inline-block touch-none overflow-hidden rounded-2xl border border-slate-200 bg-checkerboard">
          <ReactCrop
            crop={crop}
            aspect={GRID_ASPECT}
            onChange={(_, percentCrop) => setCrop(percentCrop)}
            onComplete={(c) => setCompletedCrop(c)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- blob URL preview; phải là <img> thường để react-image-crop hoạt động đúng */}
            <img
              ref={imgRef}
              src={imgSrc}
              alt={file.name}
              onLoad={onImageLoad}
              className="max-h-[70vh] w-auto"
            />
          </ReactCrop>
          {/* Overlay đường kẻ lưới CSS thuần, vẽ đè đúng lên vùng đã chọn —
              chỉ để xem trước, không ảnh hưởng phép tính chia ảnh thật (luôn
              dựa trên completedCrop trong handleSplit). */}
          {showGridOverlay && completedCrop && (
            <div
              className="pointer-events-none absolute grid"
              style={{
                left: completedCrop.x,
                top: completedCrop.y,
                width: completedCrop.width,
                height: completedCrop.height,
                gridTemplateColumns: `repeat(${cols}, 1fr)`,
                gridTemplateRows: `repeat(${rows}, 1fr)`,
              }}
            >
              {Array.from({ length: cols * rows }).map((_, i) => (
                <div key={i} className="border border-dashed border-white/80" />
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-sm font-semibold text-slate-700">
          {locale === "en" ? "Step 2: Choose a grid pattern" : "Bước 2: Chọn mẫu lưới"}
        </p>
        <GridPresetPicker value={preset} onChange={setPreset} disabled={exportState === "exporting"} />
      </div>

      {exportState === "exporting" && exportProgress && (
        <div className="space-y-2">
          <ProgressBar value={(exportProgress.processed / exportProgress.total) * 100} />
          <p className="text-xs text-slate-500">
            {locale === "en" ? "Processing" : "Đang xử lý"} {exportProgress.processed}/{exportProgress.total}{" "}
            {locale === "en" ? "pieces..." : "mảnh..."}
          </p>
        </div>
      )}

      {exportState === "error" && exportErrorMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-600">
          <TriangleAlert size={15} className="shrink-0" />
          {exportErrorMessage}
        </div>
      )}

      <Button variant="primary" size="lg" onClick={handleSplit} disabled={!canSplit}>
        {exportState === "exporting" ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            {locale === "en" ? "Processing..." : "Đang xử lý..."}
          </>
        ) : (
          <>
            <PackageOpen size={16} />
            {locale === "en" ? "Split image & download .zip" : "Chia ảnh & Tải .zip"}
          </>
        )}
      </Button>
    </div>
  );
}
