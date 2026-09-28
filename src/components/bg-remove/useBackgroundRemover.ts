"use client";

import { useCallback, useRef, useState } from "react";
import { useLocale } from "@/hooks/useLocale";
import type { BgRemoveItem, BgRemoveStatus } from "./types";

// Giới hạn an toàn trên mobile — đặc biệt iOS Safari với WASM silent crash
const MAX_SAFE_DIMENSION = 1920;

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function withExtension(name: string, ext: string) {
  const dotIndex = name.lastIndexOf(".");
  const base = dotIndex >= 0 ? name.slice(0, dotIndex) : name;
  return `${base}.${ext}`;
}

/**
 * Thu nhỏ ảnh về MAX_SAFE_DIMENSION nếu cần, bằng Canvas.
 * - Ảnh nhỏ hơn giới hạn → trả về file gốc, zero overhead
 * - Ảnh lớn (ảnh 4K từ iPhone) → scale down → cứu lượng RAM khổng lồ
 *   trước khi WASM khởi chạy, tránh iOS Safari silent crash
 * - Chất lượng bóc tách KHÔNG bị ảnh hưởng vì model AI nội bộ
 *   cũng downscale ảnh khi tạo mask
 */
async function safeScaleFile(file: File): Promise<File> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const { naturalWidth: w, naturalHeight: h } = img;
      if (w <= MAX_SAFE_DIMENSION && h <= MAX_SAFE_DIMENSION) {
        resolve(file);
        return;
      }
      const scale = MAX_SAFE_DIMENSION / Math.max(w, h);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (blob) => resolve(new File([blob!], file.name, { type: file.type })),
        file.type,
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file); // fallback: trả về file gốc nếu không load được
    };
    img.src = url;
  });
}

export function useBackgroundRemover() {
  const locale = useLocale();
  const [item, setItem] = useState<BgRemoveItem | null>(null);
  // Tracks whether the current item has been removed — prevents stale async
  // callbacks from setting state after the user clicked "Thử ảnh khác"
  const removedRef = useRef(false);

  /** Revoke cả 2 blob URLs để giải phóng RAM — bắt buộc khi reset hoặc unmount */
  function revokeCurrentUrls(target: BgRemoveItem) {
    URL.revokeObjectURL(target.originalUrl);
    if (target.resultUrl) URL.revokeObjectURL(target.resultUrl);
  }

  const processFile = useCallback(async (file: File) => {
    // Revoke blob URLs của item cũ trước khi thay thế
    setItem((prev) => {
      if (prev) revokeCurrentUrls(prev);
      return null;
    });

    const id = createId();
    removedRef.current = false;
    const originalUrl = URL.createObjectURL(file);

    setItem({
      id,
      file,
      originalUrl,
      originalSize: file.size,
      status: "idle",
    });

    try {
      // Bước 1: Thu nhỏ ảnh trước để tránh WASM OOM trên mobile
      const safeFile = await safeScaleFile(file);
      if (removedRef.current) return;

      setItem((prev) =>
        prev?.id === id ? { ...prev, status: "processing" } : prev,
      );

      // Bước 2: Dynamic import — PHẢI nằm bên trong function này.
      // Nếu để ở top-level, Next.js/Webpack sẽ pre-fetch chunk ngay khi
      // trang load, phá vỡ mục tiêu Zero impact on initial page load.
      const { removeBackground } = await import("@imgly/background-removal");
      if (removedRef.current) return;

      // Bước 3: Chạy AI model với progress callback
      const resultBlob = await removeBackground(safeFile, {
        progress: (key: string, current: number, total: number) => {
          if (removedRef.current) return;
          if (key.startsWith("fetch:") && total > 0) {
            const modelProgress = Math.round((current / total) * 100);
            setItem((prev) =>
              prev?.id === id
                ? { ...prev, status: "loading-model" as BgRemoveStatus, modelProgress }
                : prev,
            );
          } else if (key.startsWith("compute:")) {
            // Model đã cache, đang tính toán
            setItem((prev) =>
              prev?.id === id
                ? { ...prev, status: "processing" as BgRemoveStatus }
                : prev,
            );
          }
        },
        output: {
          format: "image/png" as const,
          quality: 1,
        },
      });

      if (removedRef.current) {
        // Stale result — user đã reset, revoke ngay để tránh memory leak
        URL.revokeObjectURL(URL.createObjectURL(resultBlob));
        return;
      }

      const resultUrl = URL.createObjectURL(resultBlob);
      const outputFileName = withExtension(file.name, "png");

      setItem((prev) =>
        prev?.id === id
          ? {
              ...prev,
              status: "done",
              resultBlob,
              resultUrl,
              resultSize: resultBlob.size,
              outputFileName,
            } as BgRemoveItem & { outputFileName: string }
          : prev,
      );
    } catch (err) {
      if (removedRef.current) return;

      // Phân loại lỗi: WASM OOM vs lỗi thông thường
      // iOS Safari silent crash không vào đây được, nhưng các OOM khác thì có
      const msg =
        err instanceof Error ? err.message.toLowerCase() : "";
      const isOOM =
        msg.includes("memory") ||
        msg.includes("oom") ||
        msg.includes("allocation") ||
        msg.includes("wasm") ||
        msg.includes("out of");

      setItem((prev) =>
        prev?.id === id
          ? {
              ...prev,
              status: "error",
              errorMessage: isOOM
                ? locale === "en"
                  ? "The device doesn't have enough memory to process this image. Please try a lower-resolution image."
                  : "Thiết bị không đủ bộ nhớ để xử lý ảnh này. Vui lòng thử ảnh có độ phân giải nhỏ hơn."
                : err instanceof Error
                  ? err.message
                  : locale === "en"
                    ? "Unknown error while removing the background."
                    : "Lỗi không xác định khi xóa nền.",
            }
          : prev,
      );
    }
  }, [locale]);

  /**
   * Reset về trạng thái ban đầu + revoke blob URLs để giải phóng RAM.
   * Bắt buộc gọi khi user nhấn "Thử ảnh khác".
   */
  const reset = useCallback(() => {
    removedRef.current = true;
    setItem((prev) => {
      if (prev) revokeCurrentUrls(prev);
      return null;
    });
  }, []);

  return { item, processFile, reset };
}
