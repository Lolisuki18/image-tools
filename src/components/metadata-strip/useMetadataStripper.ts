"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import JSZip from "jszip";
import { convertImageToFormat, FORMAT_EXTENSION } from "@/lib/imageConversion";
import { resolveImageFormat } from "@/lib/imageCanvas";
import { saveBlob } from "@/lib/saveBlob";
import { useLocale } from "@/hooks/useLocale";
import type { MetadataStripItem } from "./types";

// Helpers dưới đây cố ý copy từ useImageConverter.ts/useImageCompressor.ts
// thay vì dùng chung, để tool này không bao giờ đụng vào (và không thể làm
// hỏng) logic đã verify của các tool kia.

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function withSuffix(name: string, suffix: string, ext: string) {
  const dotIndex = name.lastIndexOf(".");
  const base = dotIndex >= 0 ? name.slice(0, dotIndex) : name;
  return `${base}${suffix}.${ext}`;
}

// Xóa metadata không cần chọn chất lượng — cố định ở mức cao để gần như
// không nhận thấy khác biệt, tránh thêm 1 thanh trượt không cần thiết.
const STRIP_QUALITY = 92;
const STRIP_TIMEOUT_MS = 20_000;
const MAX_CONCURRENT_STRIPS = 3;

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

export function useMetadataStripper() {
  const locale = useLocale();
  const [items, setItems] = useState<MetadataStripItem[]>([]);
  const abortControllersRef = useRef<Map<string, AbortController>>(new Map());
  const activeTasksRef = useRef<Set<Promise<void>>>(new Set());
  // Đánh dấu id đã bị xóa NGAY LÚC xóa (đồng bộ) — không dùng cách kiểm tra
  // "còn tồn tại trong state hiện tại" vì state chỉ đồng bộ qua effect, luôn
  // trễ hơn 1 nhịp so với lúc addFiles kích hoạt xử lý cho item vừa thêm.
  const removedIdsRef = useRef<Set<string>>(new Set());

  const stripOne = useCallback(async (id: string, file: File) => {
    if (removedIdsRef.current.has(id)) return;

    abortControllersRef.current.get(id)?.abort();
    const controller = new AbortController();
    abortControllersRef.current.set(id, controller);
    const isCurrent = () => abortControllersRef.current.get(id) === controller;

    try {
      const targetFormat = resolveImageFormat(file.type);
      const resultBlob = await withTimeout(
        convertImageToFormat(file, targetFormat, STRIP_QUALITY, controller.signal, locale),
        STRIP_TIMEOUT_MS,
        locale === "en"
          ? "Processing the image is taking too long, please try another image"
          : "Xử lý ảnh mất quá nhiều thời gian, vui lòng thử ảnh khác",
        () => controller.abort()
      );

      if (!isCurrent()) return;
      abortControllersRef.current.delete(id);
      const resultUrl = URL.createObjectURL(resultBlob);
      // convertImageToFormat() giải mã ảnh qua createImageBitmap với
      // imageOrientation: "from-image" (xem imageLoader.ts) nên chiều xoay
      // EXIF đã được "chốt cứng" vào pixel trước khi encode lại — ảnh xuất
      // ra vẫn hiển thị đúng chiều dù tag orientation (và mọi EXIF khác) đã
      // bị xóa sạch, đây là hành vi đúng chứ không phải thiếu sót.
      const outputFileName = withSuffix(
        file.name,
        "-no-metadata",
        FORMAT_EXTENSION[targetFormat]
      );

      setItems((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          if (item.resultUrl) URL.revokeObjectURL(item.resultUrl);
          return {
            ...item,
            status: "done",
            resultBlob,
            resultUrl,
            resultSize: resultBlob.size,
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
  }, [locale]);

  const stripIds = useCallback(
    async (targets: { id: string; file: File }[]) => {
      if (targets.length === 0) return;
      const ids = targets.map((target) => target.id);
      setItems((prev) =>
        prev.map((item) => (ids.includes(item.id) ? { ...item, status: "processing" as const } : item))
      );
      await runWithConcurrency(
        targets,
        MAX_CONCURRENT_STRIPS,
        ({ id, file }) => stripOne(id, file),
        activeTasksRef.current
      );
    },
    [stripOne]
  );

  const addFiles = useCallback(
    (files: File[]) => {
      const newItems: MetadataStripItem[] = files.map((file) => ({
        id: createId(),
        file,
        previewUrl: URL.createObjectURL(file),
        originalSize: file.size,
        status: "pending",
      }));
      setItems((prev) => [...prev, ...newItems]);
      // Truyền thẳng {id, file} từ newItems — không tra cứu lại từ state,
      // vì state chưa kịp đồng bộ trong cùng 1 tick này.
      stripIds(newItems.map((item) => ({ id: item.id, file: item.file })));
    },
    [stripIds]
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
    await saveBlob(zipBlob, "remove-image-metadata.zip", { silent: true });
  }, [items]);

  useEffect(
    () => () => {
      abortControllersRef.current.forEach((controller) => controller.abort());
    },
    []
  );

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
    downloadAllAsZip,
  };
}
