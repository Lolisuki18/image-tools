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
import { Download, Loader2, RefreshCw, TriangleAlert, Undo2, Redo2 } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import SmartSuggestBanner from "@/components/upload/SmartSuggestBanner";
import { Button } from "@/components/ui/Button";
import Tooltip from "@/components/ui/Tooltip";
import SplitPane from "@/components/ui/SplitPane";
import ZoomToolbar from "@/components/ui/ZoomToolbar";
import { useUndoableState } from "@/hooks/useUndoableState";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { useZoomPan } from "@/hooks/useZoomPan";
import { useSmartSuggestion } from "@/hooks/useSmartSuggestion";
import { formatBytes } from "@/lib/format";
import { FORMAT_EXTENSION } from "@/lib/imageConversion";
import {
  cropAndResizeImage,
  computeOutputDimensions,
  resolveImageFormat,
  type CropRectPx,
} from "@/lib/imageCanvas";
import { saveBlob } from "@/lib/saveBlob";
import AspectRatioPicker from "./AspectRatioPicker";
import ResizePresetPicker from "./ResizePresetPicker";
import { useLocale } from "@/hooks/useLocale";

const OUTPUT_QUALITY = 92;

const T = {
  cannotProcess: { vi: "Không thể xử lý ảnh này", en: "Couldn't process this image" },
  undoTooltip: { vi: "Hoàn tác (Ctrl+Z)", en: "Undo (Ctrl+Z)" },
  undoAria: { vi: "Hoàn tác", en: "Undo" },
  redoTooltip: { vi: "Làm lại (Ctrl+Y)", en: "Redo (Ctrl+Y)" },
  redoAria: { vi: "Làm lại", en: "Redo" },
  chooseAnother: { vi: "Chọn ảnh khác", en: "Choose another image" },
  cropRatio: { vi: "Tỷ lệ cắt", en: "Crop ratio" },
  resizeOptional: { vi: "Thu nhỏ (tùy chọn)", en: "Resize (optional)" },
  processing: { vi: "Đang xử lý...", en: "Processing..." },
  cropAndProcess: { vi: "Cắt & Xử lý ảnh", en: "Crop & process image" },
  result: { vi: "Kết quả", en: "Result" },
  size: { vi: "Kích thước:", en: "Size:" },
  fileSize: { vi: "Dung lượng:", en: "File size:" },
  download: { vi: "Tải về", en: "Download" },
} as const;

function withSuffix(name: string, suffix: string, ext: string) {
  const dotIndex = name.lastIndexOf(".");
  const base = dotIndex >= 0 ? name.slice(0, dotIndex) : name;
  return `${base}${suffix}.${ext}`;
}

export default function CropResizeTool() {
  const locale = useLocale();
  const [file, setFile] = useState<File | null>(null);
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number } | null>(null);
  // Kích thước HIỂN THỊ của <img> lúc load — chỉ dùng để hiện chữ "kích thước
  // xuất ra" trong UI, không dùng cho phép tính export thật (export luôn đọc
  // trực tiếp imgRef.current trong event handler để có giá trị mới nhất).
  const [displaySize, setDisplaySize] = useState<{ width: number; height: number } | null>(null);
  // Chỉ {aspect, completedCrop} đi vào lịch sử Undo/Redo — mỗi lần commit là 1
  // bước hoàn chỉnh (đổi tỷ lệ, hoặc kéo xong 1 vùng chọn). `crop` (vị trí %
  // của khung ReactCrop khi đang kéo) CỐ TÌNH nằm ngoài lịch sử: nếu ghi mọi
  // khung hình trong lúc kéo, Undo sẽ phải bấm hàng chục lần mới lùi được 1
  // thao tác — chỉ ghi nhận lúc kéo XONG (onComplete).
  const cropStepHistory = useUndoableState<{
    aspect: number | undefined;
    completedCrop: PixelCrop | undefined;
  }>({ aspect: undefined, completedCrop: undefined });
  const { aspect, completedCrop } = cropStepHistory.state;
  // Vị trí khung TẠM THỜI trong lúc đang kéo (percent) — null nghĩa là "không
  // kéo dở", khi đó khung hiển thị suy thẳng từ completedCrop (xem
  // `displayCrop` bên dưới). Nhờ vậy Undo/Redo chỉ cần đổi completedCrop là
  // khung tự động di chuyển theo, KHÔNG cần 1 useEffect đồng bộ 2 state với
  // nhau (react-hooks/set-state-in-effect cấm setState đồng bộ trong effect).
  const [liveCrop, setLiveCrop] = useState<Crop | null>(null);
  const displayCrop: Crop | undefined = liveCrop ?? completedCrop;
  const [maxDimension, setMaxDimension] = useState<number | null>(null);
  const [status, setStatus] = useState<"idle" | "exporting" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  // Chặn kết quả cũ ghi đè khi bấm "Cắt & Xử lý" nhiều lần liên tiếp.
  const exportTokenRef = useRef(0);
  const {
    containerRef: zoomContainerRef,
    contentRef: zoomContentRef,
    zoom,
    reset: resetZoom,
    zoomIn,
    zoomOut,
    setLockZoom,
    panMode,
    togglePanMode,
  } = useZoomPan();

  // Revoke các object URL khi thay ảnh/kết quả mới hoặc khi unmount.
  useEffect(() => {
    return () => {
      if (imgSrc) URL.revokeObjectURL(imgSrc);
    };
  }, [imgSrc]);
  useEffect(() => {
    return () => {
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [resultUrl]);

  const reset = useCallback(() => {
    setFile(null);
    setImgSrc((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setNaturalSize(null);
    setDisplaySize(null);
    cropStepHistory.reset({ aspect: undefined, completedCrop: undefined });
    setLiveCrop(null);
    setMaxDimension(null);
    setStatus("idle");
    setErrorMessage(null);
    setResultBlob(null);
    setResultUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, [cropStepHistory]);

  const handleRawFilesSelected = useCallback(
    (files: File[]) => {
      // Tool này chỉ xử lý 1 ảnh/lần — nếu người dùng chọn/kéo nhiều ảnh, chỉ
      // lấy ảnh đầu tiên.
      const [selected] = files;
      if (!selected) return;
      reset();
      setFile(selected);
      setImgSrc(URL.createObjectURL(selected));
    },
    [reset]
  );

  const { suggestion, handleFilesSelected, accept, dismiss } = useSmartSuggestion(handleRawFilesSelected);

  // Trả về PixelCrop đã seed thay vì tự setState — để lời gọi quyết định ghi
  // vào lịch sử Undo bằng reset() (khởi tạo) hay setState() (1 bước có thể lùi).
  const seedCrop = useCallback((displayWidth: number, displayHeight: number, nextAspect: number | undefined) => {
    const next = centerCrop(
      makeAspectCrop(
        { unit: "%", width: 90 },
        nextAspect ?? displayWidth / displayHeight,
        displayWidth,
        displayHeight
      ),
      displayWidth,
      displayHeight
    );
    // Xóa mọi vị trí kéo dở còn sót — khung hiển thị sẽ suy thẳng từ
    // completedCrop mới seed (xem displayCrop).
    setLiveCrop(null);
    // ReactCrop chỉ gọi onComplete sau khi người dùng thực sự kéo/nudge —
    // vùng cắt mặc định vừa seed sẽ không có completedCrop nếu không tự
    // quy đổi ngay ở đây, khiến nút xuất bị disable dù đã có vùng chọn
    // hiển thị sẵn trên UI.
    return convertToPixelCrop(next, displayWidth, displayHeight);
  }, []);

  const onImageLoad = useCallback(
    (e: React.SyntheticEvent<HTMLImageElement>) => {
      const img = e.currentTarget;
      setNaturalSize({ width: img.naturalWidth, height: img.naturalHeight });
      setDisplaySize({ width: img.width, height: img.height });
      const seeded = seedCrop(img.width, img.height, aspect);
      // reset() (không phải setState()) — đây là điểm khởi tạo lịch sử cho
      // ảnh MỚI, không phải 1 bước có thể Undo về ảnh cũ.
      cropStepHistory.reset({ aspect, completedCrop: seeded });
    },
    [aspect, seedCrop, cropStepHistory]
  );

  // react-image-crop không tự reflow crop cũ sang tỷ lệ mới — phải tự tính lại.
  const handleAspectChange = useCallback(
    (nextAspect: number | undefined) => {
      if (imgRef.current?.width && imgRef.current?.height) {
        const seeded = seedCrop(imgRef.current.width, imgRef.current.height, nextAspect);
        cropStepHistory.setState({ aspect: nextAspect, completedCrop: seeded });
      } else {
        cropStepHistory.setState({ aspect: nextAspect, completedCrop });
      }
    },
    [seedCrop, cropStepHistory, completedCrop]
  );

  useKeyboardShortcut(
    "z",
    () => {
      if (cropStepHistory.canUndo) cropStepHistory.undo();
    },
    { ctrlOrCmd: true }
  );
  useKeyboardShortcut(
    "y",
    () => {
      if (cropStepHistory.canRedo) cropStepHistory.redo();
    },
    { ctrlOrCmd: true }
  );

  const handleExport = useCallback(async () => {
    // Guard chia-cho-0: ở nhịp render đầu, layout có thể chưa xong nên
    // width/height của <img> có thể = 0 — tránh tạo Infinity/NaN truyền vào Canvas.
    if (
      !file ||
      !completedCrop ||
      !naturalSize ||
      !imgRef.current?.width ||
      !imgRef.current?.height
    ) {
      return;
    }

    const token = ++exportTokenRef.current;
    setStatus("exporting");
    setErrorMessage(null);

    try {
      const scaleX = naturalSize.width / imgRef.current.width;
      const scaleY = naturalSize.height / imgRef.current.height;
      const cropRectPx: CropRectPx = {
        x: Math.round(completedCrop.x * scaleX),
        y: Math.round(completedCrop.y * scaleY),
        width: Math.round(completedCrop.width * scaleX),
        height: Math.round(completedCrop.height * scaleY),
      };

      const outputFormat = resolveImageFormat(file.type);
      const blob = await cropAndResizeImage(
        file,
        cropRectPx,
        maxDimension,
        outputFormat,
        OUTPUT_QUALITY,
        undefined,
        locale
      );

      if (token !== exportTokenRef.current) return; // kết quả cũ từ lần bấm trước, bỏ qua

      setResultUrl((prevUrl) => {
        if (prevUrl) URL.revokeObjectURL(prevUrl);
        return URL.createObjectURL(blob);
      });
      setResultBlob(blob);
      setStatus("idle");
    } catch (error) {
      if (token !== exportTokenRef.current) return;
      setStatus("error");
      setErrorMessage(error instanceof Error ? error.message : T.cannotProcess[locale]);
    }
  }, [file, completedCrop, naturalSize, maxDimension, locale]);

  if (!file || !imgSrc) {
    return <UploadZone onFilesSelected={handleFilesSelected} />;
  }

  const canExport =
    Boolean(completedCrop) &&
    (completedCrop?.width ?? 0) > 0 &&
    (completedCrop?.height ?? 0) > 0 &&
    status !== "exporting";

  const outputFormat = resolveImageFormat(file.type);
  const outputExt = FORMAT_EXTENSION[outputFormat];
  const outputDimensions =
    completedCrop && displaySize?.width && displaySize?.height && naturalSize
      ? computeOutputDimensions(
          Math.round(completedCrop.width * (naturalSize.width / displaySize.width)),
          Math.round(completedCrop.height * (naturalSize.height / displaySize.height)),
          maxDimension
        )
      : null;

  return (
    <div className="space-y-5">
      {suggestion && <SmartSuggestBanner suggestion={suggestion} onAccept={accept} onDismiss={dismiss} />}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="truncate text-sm font-medium text-slate-600">{file.name}</p>
        <div className="flex items-center gap-1.5">
          <Tooltip label={T.undoTooltip[locale]}>
            <Button
              variant="ghost"
              size="sm"
              className="!px-1.5"
              onClick={cropStepHistory.undo}
              disabled={!cropStepHistory.canUndo}
              aria-label={T.undoAria[locale]}
            >
              <Undo2 size={14} />
            </Button>
          </Tooltip>
          <Tooltip label={T.redoTooltip[locale]}>
            <Button
              variant="ghost"
              size="sm"
              className="!px-1.5"
              onClick={cropStepHistory.redo}
              disabled={!cropStepHistory.canRedo}
              aria-label={T.redoAria[locale]}
            >
              <Redo2 size={14} />
            </Button>
          </Tooltip>
          <Button variant="ghost" size="sm" onClick={reset}>
            <RefreshCw size={14} />
            {T.chooseAnother[locale]}
          </Button>
        </div>
      </div>

      <SplitPane
        sidebar={
          <div className="space-y-5">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-700">{T.cropRatio[locale]}</p>
              <AspectRatioPicker
                value={aspect}
                onChange={handleAspectChange}
                disabled={status === "exporting"}
              />
            </div>

            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-700">{T.resizeOptional[locale]}</p>
              <ResizePresetPicker
                value={maxDimension}
                onChange={setMaxDimension}
                disabled={status === "exporting"}
              />
            </div>

            {errorMessage && (
              <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-600">
                <TriangleAlert size={15} className="shrink-0" />
                {errorMessage}
              </div>
            )}

            <Button variant="primary" size="lg" onClick={handleExport} disabled={!canExport} className="w-full">
              {status === "exporting" ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  {T.processing[locale]}
                </>
              ) : (
                T.cropAndProcess[locale]
              )}
            </Button>

            {resultUrl && resultBlob && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex flex-col gap-4">
                  <div className="h-32 w-32 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-checkerboard">
                    {/* eslint-disable-next-line @next/next/no-img-element -- blob URL result preview */}
                    <img src={resultUrl} alt={T.result[locale]} className="h-full w-full object-contain" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-sm text-slate-500">
                      {T.size[locale]}{" "}
                      <span className="font-medium text-slate-800">
                        {outputDimensions?.width}×{outputDimensions?.height}px
                      </span>
                    </p>
                    <p className="text-sm text-slate-500">
                      {T.fileSize[locale]}{" "}
                      <span className="font-medium text-slate-800">
                        {formatBytes(resultBlob.size)}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => saveBlob(resultBlob, withSuffix(file.name, "-cropped", outputExt))}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-primary to-primary-dark px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:shadow-md hover:shadow-primary/20 active:scale-95"
                  >
                    <Download size={15} />
                    {T.download[locale]}
                  </button>
                </div>
              </div>
            )}
          </div>
        }
      >
        <div
          ref={zoomContainerRef}
          className="relative h-[70vh] w-full touch-none overflow-hidden rounded-2xl border border-slate-200 bg-checkerboard"
        >
          <div ref={zoomContentRef} className="flex h-full w-full origin-top-left items-center justify-center">
            <ReactCrop
              crop={displayCrop}
              aspect={aspect}
              disabled={panMode}
              onChange={(_, percentCrop) => {
                setLockZoom(true);
                setLiveCrop(percentCrop);
              }}
              onComplete={(c) => {
                setLockZoom(false);
                setLiveCrop(null);
                cropStepHistory.setState({ aspect, completedCrop: c });
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- blob URL preview; phải là <img> thường để react-image-crop và phép quy đổi natural-size hoạt động đúng */}
              <img
                ref={imgRef}
                src={imgSrc}
                alt={file.name}
                onLoad={onImageLoad}
                className="max-h-[70vh] w-auto"
              />
            </ReactCrop>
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
    </div>
  );
}
