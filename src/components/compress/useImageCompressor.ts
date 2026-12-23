"use client";

import {
  assertWebP,
  createId,
  fileNameForBlob,
  uniqueName,
  withExtension,
  withTimeout,
  runWithConcurrency,
} from "@/lib/async";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import JSZip from "jszip";
import { compressImageFile, compressImageToSize } from "@/lib/imageCompress";
import { saveBlob } from "@/lib/saveBlob";
import { useLocale } from "@/hooks/useLocale";
import type { CompressImageItem, CompressSettings } from "./types";

const COMPRESSION_TIMEOUT_MS = 30_000;

const MAX_CONCURRENT_COMPRESSIONS = 3;

export function useImageCompressor() {
  const locale = useLocale();
  const [items, setItems] = useState<CompressImageItem[]>([]);
  const itemsRef = useRef<CompressImageItem[]>([]);
  const abortControllersRef = useRef<Map<string, AbortController>>(new Map());
  const activeTasksRef = useRef<Set<Promise<void>>>(new Set());
  const removedIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const compressOne = useCallback(
    async (id: string, fileToCompress: File, settings: CompressSettings) => {
      const { quality, convertToWebP, targetKB } = settings;
      if (removedIdsRef.current.has(id)) return;
      abortControllersRef.current.get(id)?.abort();
      const controller = new AbortController();
      abortControllersRef.current.set(id, controller);
      const isCurrent = () => abortControllersRef.current.get(id) === controller;

      try {
        const fileType = convertToWebP ? "image/webp" : undefined;
        // Mỗi lần thử có signal riêng: hết giờ chỉ huỷ lần đó, lần thử lại vẫn chạy được.
        const attempt = (useWebWorker: boolean, timeoutMessage: string) => {
          const inner = new AbortController();
          controller.signal.addEventListener("abort", () => inner.abort(), {
            once: true,
          });
          return withTimeout(
            targetKB === null
              ? compressImageFile(fileToCompress, {
                  quality,
                  fileType,
                  signal: inner.signal,
                  useWebWorker,
                })
              : compressImageToSize(fileToCompress, targetKB * 1024, {
                  toWebP: convertToWebP,
                  signal: inner.signal,
                  locale,
                }),
            COMPRESSION_TIMEOUT_MS,
            timeoutMessage,
            () => inner.abort()
          );
        };

        let compressedBlob: Blob;
        try {
          compressedBlob = await attempt(
            true,
            locale === "en"
              ? "Compressing the image is taking too long (worker stalled)"
              : "Nén ảnh mất quá nhiều thời gian (worker bị treo)"
          );
        } catch (error) {
          // Nén theo dung lượng không dùng worker nên thử lại cũng cho cùng kết quả.
          if (controller.signal.aborted || targetKB !== null) throw error;
          compressedBlob = await attempt(
            false,
            locale === "en"
              ? "Couldn't compress this image, please try another one"
              : "Không thể nén ảnh này, vui lòng thử ảnh khác"
          );
        }

        if (!isCurrent()) return;
        assertWebP(convertToWebP, compressedBlob, locale);
        abortControllersRef.current.delete(id);
        const compressedUrl = URL.createObjectURL(compressedBlob);
        const outputFileName = convertToWebP
          ? withExtension(fileToCompress.name, "webp")
          : fileToCompress.type === "image/png" && compressedBlob.type === "image/jpeg"
            ? withExtension(fileToCompress.name, "jpg")
            : fileNameForBlob(fileToCompress.name, compressedBlob);

        setItems((prev) =>
          prev.map((item) => {
            if (item.id !== id) return item;
            if (item.compressedUrl) URL.revokeObjectURL(item.compressedUrl);
            return {
              ...item,
              status: "done",
              compressedBlob,
              compressedUrl,
              compressedSize: compressedBlob.size,
              outputFileName,
            };
          })
        );
      } catch (error) {
        if (!isCurrent()) return;
        abortControllersRef.current.delete(id);
        setItems((prev) =>
          prev.map((item) =>
            item.id === id
              ? {
                  ...item,
                  status: "error",
                  errorMessage:
                    error instanceof Error
                      ? error.message
                      : locale === "en"
                        ? "Unknown error"
                        : "Lỗi không xác định",
                }
              : item
          )
        );
      }
    },
    [locale]
  );

  const compressIds = useCallback(
    async (targets: { id: string; file: File }[], settings: CompressSettings) => {
      if (targets.length === 0) return;

      const ids = targets.map((target) => target.id);
      setItems((prev) =>
        prev.map((item) =>
          ids.includes(item.id) ? { ...item, status: "processing" as const } : item
        )
      );

      await runWithConcurrency(
        targets,
        MAX_CONCURRENT_COMPRESSIONS,
        ({ id, file }) => compressOne(id, file, settings),
        activeTasksRef.current
      );
    },
    [compressOne]
  );

  const addFiles = useCallback(
    (files: File[], settings: CompressSettings) => {
      const newItems: CompressImageItem[] = files.map((file) => ({
        id: createId(),
        file,
        previewUrl: URL.createObjectURL(file),
        originalSize: file.size,
        status: "pending",
      }));
      setItems((prev) => [...prev, ...newItems]);
      compressIds(
        newItems.map((item) => ({ id: item.id, file: item.file })),
        settings
      );
    },
    [compressIds]
  );

  const recompressAll = useCallback(
    (settings: CompressSettings) => {
      compressIds(
        itemsRef.current.map((item) => ({ id: item.id, file: item.file })),
        settings
      );
    },
    [compressIds]
  );

  const removeItem = useCallback((id: string) => {
    removedIdsRef.current.add(id);
    abortControllersRef.current.get(id)?.abort();
    abortControllersRef.current.delete(id);
    setItems((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
        if (target.compressedUrl) URL.revokeObjectURL(target.compressedUrl);
      }
      return prev.filter((item) => item.id !== id);
    });
  }, []);

  const clearAll = useCallback(() => {
    abortControllersRef.current.forEach((controller) => controller.abort());
    abortControllersRef.current.clear();
    setItems((prev) => {
      prev.forEach((item) => {
        removedIdsRef.current.add(item.id);
        URL.revokeObjectURL(item.previewUrl);
        if (item.compressedUrl) URL.revokeObjectURL(item.compressedUrl);
      });
      return [];
    });
  }, []);

  const downloadAllAsZip = useCallback(async () => {
    const doneItems = items.filter(
      (item) => item.status === "done" && item.compressedBlob
    );
    if (doneItems.length === 0) return;

    const zip = new JSZip();
    const usedNames = new Set<string>();

    doneItems.forEach((item) => {
      const originalName = item.outputFileName ?? item.file.name;
      zip.file(uniqueName(originalName, usedNames), item.compressedBlob as Blob);
    });

    const zipBlob = await zip.generateAsync({ type: "blob" });
    await saveBlob(zipBlob, "compressed-images.zip", { silent: true });
  }, [items]);

  const stats = useMemo(() => {
    const total = items.length;
    const done = items.filter((item) => item.status === "done").length;
    const processing = items.some((item) => item.status === "processing");
    const originalTotal = items.reduce((sum, item) => sum + item.originalSize, 0);
    const compressedTotal = items.reduce(
      (sum, item) => sum + (item.compressedSize ?? 0),
      0
    );
    return { total, done, processing, originalTotal, compressedTotal };
  }, [items]);

  return {
    items,
    stats,
    addFiles,
    removeItem,
    clearAll,
    recompressAll,
    downloadAllAsZip,
  };
}
