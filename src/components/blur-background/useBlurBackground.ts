"use client";

import { useCallback, useRef, useState } from "react";
import { useLocale } from "@/hooks/useLocale";
import { compositeBackgroundBlur } from "@/lib/imageBackgroundBlur";
import type { BlurBackgroundItem, BlurBackgroundStatus } from "./types";

// Giới hạn an toàn trên mobile — đặc biệt iOS Safari với WASM silent crash,
// cùng lý do với useBackgroundRemover.ts.
const MAX_SAFE_DIMENSION = 1920;
const DEFAULT_BLUR_AMOUNT = 60;
// Debounce khi kéo slider — composite lại (drawImage + blur filter + encode)
// không "rẻ" tới mức chạy mượt trên mỗi tick của input[type=range].
const RECOMPOSITE_DEBOUNCE_MS = 150;

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function withExtension(name: string, ext: string) {
  const dotIndex = name.lastIndexOf(".");
  const base = dotIndex >= 0 ? name.slice(0, dotIndex) : name;
  return `${base}.${ext}`;
}

/** Thu nhỏ ảnh về MAX_SAFE_DIMENSION nếu cần trước khi đưa vào AI model —
 * xem safeScaleFile trong useBackgroundRemover.ts cho lý do chi tiết. */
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
      resolve(file);
    };
    img.src = url;
  });
}

export function useBlurBackground() {
  const locale = useLocale();
  const [item, setItem] = useState<BlurBackgroundItem | null>(null);
  const [blurAmount, setBlurAmountState] = useState(DEFAULT_BLUR_AMOUNT);
  const removedRef = useRef(false);
  const recompositeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function revokeCurrentUrls(target: BlurBackgroundItem) {
    URL.revokeObjectURL(target.originalUrl);
    if (target.resultUrl) URL.revokeObjectURL(target.resultUrl);
  }

  const recomposite = useCallback(
    async (id: string, file: File, cutoutBlob: Blob, amount: number) => {
      setItem((prev) => (prev?.id === id ? { ...prev, status: "compositing" as BlurBackgroundStatus } : prev));
      try {
        const resultBlob = await compositeBackgroundBlur(file, cutoutBlob, amount, locale);
        if (removedRef.current) return;
        setItem((prev) => {
          if (prev?.id !== id) return prev;
          if (prev.resultUrl) URL.revokeObjectURL(prev.resultUrl);
          return {
            ...prev,
            status: "done",
            resultBlob,
            resultUrl: URL.createObjectURL(resultBlob),
            resultSize: resultBlob.size,
          };
        });
      } catch (err) {
        if (removedRef.current) return;
        setItem((prev) =>
          prev?.id === id
            ? {
                ...prev,
                status: "error",
                errorMessage:
                  err instanceof Error
                    ? err.message
                    : locale === "en"
                      ? "Unknown error while blurring the background."
                      : "Lỗi không xác định khi làm mờ nền.",
              }
            : prev
        );
      }
    },
    [locale]
  );

  const setBlurAmount = useCallback(
    (amount: number) => {
      setBlurAmountState(amount);
      if (recompositeTimerRef.current) clearTimeout(recompositeTimerRef.current);
      recompositeTimerRef.current = setTimeout(() => {
        setItem((current) => {
          if (current?.cutoutBlob && (current.status === "done" || current.status === "compositing")) {
            recomposite(current.id, current.file, current.cutoutBlob, amount);
          }
          return current;
        });
      }, RECOMPOSITE_DEBOUNCE_MS);
    },
    [recomposite]
  );

  const processFile = useCallback(
    async (file: File) => {
      setItem((prev) => {
        if (prev) revokeCurrentUrls(prev);
        return null;
      });

      const id = createId();
      removedRef.current = false;
      const originalUrl = URL.createObjectURL(file);

      setItem({ id, file, originalUrl, originalSize: file.size, status: "idle" });

      try {
        const safeFile = await safeScaleFile(file);
        if (removedRef.current) return;

        setItem((prev) => (prev?.id === id ? { ...prev, status: "processing" } : prev));

        const { removeBackground } = await import("@imgly/background-removal");
        if (removedRef.current) return;

        const cutoutBlob = await removeBackground(safeFile, {
          progress: (key: string, current: number, total: number) => {
            if (removedRef.current) return;
            if (key.startsWith("fetch:") && total > 0) {
              const modelProgress = Math.round((current / total) * 100);
              setItem((prev) =>
                prev?.id === id ? { ...prev, status: "loading-model" as BlurBackgroundStatus, modelProgress } : prev
              );
            } else if (key.startsWith("compute:")) {
              setItem((prev) => (prev?.id === id ? { ...prev, status: "processing" as BlurBackgroundStatus } : prev));
            }
          },
          output: { format: "image/png" as const, quality: 1 },
        });

        if (removedRef.current) return;
        setItem((prev) => (prev?.id === id ? { ...prev, cutoutBlob } : prev));
        await recomposite(id, file, cutoutBlob, blurAmount);
      } catch (err) {
        if (removedRef.current) return;
        const msg = err instanceof Error ? err.message.toLowerCase() : "";
        const isOOM =
          msg.includes("memory") || msg.includes("oom") || msg.includes("allocation") || msg.includes("wasm") || msg.includes("out of");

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
                      ? "Unknown error while blurring the background."
                      : "Lỗi không xác định khi làm mờ nền.",
              }
            : prev
        );
      }
    },
    [locale, blurAmount, recomposite]
  );

  const reset = useCallback(() => {
    removedRef.current = true;
    if (recompositeTimerRef.current) clearTimeout(recompositeTimerRef.current);
    setItem((prev) => {
      if (prev) revokeCurrentUrls(prev);
      return null;
    });
  }, []);

  return {
    item,
    blurAmount,
    setBlurAmount,
    processFile,
    reset,
    outputFileName: item ? withExtension(item.file.name, "png") : "",
  };
}
