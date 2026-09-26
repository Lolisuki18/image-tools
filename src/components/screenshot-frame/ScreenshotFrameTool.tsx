"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Loader2, RefreshCw, TriangleAlert } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import { Button } from "@/components/ui/Button";
import { formatBytes } from "@/lib/format";
import {
  compositeScreenshotFrameToBlob,
  computeFrameCanvasSize,
  paintScreenshotFrame,
} from "@/lib/imageFrame";
import BackgroundPresetPicker, { BG_PRESETS } from "./BackgroundPresetPicker";

// Canvas hiển thị không cần khớp độ phân giải xuất file thật vì đây chỉ để
// xem trước — giới hạn cạnh dài để redraw luôn mượt khi đổi preset.
const PREVIEW_MAX_DIMENSION = 800;

function withSuffix(name: string, suffix: string, ext: string) {
  const dotIndex = name.lastIndexOf(".");
  const base = dotIndex >= 0 ? name.slice(0, dotIndex) : name;
  return `${base}${suffix}.${ext}`;
}

export default function ScreenshotFrameTool() {
  const [file, setFile] = useState<File | null>(null);
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [baseImg, setBaseImg] = useState<HTMLImageElement | null>(null);
  const [presetId, setPresetId] = useState(BG_PRESETS[0].id);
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

  // Decode ảnh nền 1 lần mỗi khi file đổi.
  useEffect(() => {
    // reset() đã tự xóa baseImg khi người dùng chọn ảnh khác — effect này chỉ
    // cần decode khi có imgSrc mới, không cần setState ở nhánh rỗng (tránh
    // cascading render bên trong effect).
    if (!imgSrc) return;
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) setBaseImg(img);
    };
    img.src = imgSrc;
    return () => {
      cancelled = true;
    };
  }, [imgSrc]);

  const background = BG_PRESETS.find((p) => p.id === presetId) ?? BG_PRESETS[0];

  // Vẽ lại preview mỗi khi ảnh nền/preset đổi — canvas preview luôn dựng mới
  // ở độ phân giải giới hạn (PREVIEW_MAX_DIMENSION); export thật dựng canvas
  // riêng ở độ phân giải gốc, không bao giờ export từ canvas preview này.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !baseImg) return;
    const scale = Math.min(
      1,
      PREVIEW_MAX_DIMENSION / Math.max(baseImg.naturalWidth, baseImg.naturalHeight)
    );
    const destWidth = Math.round(baseImg.naturalWidth * scale);
    const destHeight = Math.round(baseImg.naturalHeight * scale);
    const { width: canvasWidth, height: canvasHeight } = computeFrameCanvasSize(destWidth, destHeight);
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    paintScreenshotFrame(
      ctx,
      canvasWidth,
      canvasHeight,
      baseImg,
      baseImg.naturalWidth,
      baseImg.naturalHeight,
      destWidth,
      destHeight,
      background
    );
  }, [baseImg, background]);

  const reset = useCallback(() => {
    setFile(null);
    setImgSrc((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setBaseImg(null);
    setPresetId(BG_PRESETS[0].id);
    setStatus("idle");
    setErrorMessage(null);
    setResultBlob(null);
    setResultUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, []);

  const handleFilesSelected = useCallback(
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

  const handleExport = useCallback(async () => {
    if (!file) return;
    const token = ++exportTokenRef.current;
    setStatus("exporting");
    setErrorMessage(null);
    try {
      const blob = await compositeScreenshotFrameToBlob(file, background);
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
      setErrorMessage(error instanceof Error ? error.message : "Không thể xử lý ảnh này");
    }
  }, [file, background]);

  if (!file || !imgSrc) {
    return <UploadZone onFilesSelected={handleFilesSelected} />;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="truncate text-sm font-medium text-slate-600">{file.name}</p>
        <Button variant="ghost" size="sm" onClick={reset}>
          <RefreshCw size={14} />
          Chọn ảnh khác
        </Button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-checkerboard">
        <canvas ref={canvasRef} className="h-auto w-full" />
      </div>

      <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-sm font-semibold text-slate-700">Màu nền</p>
        <BackgroundPresetPicker value={presetId} onChange={setPresetId} disabled={status === "exporting"} />
      </div>

      {errorMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-600">
          <TriangleAlert size={15} className="shrink-0" />
          {errorMessage}
        </div>
      )}

      <Button variant="primary" size="lg" onClick={handleExport} disabled={status === "exporting"}>
        {status === "exporting" ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Đang xử lý...
          </>
        ) : (
          "Tải ảnh đã đóng khung"
        )}
      </Button>

      {resultUrl && resultBlob && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="h-32 w-32 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-checkerboard">
              {/* eslint-disable-next-line @next/next/no-img-element -- blob URL result preview */}
              <img src={resultUrl} alt="Kết quả" className="h-full w-full object-contain" />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-sm text-slate-500">
                Dung lượng:{" "}
                <span className="font-medium text-slate-800">{formatBytes(resultBlob.size)}</span>
              </p>
            </div>
            <a
              href={resultUrl}
              download={withSuffix(file.name, "-frame", "png")}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-primary to-primary-dark px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:shadow-md hover:shadow-primary/20 active:scale-95"
            >
              <Download size={15} />
              Tải về
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
