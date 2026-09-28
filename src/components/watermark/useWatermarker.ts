"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import JSZip from "jszip";
import { compositeWatermarkToBlob, resolveImageFormat, type WatermarkConfig } from "@/lib/imageCanvas";
import { FORMAT_EXTENSION } from "@/lib/imageConversion";
import type { Drawable } from "@/lib/imageLoader";
import { saveBlob } from "@/lib/saveBlob";
import { useLocale } from "@/hooks/useLocale";
import type { WatermarkItem } from "./types";

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function withSuffix(name: string, suffix: string, ext: string) {
  const dotIndex = name.lastIndexOf(".");
  const base = dotIndex >= 0 ? name.slice(0, dotIndex) : name;
  return `${base}${suffix}.${ext}`;
}

const OUTPUT_QUALITY = 92;
// Số ảnh xử lý watermark song song tối đa.
const MAX_CONCURRENT_WATERMARKS = 3;

// `globalExecuting` được chia sẻ giữa mọi lần gọi (qua ref của caller) để giới
// hạn đồng thời vẫn đúng kể cả khi 2 lần "Áp dụng" chồng lấn thời gian.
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

export function useWatermarker() {
  const locale = useLocale();
  const [items, setItems] = useState<WatermarkItem[]>([]);
  const itemsRef = useRef<WatermarkItem[]>([]);
  const abortControllersRef = useRef<Map<string, AbortController>>(new Map());
  const activeTasksRef = useRef<Set<Promise<void>>>(new Set());
  // Tập id đã bị xóa, cập nhật ĐỒNG BỘ ngay lúc xóa — KHÔNG dùng positive
  // check kiểu `itemsRef.current.some(...)` vì itemsRef chỉ đồng bộ qua effect
  // bên dưới, luôn trễ hơn 1 nhịp so với việc kích hoạt xử lý ngay sau khi
  // thêm/áp dụng — bug này đã gặp 2 lần trong dự án.
  const removedIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const watermarkOne = useCallback(
    async (id: string, file: File, config: WatermarkConfig, logoDrawable: Drawable | null) => {
      if (removedIdsRef.current.has(id)) return;

      abortControllersRef.current.get(id)?.abort();
      const controller = new AbortController();
      abortControllersRef.current.set(id, controller);
      const isCurrent = () => abortControllersRef.current.get(id) === controller;

      try {
        const outputFormat = resolveImageFormat(file.type);
        const blob = await compositeWatermarkToBlob(
          file,
          config,
          outputFormat,
          OUTPUT_QUALITY,
          logoDrawable,
          controller.signal,
          locale
        );

        if (!isCurrent()) return; // bị xóa hoặc bị 1 lần Áp dụng mới hơn thay thế
        abortControllersRef.current.delete(id);
        const resultUrl = URL.createObjectURL(blob);
        const outputFileName = withSuffix(file.name, "-watermark", FORMAT_EXTENSION[outputFormat]);

        setItems((prev) =>
          prev.map((item) => {
            if (item.id !== id) return item;
            if (item.resultUrl) URL.revokeObjectURL(item.resultUrl);
            return {
              ...item,
              status: "done",
              resultBlob: blob,
              resultUrl,
              resultSize: blob.size,
              outputFileName,
              errorMessage: undefined,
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

  const addFiles = useCallback((files: File[]) => {
    const newItems: WatermarkItem[] = files.map((file) => ({
      id: createId(),
      file,
      previewUrl: URL.createObjectURL(file),
      originalSize: file.size,
      status: "pending",
    }));
    setItems((prev) => [...prev, ...newItems]);
  }, []);

  const applyToAll = useCallback(
    async (config: WatermarkConfig, logoDrawable: Drawable | null) => {
      const targets = itemsRef.current;
      if (targets.length === 0) return;

      const ids = targets.map((item) => item.id);
      setItems((prev) =>
        prev.map((item) => (ids.includes(item.id) ? { ...item, status: "processing" as const } : item))
      );

      await runWithConcurrency(
        targets,
        MAX_CONCURRENT_WATERMARKS,
        (item) => watermarkOne(item.id, item.file, config, logoDrawable),
        activeTasksRef.current
      );
    },
    [watermarkOne]
  );

  const removeItem = useCallback((id: string) => {
    removedIdsRef.current.add(id);
    abortControllersRef.current.get(id)?.abort();
    abortControllersRef.current.delete(id);
    setItems((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
        if (target.resultUrl) URL.revokeObjectURL(target.resultUrl);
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
        if (item.resultUrl) URL.revokeObjectURL(item.resultUrl);
      });
      return [];
    });
  }, []);

  const downloadAllAsZip = useCallback(async () => {
    const doneItems = items.filter((item) => item.status === "done" && item.resultBlob);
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
      zip.file(name, item.resultBlob as Blob);
    });

    const zipBlob = await zip.generateAsync({ type: "blob" });
    await saveBlob(zipBlob, "watermarked-images.zip", { silent: true });
  }, [items]);

  const stats = useMemo(() => {
    const total = items.length;
    const done = items.filter((item) => item.status === "done").length;
    const pending = items.filter((item) => item.status === "pending").length;
    const processing = items.some((item) => item.status === "processing");
    return { total, done, pending, processing };
  }, [items]);

  return {
    items,
    stats,
    addFiles,
    applyToAll,
    removeItem,
    clearAll,
    downloadAllAsZip,
  };
}
