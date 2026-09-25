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
import { Button } from "@/components/ui/Button";
import { formatBytes } from "@/lib/format";
import { FORMAT_EXTENSION } from "@/lib/imageConversion";
import {
  cropAndResizeImage,
  computeOutputDimensions,
  resolveImageFormat,
  type CropRectPx,
} from "@/lib/imageCanvas";
import AspectRatioPicker from "./AspectRatioPicker";
import ResizePresetPicker from "./ResizePresetPicker";

const OUTPUT_QUALITY = 92;

function withSuffix(name: string, suffix: string, ext: string) {
  const dotIndex = name.lastIndexOf(".");
  const base = dotIndex >= 0 ? name.slice(0, dotIndex) : name;
  return `${base}${suffix}.${ext}`;
}

export default function CropResizeTool() {
  const [file, setFile] = useState<File | null>(null);
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number } | null>(null);
  // Kích thước HIỂN THỊ của <img> lúc load — chỉ dùng để hiện chữ "kích thước
  // xuất ra" trong UI, không dùng cho phép tính export thật (export luôn đọc
  // trực tiếp imgRef.current trong event handler để có giá trị mới nhất).
  const [displaySize, setDisplaySize] = useState<{ width: number; height: number } | null>(null);
  const [aspect, setAspect] = useState<number | undefined>(undefined);
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [maxDimension, setMaxDimension] = useState<number | null>(null);
  const [status, setStatus] = useState<"idle" | "exporting" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  // Chặn kết quả cũ ghi đè khi bấm "Cắt & Xử lý" nhiều lần liên tiếp.
  const exportTokenRef = useRef(0);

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
    setAspect(undefined);
    setCrop(undefined);
    setCompletedCrop(undefined);
    setMaxDimension(null);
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

  const seedCrop = useCallback(
    (displayWidth: number, displayHeight: number, nextAspect: number | undefined) => {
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
      setCrop(next);
      // ReactCrop chỉ gọi onComplete sau khi người dùng thực sự kéo/nudge —
      // vùng cắt mặc định vừa seed sẽ không có completedCrop nếu không tự
      // quy đổi ngay ở đây, khiến nút xuất bị disable dù đã có vùng chọn
      // hiển thị sẵn trên UI.
      setCompletedCrop(convertToPixelCrop(next, displayWidth, displayHeight));
    },
    []
  );

  const onImageLoad = useCallback(
    (e: React.SyntheticEvent<HTMLImageElement>) => {
      const img = e.currentTarget;
      setNaturalSize({ width: img.naturalWidth, height: img.naturalHeight });
      setDisplaySize({ width: img.width, height: img.height });
      seedCrop(img.width, img.height, aspect);
    },
    [aspect, seedCrop]
  );

  // react-image-crop không tự reflow crop cũ sang tỷ lệ mới — phải tự tính lại.
  const handleAspectChange = useCallback(
    (nextAspect: number | undefined) => {
      setAspect(nextAspect);
      if (imgRef.current?.width && imgRef.current?.height) {
        seedCrop(imgRef.current.width, imgRef.current.height, nextAspect);
      }
    },
    [seedCrop]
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
        OUTPUT_QUALITY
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
      setErrorMessage(error instanceof Error ? error.message : "Không thể xử lý ảnh này");
    }
  }, [file, completedCrop, naturalSize, maxDimension]);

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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="truncate text-sm font-medium text-slate-600">{file.name}</p>
        <Button variant="ghost" size="sm" onClick={reset}>
          <RefreshCw size={14} />
          Chọn ảnh khác
        </Button>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-semibold text-slate-700">Tỷ lệ cắt</p>
        <AspectRatioPicker
          value={aspect}
          onChange={handleAspectChange}
          disabled={status === "exporting"}
        />
      </div>

      <div className="inline-block touch-none overflow-hidden rounded-2xl border border-slate-200 bg-checkerboard">
        <ReactCrop
          crop={crop}
          aspect={aspect}
          onChange={(_, percentCrop) => setCrop(percentCrop)}
          onComplete={(c) => setCompletedCrop(c)}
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

      <div className="space-y-2">
        <p className="text-sm font-semibold text-slate-700">Thu nhỏ (tùy chọn)</p>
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

      <Button variant="primary" size="lg" onClick={handleExport} disabled={!canExport}>
        {status === "exporting" ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Đang xử lý...
          </>
        ) : (
          "Cắt & Xử lý ảnh"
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
                Kích thước:{" "}
                <span className="font-medium text-slate-800">
                  {outputDimensions?.width}×{outputDimensions?.height}px
                </span>
              </p>
              <p className="text-sm text-slate-500">
                Dung lượng:{" "}
                <span className="font-medium text-slate-800">
                  {formatBytes(resultBlob.size)}
                </span>
              </p>
            </div>
            <a
              href={resultUrl}
              download={withSuffix(file.name, "-cropped", outputExt)}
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
