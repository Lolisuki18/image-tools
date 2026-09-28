"use client";

import { useCallback, useState } from "react";
import JSZip from "jszip";
import { encodeCanvas, resolveImageFormat, type CropRectPx } from "@/lib/imageCanvas";
import { FORMAT_EXTENSION } from "@/lib/imageConversion";
import { loadDrawable, closeDrawable, type Drawable } from "@/lib/imageLoader";
import { saveBlob } from "@/lib/saveBlob";
import { useLocale } from "@/hooks/useLocale";
import { GRID_LAYOUTS, type GridPresetId } from "./types";

const OUTPUT_QUALITY = 92;

// Nhường 1 nhịp cho trình duyệt sau mỗi tile trong vòng lặp export nặng —
// tránh cảnh báo "Trang không phản hồi" khi xử lý nhiều tile liên tiếp trên
// main thread (giống usePdfToImages.ts).
function yieldToBrowser() {
  return new Promise<void>((resolve) => setTimeout(resolve, 0));
}

export function useGridSplitter() {
  const locale = useLocale();
  const [exportState, setExportState] = useState<"idle" | "exporting" | "error">("idle");
  const [exportErrorMessage, setExportErrorMessage] = useState<string | null>(null);
  const [exportProgress, setExportProgress] = useState<{ processed: number; total: number } | null>(
    null
  );

  const exportAndDownload = useCallback(
    async (file: File, cropRect: CropRectPx, preset: GridPresetId) => {
      const { cols, rows } = GRID_LAYOUTS[preset];
      const total = cols * rows;

      setExportState("exporting");
      setExportErrorMessage(null);
      setExportProgress({ processed: 0, total });

      let drawable: Drawable | null = null;
      try {
        drawable = await loadDrawable(file); // decode 1 lần, dùng lại cho mọi tile
        const outputFormat = resolveImageFormat(file.type); // giữ nguyên định dạng gốc
        const ext = FORMAT_EXTENSION[outputFormat];
        const tileWidth = cropRect.width / cols;
        const tileHeight = cropRect.height / rows;

        const results: Blob[] = [];
        for (let row = 0; row < rows; row++) {
          for (let col = 0; col < cols; col++) {
            const canvas = document.createElement("canvas");
            canvas.width = Math.round(tileWidth);
            canvas.height = Math.round(tileHeight);
            const ctx = canvas.getContext("2d");
            if (!ctx) {
              throw new Error(
                locale === "en"
                  ? "The browser doesn't support processing this image (it may be too large)"
                  : "Trình duyệt không hỗ trợ xử lý ảnh này (có thể ảnh quá lớn)"
              );
            }
            ctx.drawImage(
              drawable,
              cropRect.x + col * tileWidth,
              cropRect.y + row * tileHeight,
              tileWidth,
              tileHeight,
              0,
              0,
              canvas.width,
              canvas.height
            );
            results.push(await encodeCanvas(canvas, outputFormat, OUTPUT_QUALITY));
            setExportProgress({ processed: results.length, total });
            await yieldToBrowser();
          }
        }

        const zip = new JSZip();
        // Thứ tự row-major (hàng 0 trái→phải rồi hàng 1...) đã đúng thứ tự đọc
        // tự nhiên cho mọi preset kể cả 1x3/3x1 — không cần sắp xếp lại.
        // padStart(2,"0") đủ dùng vì preset lớn nhất (3x3) chỉ có tối đa 9 tile.
        results.forEach((blob, i) => {
          zip.file(`tile-${String(i + 1).padStart(2, "0")}.${ext}`, blob);
        });
        const zipBlob = await zip.generateAsync({ type: "blob" });
        await saveBlob(zipBlob, "image-grid-splitter.zip");

        setExportState("idle");
      } catch (error) {
        setExportState("error");
        setExportErrorMessage(
          error instanceof Error
            ? error.message
            : locale === "en"
              ? "Couldn't split this image"
              : "Không thể chia ảnh này"
        );
      } finally {
        if (drawable) closeDrawable(drawable);
        setExportProgress(null);
      }
    },
    [locale]
  );

  return { exportState, exportErrorMessage, exportProgress, exportAndDownload };
}
