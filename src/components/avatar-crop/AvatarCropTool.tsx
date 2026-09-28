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
import { Download, Loader2, RefreshCw, TriangleAlert } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import SmartSuggestBanner from "@/components/upload/SmartSuggestBanner";
import { Button } from "@/components/ui/Button";
import { useSmartSuggestion } from "@/hooks/useSmartSuggestion";
import { formatBytes } from "@/lib/format";
import { computeOutputDimensions, encodeCanvas, type CropRectPx } from "@/lib/imageCanvas";
import { saveBlob } from "@/lib/saveBlob";
import { loadDrawable, closeDrawable, type Drawable } from "@/lib/imageLoader";
import AvatarBackgroundPicker from "./AvatarBackgroundPicker";
import { useLocale } from "@/hooks/useLocale";
import type { AvatarConfig, AvatarOutputSize } from "./types";

const AVATAR_ASPECT = 1;
const BORDER_WIDTH_RATIO = 0.03; // theo đường kính output D
const BG_PADDING_RATIO = 0.06; // chỉ áp khi có bgColor
const DEFAULT_BORDER_COLOR = "#ffffff";
const SIZE_OPTIONS: AvatarOutputSize[] = [256, 512, 1024];
const PREVIEW_SIZE = 280;

function withSuffix(name: string, suffix: string, ext: string) {
  const dotIndex = name.lastIndexOf(".");
  const base = dotIndex >= 0 ? name.slice(0, dotIndex) : name;
  return `${base}${suffix}.${ext}`;
}

/** Vẽ thuần/đồng bộ — dùng chung cho cả live preview canvas lẫn export thật,
 * đảm bảo preview không bao giờ lệch với ảnh tải về. */
function paintCircularAvatar(
  ctx: CanvasRenderingContext2D,
  D: number,
  drawable: Drawable,
  cropRect: CropRectPx,
  config: AvatarConfig
) {
  ctx.clearRect(0, 0, D, D);
  if (config.bgColor) {
    ctx.fillStyle = config.bgColor;
    ctx.fillRect(0, 0, D, D);
  }

  const strokeWidth = D * BORDER_WIDTH_RATIO;
  // outerPadding = khoảng cách từ mép canvas đến mép NGOÀI của viền (hoặc của
  // ảnh nếu không có viền) — chỉ áp dụng khi có bgColor (để lộ 1 vòng màu nền
  // quanh viền); nếu không có bgColor thì = 0 để viền luôn chạm sát mép canvas
  // thay vì tràn ra ngoài (viền luôn vẽ ở photoRadius+strokeWidth/2 bất kể có
  // bgColor hay không sẽ khiến viền lồi ra ngoài canvas khi không có bgColor).
  const outerPadding = config.bgColor ? (D / 2) * BG_PADDING_RATIO : 0;
  const borderCenterRadius = D / 2 - outerPadding - (config.borderColor ? strokeWidth / 2 : 0);
  const photoRadius = config.borderColor ? borderCenterRadius - strokeWidth / 2 : borderCenterRadius;

  ctx.save();
  ctx.beginPath();
  ctx.arc(D / 2, D / 2, photoRadius, 0, Math.PI * 2);
  ctx.clip();
  const d0 = D / 2 - photoRadius;
  ctx.drawImage(
    drawable,
    cropRect.x,
    cropRect.y,
    cropRect.width,
    cropRect.height,
    d0,
    d0,
    photoRadius * 2,
    photoRadius * 2
  );
  ctx.restore();

  if (config.borderColor) {
    ctx.beginPath();
    ctx.arc(D / 2, D / 2, borderCenterRadius, 0, Math.PI * 2);
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = config.borderColor;
    ctx.stroke();
  }
}

export default function AvatarCropTool() {
  const locale = useLocale();
  const [file, setFile] = useState<File | null>(null);
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number } | null>(null);
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [bgColor, setBgColor] = useState<string | null>(null);
  const [borderEnabled, setBorderEnabled] = useState(false);
  const [outputSize, setOutputSize] = useState<AvatarOutputSize>(512);
  const [status, setStatus] = useState<"idle" | "exporting" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultDimension, setResultDimension] = useState<number | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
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

  const reset = useCallback(() => {
    setFile(null);
    setImgSrc((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setNaturalSize(null);
    setCrop(undefined);
    setCompletedCrop(undefined);
    setBgColor(null);
    setBorderEnabled(false);
    setOutputSize(512);
    setStatus("idle");
    setErrorMessage(null);
    setResultBlob(null);
    setResultDimension(null);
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

  const seedCrop = useCallback((displayWidth: number, displayHeight: number) => {
    const next = centerCrop(
      makeAspectCrop({ unit: "%", width: 90 }, AVATAR_ASPECT, displayWidth, displayHeight),
      displayWidth,
      displayHeight
    );
    setCrop(next);
    // ReactCrop chỉ gọi onComplete sau khi người dùng thực sự kéo/nudge — quy
    // đổi ngay ở đây để có completedCrop mặc định, tránh nút xử lý bị disable.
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

  // Live preview: vẽ lại canvas nhỏ mỗi khi vùng crop/nền/viền đổi — dùng
  // trực tiếp <img> đang hiển thị trong ReactCrop làm nguồn vẽ, không decode
  // lại, vì chỉ cần xem trước rẻ tiền (export thật decode riêng qua loadDrawable).
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    const img = imgRef.current;
    if (
      !canvas ||
      !img ||
      !completedCrop ||
      !naturalSize ||
      !img.width ||
      !img.height ||
      completedCrop.width <= 0 ||
      completedCrop.height <= 0
    ) {
      return;
    }

    const scaleX = naturalSize.width / img.width;
    const scaleY = naturalSize.height / img.height;
    const cropRect: CropRectPx = {
      x: Math.round(completedCrop.x * scaleX),
      y: Math.round(completedCrop.y * scaleY),
      width: Math.round(completedCrop.width * scaleX),
      height: Math.round(completedCrop.height * scaleY),
    };

    canvas.width = PREVIEW_SIZE;
    canvas.height = PREVIEW_SIZE;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    paintCircularAvatar(ctx, PREVIEW_SIZE, img, cropRect, {
      bgColor,
      borderColor: borderEnabled ? DEFAULT_BORDER_COLOR : null,
    });
  }, [completedCrop, naturalSize, bgColor, borderEnabled]);

  const handleExport = useCallback(async () => {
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

    const token = ++exportTokenRef.current;
    setStatus("exporting");
    setErrorMessage(null);

    const scaleX = naturalSize.width / imgRef.current.width;
    const scaleY = naturalSize.height / imgRef.current.height;
    const cropRect: CropRectPx = {
      x: Math.round(completedCrop.x * scaleX),
      y: Math.round(completedCrop.y * scaleY),
      width: Math.round(completedCrop.width * scaleX),
      height: Math.round(completedCrop.height * scaleY),
    };

    let drawable: Drawable | null = null;
    try {
      drawable = await loadDrawable(file);
      const { width: D } = computeOutputDimensions(cropRect.width, cropRect.height, outputSize);

      const canvas = document.createElement("canvas");
      canvas.width = D;
      canvas.height = D;
      const ctx = canvas.getContext("2d");
      if (!ctx)
        throw new Error(
          locale === "en"
            ? "The browser doesn't support processing this image (it may be too large)"
            : "Trình duyệt không hỗ trợ xử lý ảnh này (có thể ảnh quá lớn)"
        );

      paintCircularAvatar(ctx, D, drawable, cropRect, {
        bgColor,
        borderColor: borderEnabled ? DEFAULT_BORDER_COLOR : null,
      });

      // Luôn xuất PNG bất kể định dạng gốc — nền trong suốt quanh vòng tròn
      // chỉ giữ được với PNG.
      const blob = await encodeCanvas(canvas, "png", 100);

      if (token !== exportTokenRef.current) return; // kết quả cũ, bỏ qua
      setResultUrl((prevUrl) => {
        if (prevUrl) URL.revokeObjectURL(prevUrl);
        return URL.createObjectURL(blob);
      });
      setResultBlob(blob);
      setResultDimension(D);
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
    } finally {
      if (drawable) closeDrawable(drawable);
    }
  }, [file, completedCrop, naturalSize, outputSize, bgColor, borderEnabled, locale]);

  if (!file || !imgSrc) {
    return <UploadZone onFilesSelected={handleFilesSelected} />;
  }

  const canExport =
    Boolean(completedCrop) &&
    (completedCrop?.width ?? 0) > 0 &&
    (completedCrop?.height ?? 0) > 0 &&
    status !== "exporting";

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
        <div className="inline-block touch-none overflow-hidden rounded-2xl border border-slate-200 bg-checkerboard">
          <ReactCrop
            crop={crop}
            aspect={AVATAR_ASPECT}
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
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-sm font-semibold text-slate-700">
          {locale === "en" ? "Step 2: Customize the circle" : "Bước 2: Tùy chỉnh vòng tròn"}
        </p>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="h-40 w-40 shrink-0 overflow-hidden rounded-full bg-checkerboard">
            <canvas ref={previewCanvasRef} className="h-full w-full" />
          </div>
          <div className="min-w-0 flex-1 space-y-4">
            <AvatarBackgroundPicker
              bgColor={bgColor}
              onBgColorChange={setBgColor}
              borderEnabled={borderEnabled}
              onBorderEnabledChange={setBorderEnabled}
              disabled={status === "exporting"}
            />
            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-700">
                {locale === "en" ? "Output size" : "Kích thước xuất ra"}
              </p>
              <div className="flex flex-wrap gap-2">
                {SIZE_OPTIONS.map((size) => (
                  <button
                    key={size}
                    type="button"
                    disabled={status === "exporting"}
                    onClick={() => setOutputSize(size)}
                    className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                      outputSize === size
                        ? "bg-primary text-white shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {size}px
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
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
          "Create circular avatar"
        ) : (
          "Tạo ảnh đại diện tròn"
        )}
      </Button>

      {resultUrl && resultBlob && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="h-32 w-32 shrink-0 overflow-hidden rounded-full bg-checkerboard">
              {/* eslint-disable-next-line @next/next/no-img-element -- blob URL result preview */}
              <img
                src={resultUrl}
                alt={locale === "en" ? "Result" : "Kết quả"}
                className="h-full w-full object-contain"
              />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-sm text-slate-500">
                {locale === "en" ? "Size:" : "Kích thước:"}{" "}
                <span className="font-medium text-slate-800">
                  {resultDimension}×{resultDimension}px
                </span>
              </p>
              <p className="text-sm text-slate-500">
                {locale === "en" ? "File size:" : "Dung lượng:"}{" "}
                <span className="font-medium text-slate-800">{formatBytes(resultBlob.size)}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => saveBlob(resultBlob, withSuffix(file.name, "-avatar", "png"))}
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
