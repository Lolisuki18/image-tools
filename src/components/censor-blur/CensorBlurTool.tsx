"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Eraser, Loader2, RefreshCw, TriangleAlert, Undo2, Redo2 } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import SmartSuggestBanner from "@/components/upload/SmartSuggestBanner";
import { Button } from "@/components/ui/Button";
import Tooltip from "@/components/ui/Tooltip";
import { useUndoableState } from "@/hooks/useUndoableState";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { useSmartSuggestion } from "@/hooks/useSmartSuggestion";
import { formatBytes } from "@/lib/format";
import { FORMAT_EXTENSION } from "@/lib/imageConversion";
import { resolveImageFormat } from "@/lib/imageCanvas";
import { saveBlob } from "@/lib/saveBlob";
import {
  compositeCensorToBlob,
  paintCensorRects,
  type CensorEffect,
  type CensorIntensity,
  type CensorRectPx,
} from "@/lib/imageEffects";
import RectSelectOverlay from "./RectSelectOverlay";
import { useLocale } from "@/hooks/useLocale";
import type { RectPx } from "./types";

const MAX_PREVIEW_WIDTH = 640;
const MAX_PREVIEW_HEIGHT = 640;
const OUTPUT_QUALITY = 92;

function withSuffix(name: string, suffix: string, ext: string) {
  const dotIndex = name.lastIndexOf(".");
  const base = dotIndex >= 0 ? name.slice(0, dotIndex) : name;
  return `${base}${suffix}.${ext}`;
}

const INTENSITY_OPTIONS: { value: CensorIntensity; labelVi: string; labelEn: string }[] = [
  { value: "light", labelVi: "Nhẹ", labelEn: "Light" },
  { value: "medium", labelVi: "Vừa", labelEn: "Medium" },
  { value: "strong", labelVi: "Mạnh", labelEn: "Strong" },
];

export default function CensorBlurTool() {
  const locale = useLocale();
  const [file, setFile] = useState<File | null>(null);
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [baseImg, setBaseImg] = useState<HTMLImageElement | null>(null);
  const [previewSize, setPreviewSize] = useState<{ width: number; height: number } | null>(null);
  // Mỗi khung vẽ/xóa là 1 bước Undo — RectSelectOverlay chỉ commit rects khi
  // kéo XONG (xem RectSelectOverlay.tsx: commitDraft), nên không có nguy cơ
  // spam lịch sử theo từng pixel như lúc đang kéo.
  const rectsHistory = useUndoableState<RectPx[]>([]);
  const rects = rectsHistory.state;
  const setRects = rectsHistory.setState;
  const [effect, setEffect] = useState<CensorEffect>({ kind: "blur", intensity: "medium" });
  const [status, setStatus] = useState<"idle" | "exporting" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Chặn kết quả cũ ghi đè khi bấm nút xử lý nhiều lần liên tiếp.
  const exportTokenRef = useRef(0);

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

  // Decode ảnh nền 1 lần mỗi khi file đổi, tính kích thước preview (giới hạn
  // cạnh dài để redraw luôn mượt, không cần bằng độ phân giải gốc — export
  // thật decode riêng qua compositeCensorToBlob ở độ phân giải đầy đủ).
  useEffect(() => {
    // reset() đã tự xóa baseImg/previewSize khi người dùng chọn ảnh khác —
    // effect này chỉ cần decode khi có imgSrc mới, không cần setState ở
    // nhánh rỗng (tránh cascading render bên trong effect).
    if (!imgSrc) return;
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      const scale = Math.min(
        1,
        MAX_PREVIEW_WIDTH / img.naturalWidth,
        MAX_PREVIEW_HEIGHT / img.naturalHeight
      );
      setBaseImg(img);
      setPreviewSize({
        width: Math.round(img.naturalWidth * scale),
        height: Math.round(img.naturalHeight * scale),
      });
    };
    img.src = imgSrc;
    return () => {
      cancelled = true;
    };
  }, [imgSrc]);

  // Vẽ lại canvas mỗi khi ảnh nền/khung chọn/hiệu ứng đổi — rects đã ở đúng hệ
  // tọa độ pixel nội bộ của canvas preview nên không cần quy đổi thêm ở đây.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !baseImg || !previewSize) return;
    canvas.width = previewSize.width;
    canvas.height = previewSize.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, previewSize.width, previewSize.height);
    ctx.drawImage(baseImg, 0, 0, previewSize.width, previewSize.height);
    paintCensorRects(ctx, previewSize.width, previewSize.height, baseImg, rects, effect);
  }, [baseImg, previewSize, rects, effect]);

  const reset = useCallback(() => {
    setFile(null);
    setImgSrc((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setBaseImg(null);
    setPreviewSize(null);
    rectsHistory.reset([]);
    setEffect({ kind: "blur", intensity: "medium" });
    setStatus("idle");
    setErrorMessage(null);
    setResultBlob(null);
    setResultUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, [rectsHistory]);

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

  const handleExport = useCallback(async () => {
    if (!file || !baseImg || !previewSize || rects.length === 0) return;

    const token = ++exportTokenRef.current;
    setStatus("exporting");
    setErrorMessage(null);

    try {
      const scaleX = baseImg.naturalWidth / previewSize.width;
      const scaleY = baseImg.naturalHeight / previewSize.height;
      const naturalRects: CensorRectPx[] = rects.map((r) => ({
        x: Math.round(r.x * scaleX),
        y: Math.round(r.y * scaleY),
        width: Math.round(r.width * scaleX),
        height: Math.round(r.height * scaleY),
      }));

      const outputFormat = resolveImageFormat(file.type);
      const blob = await compositeCensorToBlob(
        file,
        naturalRects,
        effect,
        outputFormat,
        OUTPUT_QUALITY,
        undefined,
        locale
      );

      if (token !== exportTokenRef.current) return; // kết quả cũ, bỏ qua
      setResultUrl((prevUrl) => {
        if (prevUrl) URL.revokeObjectURL(prevUrl);
        return URL.createObjectURL(blob);
      });
      setResultBlob(blob);
      setStatus("idle");
    } catch (error) {
      if (token !== exportTokenRef.current) return;
      setStatus("error");
      setErrorMessage(
        error instanceof Error
          ? error.message
          : locale === "en"
            ? "Couldn't process this image"
            : "Không thể xử lý ảnh này"
      );
    }
  }, [file, baseImg, previewSize, rects, effect, locale]);

  useKeyboardShortcut(
    "z",
    () => {
      if (rectsHistory.canUndo) rectsHistory.undo();
    },
    { ctrlOrCmd: true }
  );
  useKeyboardShortcut(
    "y",
    () => {
      if (rectsHistory.canRedo) rectsHistory.redo();
    },
    { ctrlOrCmd: true }
  );

  if (!file || !imgSrc) {
    return <UploadZone onFilesSelected={handleFilesSelected} />;
  }

  const outputFormat = resolveImageFormat(file.type);
  const outputExt = FORMAT_EXTENSION[outputFormat];
  const canExport = rects.length > 0 && status !== "exporting";

  return (
    <div className="space-y-5">
      {suggestion && <SmartSuggestBanner suggestion={suggestion} onAccept={accept} onDismiss={dismiss} />}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="truncate text-sm font-medium text-slate-600">{file.name}</p>
        <div className="flex items-center gap-1.5">
          <Tooltip label={locale === "en" ? "Undo (Ctrl+Z)" : "Hoàn tác (Ctrl+Z)"}>
            <Button
              variant="ghost"
              size="sm"
              className="!px-1.5"
              onClick={rectsHistory.undo}
              disabled={!rectsHistory.canUndo}
              aria-label={locale === "en" ? "Undo" : "Hoàn tác"}
            >
              <Undo2 size={14} />
            </Button>
          </Tooltip>
          <Tooltip label={locale === "en" ? "Redo (Ctrl+Y)" : "Làm lại (Ctrl+Y)"}>
            <Button
              variant="ghost"
              size="sm"
              className="!px-1.5"
              onClick={rectsHistory.redo}
              disabled={!rectsHistory.canRedo}
              aria-label={locale === "en" ? "Redo" : "Làm lại"}
            >
              <Redo2 size={14} />
            </Button>
          </Tooltip>
          <Button variant="ghost" size="sm" onClick={reset}>
            <RefreshCw size={14} />
            {locale === "en" ? "Choose another image" : "Chọn ảnh khác"}
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-semibold text-slate-700">
          {locale === "en" ? "Drag a rectangle over the area to censor" : "Kéo khung chữ nhật lên vùng cần che"}
        </p>
        <div className="relative inline-block overflow-hidden rounded-2xl border border-slate-200 bg-checkerboard">
          <canvas ref={canvasRef} className="block h-auto max-h-[70vh] w-auto max-w-full" />
          {previewSize && (
            <RectSelectOverlay
              rects={rects}
              onRectsChange={setRects}
              containerWidth={previewSize.width}
              containerHeight={previewSize.height}
              disabled={status === "exporting"}
            />
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-slate-700">{locale === "en" ? "Effect:" : "Hiệu ứng:"}</p>
          <div className="flex gap-1.5">
            {(["blur", "pixelate", "solid"] as const).map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => setEffect((prev) => ({ ...prev, kind }))}
                disabled={status === "exporting"}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                  effect.kind === kind
                    ? "bg-primary text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {kind === "blur"
                  ? locale === "en"
                    ? "Blur"
                    : "Làm mờ"
                  : kind === "pixelate"
                    ? "Pixelate"
                    : locale === "en"
                      ? "Solid fill"
                      : "Che đặc"}
              </button>
            ))}
          </div>
        </div>

        {effect.kind !== "solid" && (
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-slate-700">{locale === "en" ? "Intensity:" : "Mức độ:"}</p>
            <div className="flex gap-1.5">
              {INTENSITY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setEffect((prev) => ({ ...prev, intensity: opt.value }))}
                  disabled={status === "exporting"}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                    effect.intensity === opt.value
                      ? "bg-primary text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {locale === "en" ? opt.labelEn : opt.labelVi}
                </button>
              ))}
            </div>
          </div>
        )}

        <Button
          variant="ghost"
          size="sm"
          onClick={() => setRects([])}
          disabled={rects.length === 0 || status === "exporting"}
          className="ml-auto text-slate-400 hover:text-red-500"
        >
          <Eraser size={14} />
          {locale === "en" ? "Clear all boxes" : "Xóa tất cả khung"}
        </Button>
      </div>

      {errorMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-600">
          <TriangleAlert size={15} className="shrink-0" />
          {errorMessage}
        </div>
      )}

      <Button variant="primary" size="lg" onClick={handleExport} disabled={!canExport}>
        {status === "exporting" ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            {locale === "en" ? "Processing..." : "Đang xử lý..."}
          </>
        ) : locale === "en" ? (
          "Apply & export image"
        ) : (
          "Áp dụng & Xuất ảnh"
        )}
      </Button>

      {resultUrl && resultBlob && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="h-32 w-32 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-checkerboard">
              {/* eslint-disable-next-line @next/next/no-img-element -- blob URL result preview */}
              <img
                src={resultUrl}
                alt={locale === "en" ? "Result" : "Kết quả"}
                className="h-full w-full object-contain"
              />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-sm text-slate-500">
                {locale === "en" ? "File size:" : "Dung lượng:"}{" "}
                <span className="font-medium text-slate-800">{formatBytes(resultBlob.size)}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => saveBlob(resultBlob, withSuffix(file.name, "-censored", outputExt))}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-primary to-primary-dark px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:shadow-md hover:shadow-primary/20 active:scale-95"
            >
              <Download size={15} />
              {locale === "en" ? "Download" : "Tải về"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
