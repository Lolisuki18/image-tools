"use client";

import { useCallback, useRef, useState } from "react";
import { getPaletteSync } from "colorthief";
import { closeDrawable, getDrawableSize, loadDrawable } from "@/lib/imageLoader";
import { computeOutputDimensions } from "@/lib/imageCanvas";
import { useLocale } from "@/hooks/useLocale";
import type { PaletteStatus, PaletteSwatch } from "./types";

const COLOR_COUNT = 5;
// Lấy màu chủ đạo không cần độ phân giải gốc — giới hạn cạnh dài ở mức thấp
// giúp getPaletteSync (chạy đồng bộ trên main thread) nhanh hơn nhiều lần mà
// kết quả gần như không đổi so với ảnh gốc.
const SAMPLE_MAX_DIMENSION = 240;

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function usePalette() {
  const locale = useLocale();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [status, setStatus] = useState<PaletteStatus>("idle");
  const [swatches, setSwatches] = useState<PaletteSwatch[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  // Chặn kết quả cũ ghi đè nếu người dùng tải ảnh mới trong lúc ảnh trước
  // đang được decode/xử lý.
  const tokenRef = useRef(0);

  const extractFromFile = useCallback(async (file: File) => {
    const token = ++tokenRef.current;
    setStatus("processing");
    setErrorMessage(null);
    setFileName(file.name);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });

    let drawable: Awaited<ReturnType<typeof loadDrawable>> | null = null;
    try {
      drawable = await loadDrawable(file);
      if (token !== tokenRef.current) return;

      const { width, height } = getDrawableSize(drawable);
      const { width: sampleWidth, height: sampleHeight } = computeOutputDimensions(
        width,
        height,
        SAMPLE_MAX_DIMENSION
      );

      const canvas = document.createElement("canvas");
      canvas.width = sampleWidth;
      canvas.height = sampleHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error(
          locale === "en"
            ? "The browser doesn't support processing this image (it may be too large)"
            : "Trình duyệt không hỗ trợ xử lý ảnh này (có thể ảnh quá lớn)"
        );
      }
      ctx.drawImage(drawable, 0, 0, sampleWidth, sampleHeight);

      const palette = getPaletteSync(canvas, { colorCount: COLOR_COUNT });
      if (token !== tokenRef.current) return;
      if (!palette || palette.length === 0) {
        throw new Error(
          locale === "en" ? "Couldn't extract colors from this image" : "Không thể trích xuất màu từ ảnh này"
        );
      }

      setSwatches(
        palette.map((color) => ({
          id: createId(),
          hex: color.hex(),
          rgb: color.rgb(),
          textColor: color.textColor,
        }))
      );
      setStatus("done");
    } catch (error) {
      if (token !== tokenRef.current) return;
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
  }, [locale]);

  const reset = useCallback(() => {
    tokenRef.current += 1;
    setStatus("idle");
    setSwatches([]);
    setErrorMessage(null);
    setFileName(null);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, []);

  return { previewUrl, fileName, status, swatches, errorMessage, extractFromFile, reset };
}
