"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import JSZip from "jszip";
import { convertImageToFormat, FORMAT_EXTENSION } from "@/lib/imageConversion";
import { saveBlob } from "@/lib/saveBlob";
import { useLocale } from "@/hooks/useLocale";
import type { ConvertImageItem, ImageFormat } from "./types";

// These small helpers are intentionally duplicated from
// src/components/compress/useImageCompressor.ts rather than shared, so that
// this tool never touches (and can never regress) the compression tool's
// already-verified logic. See project plan for rationale.

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function withExtension(name: string, ext: string) {
  const dotIndex = name.lastIndexOf(".");
  const base = dotIndex >= 0 ? name.slice(0, dotIndex) : name;
  return `${base}.${ext}`;
}

const CONVERSION_TIMEOUT_MS = 20_000;
const MAX_CONCURRENT_CONVERSIONS = 3;

function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  message: string,
  onTimeout?: () => void
): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      onTimeout?.();
      reject(new Error(message));
    }, ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}

// `globalExecuting` is shared across every call (passed in by the caller via
// a ref) so the concurrency limit holds even when two calls overlap in time
// (e.g. a fresh upload while a settings-change reconvert is still running) —
// a Set local to a single call only throttled that call's own batch.
async function runWithConcurrency<T>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<void>,
  globalExecuting: Set<Promise<void>>
): Promise<void> {
  const own: Promise<void>[] = [];
  for (const item of items) {
    const p = worker(item).finally(() => globalExecuting.delete(p));
    globalExecuting.add(p);
    own.push(p);
    if (globalExecuting.size >= limit) {
      await Promise.race(globalExecuting);
    }
  }
  await Promise.all(own);
}

export function useImageConverter() {
  const locale = useLocale();
  const [items, setItems] = useState<ConvertImageItem[]>([]);
  const itemsRef = useRef<ConvertImageItem[]>([]);
  const abortControllersRef = useRef<Map<string, AbortController>>(new Map());
  const activeTasksRef = useRef<Set<Promise<void>>>(new Set());
  // Tracks ids removed via removeItem/clearAll, updated synchronously at the
  // moment of removal. Deliberately NOT a positive "does itemsRef contain
  // this id" check — itemsRef only syncs via the effect below, which lags
  // one tick behind a freshly-added item's synchronous processing kickoff,
  // so that check would (and did) wrongly skip every brand-new item.
  const removedIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const convertOne = useCallback(
    async (id: string, fileToConvert: File, targetFormat: ImageFormat, quality: number) => {
      // Item may have been removed while it was still queued behind the
      // concurrency cap.
      if (removedIdsRef.current.has(id)) return;

      // A newer call for the same id (e.g. a settings-change reconvert
      // firing while an initial upload's conversion is still in flight)
      // supersedes any still-running attempt — abort it before taking over.
      abortControllersRef.current.get(id)?.abort();
      const controller = new AbortController();
      abortControllersRef.current.set(id, controller);
      const isCurrent = () => abortControllersRef.current.get(id) === controller;

      try {
        const convertedBlob = await withTimeout(
          convertImageToFormat(fileToConvert, targetFormat, quality, controller.signal, locale),
          CONVERSION_TIMEOUT_MS,
          locale === "en"
            ? "Converting the image is taking too long, please try another image"
            : "Chuyển đổi ảnh mất quá nhiều thời gian, vui lòng thử ảnh khác",
          () => controller.abort()
        );

        // Superseded (removed, or a newer attempt took over) while we were
        // awaiting — drop this stale result instead of leaking a blob URL
        // nothing will ever revoke, or clobbering the newer attempt's state.
        if (!isCurrent()) return;
        abortControllersRef.current.delete(id);
        const convertedUrl = URL.createObjectURL(convertedBlob);
        const outputFileName = withExtension(
          fileToConvert.name,
          FORMAT_EXTENSION[targetFormat]
        );

        setItems((prev) =>
          prev.map((item) => {
            if (item.id !== id) return item;
            if (item.convertedUrl) URL.revokeObjectURL(item.convertedUrl);
            return {
              ...item,
              status: "done",
              convertedBlob,
              convertedUrl,
              convertedSize: convertedBlob.size,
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

  const convertIds = useCallback(
    async (
      targets: { id: string; file: File }[],
      targetFormat: ImageFormat,
      quality: number
    ) => {
      if (targets.length === 0) return;

      const ids = targets.map((target) => target.id);
      setItems((prev) =>
        prev.map((item) =>
          ids.includes(item.id) ? { ...item, status: "processing" as const } : item
        )
      );

      await runWithConcurrency(
        targets,
        MAX_CONCURRENT_CONVERSIONS,
        ({ id, file }) => convertOne(id, file, targetFormat, quality),
        activeTasksRef.current
      );
    },
    [convertOne]
  );

  const addFiles = useCallback(
    (files: File[], targetFormat: ImageFormat, quality: number) => {
      const newItems: ConvertImageItem[] = files.map((file) => ({
        id: createId(),
        file,
        previewUrl: URL.createObjectURL(file),
        originalSize: file.size,
        status: "pending",
      }));
      setItems((prev) => [...prev, ...newItems]);
      // Pass {id, file} straight from newItems — never look these up from
      // itemsRef inside convertOne, since itemsRef hasn't synced yet in
      // this tick (the exact race condition fixed in the compression tool).
      convertIds(
        newItems.map((item) => ({ id: item.id, file: item.file })),
        targetFormat,
        quality
      );
    },
    [convertIds]
  );

  const reconvertAll = useCallback(
    (targetFormat: ImageFormat, quality: number) => {
      convertIds(
        itemsRef.current.map((item) => ({ id: item.id, file: item.file })),
        targetFormat,
        quality
      );
    },
    [convertIds]
  );

  const removeItem = useCallback((id: string) => {
    removedIdsRef.current.add(id);
    abortControllersRef.current.get(id)?.abort();
    abortControllersRef.current.delete(id);
    setItems((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
        if (target.convertedUrl) URL.revokeObjectURL(target.convertedUrl);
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
        if (item.convertedUrl) URL.revokeObjectURL(item.convertedUrl);
      });
      return [];
    });
  }, []);

  const downloadAllAsZip = useCallback(async () => {
    const doneItems = items.filter(
      (item) => item.status === "done" && item.convertedBlob
    );
    if (doneItems.length === 0) return;

    const zip = new JSZip();
    const usedNames = new Set<string>();

    doneItems.forEach((item) => {
      const originalName = item.outputFileName ?? item.file.name;
      let name = originalName;
      let counter = 1;
      while (usedNames.has(name)) {
        const dotIndex = originalName.lastIndexOf(".");
        const base = dotIndex >= 0 ? originalName.slice(0, dotIndex) : originalName;
        const ext = dotIndex >= 0 ? originalName.slice(dotIndex) : "";
        name = `${base}-${counter}${ext}`;
        counter += 1;
      }
      usedNames.add(name);
      zip.file(name, item.convertedBlob as Blob);
    });

    const zipBlob = await zip.generateAsync({ type: "blob" });
    await saveBlob(zipBlob, "converted-images.zip", { silent: true });
  }, [items]);

  const stats = useMemo(() => {
    const total = items.length;
    const done = items.filter((item) => item.status === "done").length;
    const processing = items.some((item) => item.status === "processing");
    return { total, done, processing };
  }, [items]);

  return {
    items,
    stats,
    addFiles,
    removeItem,
    clearAll,
    reconvertAll,
    downloadAllAsZip,
  };
}
