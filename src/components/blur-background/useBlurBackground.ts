"use client";

import { useCarriedState } from "@/lib/carriedState";
import { createId, withExtension } from "@/lib/async";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale } from "@/hooks/useLocale";
import { compositeBackgroundBlur, type ProtectRectPx } from "@/lib/imageBackgroundBlur";
import { backgroundRemovalError, runBackgroundModel } from "@/lib/removeImageBackground";
import type { BlurBackgroundItem, RectPx } from "./types";

const DEFAULT_BLUR_AMOUNT = 60;
const RECOMPOSITE_DEBOUNCE_MS = 150;
const MAX_PREVIEW_WIDTH = 640;
const MAX_PREVIEW_HEIGHT = 640;

export function useBlurBackground() {
  const locale = useLocale();
  const [item, setItem] = useState<BlurBackgroundItem | null>(null);
  const [blurAmount, setBlurAmountState] = useCarriedState(
    "blur-bg.blurAmount",
    DEFAULT_BLUR_AMOUNT
  );
  const [protectRects, setProtectRectsState] = useState<RectPx[]>([]);
  const [previewSize, setPreviewSize] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const naturalSizeRef = useRef<{ width: number; height: number } | null>(null);
  const removedRef = useRef(false);
  const recompositeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recompositeTokenRef = useRef(0);

  function revokeCurrentUrls(target: BlurBackgroundItem) {
    URL.revokeObjectURL(target.originalUrl);
    if (target.resultUrl) URL.revokeObjectURL(target.resultUrl);
  }

  useEffect(() => {
    if (!item?.originalUrl) {
      setPreviewSize(null);
      naturalSizeRef.current = null;
      return;
    }
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      naturalSizeRef.current = { width: img.naturalWidth, height: img.naturalHeight };
      const scale = Math.min(
        1,
        MAX_PREVIEW_WIDTH / img.naturalWidth,
        MAX_PREVIEW_HEIGHT / img.naturalHeight
      );
      setPreviewSize({
        width: Math.round(img.naturalWidth * scale),
        height: Math.round(img.naturalHeight * scale),
      });
    };
    img.src = item.originalUrl;
    return () => {
      cancelled = true;
    };
  }, [item?.originalUrl]);

  const toNaturalRects = useCallback(
    (rects: RectPx[]): ProtectRectPx[] => {
      const natural = naturalSizeRef.current;
      if (!natural || !previewSize) return [];
      const scaleX = natural.width / previewSize.width;
      const scaleY = natural.height / previewSize.height;
      return rects.map((r) => ({
        x: Math.round(r.x * scaleX),
        y: Math.round(r.y * scaleY),
        width: Math.round(r.width * scaleX),
        height: Math.round(r.height * scaleY),
      }));
    },
    [previewSize]
  );

  const recomposite = useCallback(
    async (
      id: string,
      file: File,
      cutoutBlob: Blob,
      amount: number,
      protectRectsNatural: ProtectRectPx[]
    ) => {
      const token = ++recompositeTokenRef.current;
      setItem((prev) => (prev?.id === id ? { ...prev, status: "compositing" } : prev));
      try {
        const resultBlob = await compositeBackgroundBlur(
          file,
          cutoutBlob,
          amount,
          protectRectsNatural,
          locale
        );
        if (removedRef.current || token !== recompositeTokenRef.current) return;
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
        if (removedRef.current || token !== recompositeTokenRef.current) return;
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

  const scheduleRecomposite = useCallback(
    (amount: number, rects: RectPx[]) => {
      if (recompositeTimerRef.current) clearTimeout(recompositeTimerRef.current);
      recompositeTimerRef.current = setTimeout(() => {
        setItem((current) => {
          if (
            current?.cutoutBlob &&
            (current.status === "done" || current.status === "compositing")
          ) {
            recomposite(
              current.id,
              current.file,
              current.cutoutBlob,
              amount,
              toNaturalRects(rects)
            );
          }
          return current;
        });
      }, RECOMPOSITE_DEBOUNCE_MS);
    },
    [recomposite, toNaturalRects]
  );

  const setBlurAmount = useCallback(
    (amount: number) => {
      setBlurAmountState(amount);
      setProtectRectsState((rects) => {
        scheduleRecomposite(amount, rects);
        return rects;
      });
    },
    [scheduleRecomposite, setBlurAmountState]
  );

  const setProtectRects = useCallback(
    (rects: RectPx[]) => {
      setProtectRectsState(rects);
      setBlurAmountState((amount) => {
        scheduleRecomposite(amount, rects);
        return amount;
      });
    },
    [scheduleRecomposite, setBlurAmountState]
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
      setProtectRectsState([]);

      setItem({ id, file, originalUrl, originalSize: file.size, status: "processing" });

      try {
        const { cutout: cutoutBlob } = await runBackgroundModel(file, (modelProgress) => {
          if (removedRef.current) return;
          setItem((prev) =>
            prev?.id === id
              ? modelProgress === null
                ? { ...prev, status: "processing" }
                : { ...prev, status: "loading-model", modelProgress }
              : prev
          );
        });

        if (removedRef.current) return;
        setItem((prev) => (prev?.id === id ? { ...prev, cutoutBlob } : prev));
        await recomposite(id, file, cutoutBlob, blurAmount, []);
      } catch (err) {
        if (removedRef.current) return;
        setItem((prev) =>
          prev?.id === id
            ? {
                ...prev,
                status: "error",
                errorMessage: backgroundRemovalError(err, locale),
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
    setProtectRectsState([]);
    setItem((prev) => {
      if (prev) revokeCurrentUrls(prev);
      return null;
    });
  }, []);

  return {
    item,
    blurAmount,
    setBlurAmount,
    protectRects,
    setProtectRects,
    previewSize,
    processFile,
    reset,
    outputFileName: item ? withExtension(item.file.name, "png") : "",
  };
}
