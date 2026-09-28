"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Download, Loader2, RefreshCw, TriangleAlert } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import SmartSuggestBanner from "@/components/upload/SmartSuggestBanner";
import { Button } from "@/components/ui/Button";
import { useSmartSuggestion } from "@/hooks/useSmartSuggestion";
import { formatBytes } from "@/lib/format";
import {
  compositeScreenshotFrameToBlob,
  computeAutoBackground,
  computeFrameCanvasSize,
  paintScreenshotFrame,
  type FrameBackground,
  type FrameOptions,
  type FrameStyle,
} from "@/lib/imageFrame";
import { saveBlob } from "@/lib/saveBlob";
import BackgroundPresetPicker, { AUTO_PRESET_ID, BG_PRESETS } from "./BackgroundPresetPicker";
import FrameStylePicker from "./FrameStylePicker";
import { useLocale } from "@/hooks/useLocale";

// Canvas hiển thị không cần khớp độ phân giải xuất file thật vì đây chỉ để
// xem trước — giới hạn cạnh dài để redraw luôn mượt khi đổi preset.
const PREVIEW_MAX_DIMENSION = 800;
const DEFAULT_PADDING_PERCENT = 8;
const DEFAULT_SHADOW_PERCENT = 100;

function withSuffix(name: string, suffix: string, ext: string) {
  const dotIndex = name.lastIndexOf(".");
  const base = dotIndex >= 0 ? name.slice(0, dotIndex) : name;
  return `${base}${suffix}.${ext}`;
}

// Track CSS của input[type="range"] đọc biến --range-progress để tô phần đã
// trượt qua — không truyền thì mặc định tô hết (xem globals.css), nên phải
// tự tính % theo min/max thực tế để track phản ánh đúng giá trị hiện tại.
function rangeProgressStyle(value: number, min: number, max: number): CSSProperties {
  const percent = ((value - min) / (max - min)) * 100;
  return { "--range-progress": `${percent}%` } as CSSProperties;
}

export default function ScreenshotFrameTool() {
  const locale = useLocale();
  const [file, setFile] = useState<File | null>(null);
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [baseImg, setBaseImg] = useState<HTMLImageElement | null>(null);
  const [autoBackground, setAutoBackground] = useState<FrameBackground | null>(null);
  const [presetId, setPresetId] = useState<string>(AUTO_PRESET_ID);
  const [frameStyle, setFrameStyle] = useState<FrameStyle>("macos");
  const [paddingPercent, setPaddingPercent] = useState(DEFAULT_PADDING_PERCENT);
  const [shadowPercent, setShadowPercent] = useState(DEFAULT_SHADOW_PERCENT);
  const [browserUrl, setBrowserUrl] = useState("");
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

  // Decode ảnh nền 1 lần mỗi khi file đổi, đồng thời trích luôn màu chủ đạo
  // của ảnh (colorthief) để dựng sẵn preset "Tự động".
  useEffect(() => {
    // reset() đã tự xóa baseImg khi người dùng chọn ảnh khác — effect này chỉ
    // cần decode khi có imgSrc mới, không cần setState ở nhánh rỗng (tránh
    // cascading render bên trong effect).
    if (!imgSrc) return;
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      setBaseImg(img);
      setAutoBackground(computeAutoBackground(img));
    };
    img.src = imgSrc;
    return () => {
      cancelled = true;
    };
  }, [imgSrc]);

  const background: FrameBackground =
    presetId === AUTO_PRESET_ID
      ? autoBackground ?? BG_PRESETS[0]
      : BG_PRESETS.find((p) => p.id === presetId) ?? BG_PRESETS[0];

  const frameOptions: FrameOptions = {
    paddingRatio: paddingPercent / 100,
    shadowIntensity: shadowPercent / 100,
    frameStyle,
    addressBarText: frameStyle === "browser" ? browserUrl : undefined,
  };

  // Vẽ lại preview mỗi khi ảnh nền/preset/kiểu khung/slider đổi — canvas
  // preview luôn dựng mới ở độ phân giải giới hạn (PREVIEW_MAX_DIMENSION);
  // export thật dựng canvas riêng ở độ phân giải gốc, không bao giờ export
  // từ canvas preview này.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !baseImg) return;
    const scale = Math.min(
      1,
      PREVIEW_MAX_DIMENSION / Math.max(baseImg.naturalWidth, baseImg.naturalHeight)
    );
    const destWidth = Math.round(baseImg.naturalWidth * scale);
    const destHeight = Math.round(baseImg.naturalHeight * scale);
    const { width: canvasWidth, height: canvasHeight } = computeFrameCanvasSize(
      destWidth,
      destHeight,
      frameOptions
    );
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
      background,
      frameOptions
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps -- frameOptions/background là object mới mỗi render, đã liệt kê đủ giá trị nguyên thủy tạo ra chúng
  }, [baseImg, presetId, autoBackground, frameStyle, paddingPercent, shadowPercent, browserUrl]);

  const reset = useCallback(() => {
    setFile(null);
    setImgSrc((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setBaseImg(null);
    setAutoBackground(null);
    setPresetId(AUTO_PRESET_ID);
    setFrameStyle("macos");
    setPaddingPercent(DEFAULT_PADDING_PERCENT);
    setShadowPercent(DEFAULT_SHADOW_PERCENT);
    setBrowserUrl("");
    setStatus("idle");
    setErrorMessage(null);
    setResultBlob(null);
    setResultUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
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

  const handleExport = useCallback(async () => {
    if (!file) return;
    const token = ++exportTokenRef.current;
    setStatus("exporting");
    setErrorMessage(null);
    try {
      const blob = await compositeScreenshotFrameToBlob(file, background, frameOptions, undefined, locale);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps -- frameOptions là object mới mỗi render, các giá trị nguyên thủy tạo ra nó đã có trong deps qua background
  }, [file, background, paddingPercent, shadowPercent, frameStyle, browserUrl, locale]);

  if (!file || !imgSrc) {
    return <UploadZone onFilesSelected={handleFilesSelected} />;
  }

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

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-checkerboard">
        <canvas ref={canvasRef} className="h-auto w-full" />
      </div>

      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="space-y-2">
          <p className="text-sm font-semibold text-slate-700">
            {locale === "en" ? "Background color" : "Màu nền"}{" "}
            {presetId === AUTO_PRESET_ID && (
              <span className="font-normal text-slate-400">
                {locale === "en" ? "(auto-matched to the image)" : "(tự động theo màu ảnh)"}
              </span>
            )}
          </p>
          <BackgroundPresetPicker
            value={presetId}
            onChange={setPresetId}
            autoBackground={autoBackground}
            disabled={status === "exporting"}
          />
        </div>

        <div className="space-y-2">
          <p className="text-sm font-semibold text-slate-700">
            {locale === "en" ? "Frame style" : "Kiểu khung"}
          </p>
          <FrameStylePicker value={frameStyle} onChange={setFrameStyle} disabled={status === "exporting"} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="padding-slider" className="flex justify-between text-sm font-medium text-slate-700">
              <span>{locale === "en" ? "Padding" : "Khoảng đệm"}</span>
              <span className="text-slate-400">{paddingPercent}%</span>
            </label>
            <input
              id="padding-slider"
              type="range"
              min={4}
              max={16}
              step={1}
              value={paddingPercent}
              onChange={(e) => setPaddingPercent(Number(e.target.value))}
              disabled={status === "exporting"}
              style={rangeProgressStyle(paddingPercent, 4, 16)}
              className="w-full disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="shadow-slider" className="flex justify-between text-sm font-medium text-slate-700">
              <span>{locale === "en" ? "Shadow intensity" : "Độ đổ bóng"}</span>
              <span className="text-slate-400">{shadowPercent}%</span>
            </label>
            <input
              id="shadow-slider"
              type="range"
              min={0}
              max={100}
              step={5}
              value={shadowPercent}
              onChange={(e) => setShadowPercent(Number(e.target.value))}
              disabled={status === "exporting"}
              style={rangeProgressStyle(shadowPercent, 0, 100)}
              className="w-full disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
        </div>

        {frameStyle === "browser" && (
          <div className="space-y-1.5">
            <label htmlFor="browser-url" className="text-sm font-medium text-slate-700">
              {locale === "en"
                ? "Address shown in the URL bar (optional)"
                : "Địa chỉ hiển thị trên thanh URL (tùy chọn)"}
            </label>
            <input
              id="browser-url"
              type="text"
              value={browserUrl}
              onChange={(e) => setBrowserUrl(e.target.value)}
              disabled={status === "exporting"}
              placeholder={locale === "en" ? "e.g. example.com" : "vd: example.com"}
              className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
        )}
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
            {locale === "en" ? "Processing..." : "Đang xử lý..."}
          </>
        ) : locale === "en" ? (
          "Download framed image"
        ) : (
          "Tải ảnh đã đóng khung"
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
              onClick={() => saveBlob(resultBlob, withSuffix(file.name, "-frame", "png"))}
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
