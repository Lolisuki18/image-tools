"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Download,
  Eraser,
  Loader2,
  RefreshCw,
  TriangleAlert,
  Undo2,
  Redo2,
  Wand2,
} from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import { Button } from "@/components/ui/Button";
import Tooltip from "@/components/ui/Tooltip";
import { readCarried, useCarry } from "@/lib/carriedState";
import { useUndoableState } from "@/hooks/useUndoableState";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { formatBytes } from "@/lib/format";
import { FORMAT_EXTENSION } from "@/lib/imageConversion";
import { resolveImageFormat } from "@/lib/imageCanvas";
import { saveBlob } from "@/lib/saveBlob";
import { removeLogoFromImage, type InpaintRectPx } from "@/lib/imageInpaint";
import RectSelectOverlay from "@/components/censor-blur/RectSelectOverlay";
import { useLocale } from "@/hooks/useLocale";
import type { RectPx } from "./types";

const MAX_PREVIEW_WIDTH = 640;
const MAX_PREVIEW_HEIGHT = 640;

function withSuffix(name: string, suffix: string, ext: string) {
  const dotIndex = name.lastIndexOf(".");
  const base = dotIndex >= 0 ? name.slice(0, dotIndex) : name;
  return `${base}${suffix}.${ext}`;
}

export default function RemoveLogoTool() {
  const locale = useLocale();
  const [file, setFile] = useState<File | null>(null);
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [baseImg, setBaseImg] = useState<HTMLImageElement | null>(null);
  const [previewSize, setPreviewSize] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const rectsHistory = useUndoableState<RectPx[]>(readCarried("logo.rects", []));
  const rects = rectsHistory.state;
  useCarry("logo.rects", rects);
  const setRects = rectsHistory.setState;
  const [status, setStatus] = useState<"idle" | "exporting" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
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

  useEffect(() => {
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

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !baseImg || !previewSize) return;
    canvas.width = previewSize.width;
    canvas.height = previewSize.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, previewSize.width, previewSize.height);
    ctx.drawImage(baseImg, 0, 0, previewSize.width, previewSize.height);
  }, [baseImg, previewSize]);

  const reset = useCallback(() => {
    setFile(null);
    setImgSrc((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setBaseImg(null);
    setPreviewSize(null);
    rectsHistory.reset([]);
    setStatus("idle");
    setErrorMessage(null);
    setResultBlob(null);
    setResultUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, [rectsHistory]);

  const handleFilesSelected = useCallback((files: File[]) => {
    const [selected] = files;
    if (!selected) return;
    setFile(selected);
    setImgSrc(URL.createObjectURL(selected));
  }, []);

  const handleExport = useCallback(async () => {
    if (!file || !baseImg || !previewSize || rects.length === 0) return;

    const token = ++exportTokenRef.current;
    setStatus("exporting");
    setErrorMessage(null);

    try {
      const scaleX = baseImg.naturalWidth / previewSize.width;
      const scaleY = baseImg.naturalHeight / previewSize.height;
      const naturalRects: InpaintRectPx[] = rects.map((r) => ({
        x: Math.round(r.x * scaleX),
        y: Math.round(r.y * scaleY),
        width: Math.round(r.width * scaleX),
        height: Math.round(r.height * scaleY),
      }));

      const blob = await removeLogoFromImage(file, naturalRects, locale);

      if (token !== exportTokenRef.current) return;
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
  }, [file, baseImg, previewSize, rects, locale]);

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
          <Button
            variant="ghost"
            size="sm"
            onClick={reset}
            disabled={status === "exporting"}
          >
            <RefreshCw size={14} />
            {locale === "en" ? "Choose another image" : "Chọn ảnh khác"}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setRects([])}
            disabled={rects.length === 0 || status === "exporting"}
            className="text-slate-400 hover:text-red-500"
          >
            <Eraser size={14} />
            {locale === "en" ? "Clear all boxes" : "Xóa tất cả khung"}
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-semibold text-slate-700">
          {locale === "en"
            ? "Drag a rectangle over the logo/object to remove"
            : "Kéo khung chữ nhật lên logo/vật thể cần xóa"}
        </p>
        <p className="text-xs text-slate-500">
          {locale === "en"
            ? "Tip: draw the box tightly around the object — a large, loose box (mostly plain background) gives subtler results."
            : "Mẹo: kéo khung sát vào vật thể cần xóa — khung quá rộng (phần lớn là nền trống) sẽ cho kết quả thay đổi mờ nhạt hơn."}
        </p>
        <div className="relative inline-block overflow-hidden rounded-2xl border border-slate-200 bg-checkerboard">
          <canvas
            ref={canvasRef}
            className="block h-auto max-h-[70vh] w-auto max-w-full"
          />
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

      {errorMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-600">
          <TriangleAlert size={15} className="shrink-0" />
          {errorMessage}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <Button
          variant="primary"
          size="lg"
          onClick={handleExport}
          disabled={!canExport}
          className="w-full justify-center"
        >
          {status === "exporting" ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              {locale === "en" ? "Removing with AI..." : "Đang xóa bằng AI..."}
            </>
          ) : (
            <>
              <Wand2 size={16} />
              {locale === "en" ? "Remove with AI" : "Xóa bằng AI"}
            </>
          )}
        </Button>
        {status === "exporting" && (
          <p className="mt-2 text-center text-xs text-slate-500">
            {locale === "en"
              ? "This can take a few seconds — please don't close this tab."
              : "Quá trình này có thể mất vài giây — vui lòng không đóng tab trình duyệt."}
          </p>
        )}

        {resultUrl && resultBlob && (
          <div className="mt-4 flex flex-col gap-4 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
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
                <span className="font-medium text-slate-800">
                  {formatBytes(resultBlob.size)}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                saveBlob(resultBlob, withSuffix(file.name, "-removed", outputExt))
              }
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-primary to-primary-dark px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:shadow-md hover:shadow-primary/20 active:scale-95"
            >
              <Download size={15} />
              {locale === "en" ? "Download" : "Tải về"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
