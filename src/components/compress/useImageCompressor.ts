"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import imageCompression from "browser-image-compression";
import JSZip from "jszip";
import type { CompressImageItem } from "./types";

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function withExtension(name: string, ext: string) {
  const dotIndex = name.lastIndexOf(".");
  const base = dotIndex >= 0 ? name.slice(0, dotIndex) : name;
  return `${base}.${ext}`;
}

const COMPRESSION_TIMEOUT_MS = 30_000;
// Giới hạn kích thước ảnh trước khi nén giúp giảm mạnh thời gian xử lý với các
// ảnh có độ phân giải rất lớn (ví dụ ảnh xuất từ draw.io), vốn không cần thiết
// cho mục đích tải lên web/mạng xã hội.
const MAX_WIDTH_OR_HEIGHT = 4096;
// Số ảnh nén song song tối đa — tăng thông lượng khi người dùng chọn nhiều ảnh
// cùng lúc, mỗi ảnh chạy trên một web worker riêng.
const MAX_CONCURRENT_COMPRESSIONS = 3;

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
  worker: (item: T) => Promise<void>
): Promise<void> {
  const executing = new Set<Promise<void>>();
  for (const item of items) {
    const p = worker(item).finally(() => executing.delete(p));
    executing.add(p);
    if (executing.size >= limit) {
      await Promise.race(executing);
    }
  }
  await Promise.all(executing);
}

export function useImageCompressor() {
  const [items, setItems] = useState<CompressImageItem[]>([]);
  const itemsRef = useRef<CompressImageItem[]>([]);
  const abortControllersRef = useRef<Map<string, AbortController>>(new Map());

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const compressOne = useCallback(
    async (id: string, fileToCompress: File, quality: number, convertToWebP: boolean) => {
      try {
        const fileType = convertToWebP ? "image/webp" : undefined;
        let compressedBlob: Blob;
        try {
          const controller = new AbortController();
          abortControllersRef.current.set(id, controller);
          compressedBlob = await withTimeout(
            imageCompression(fileToCompress, {
              useWebWorker: true,
              initialQuality: quality / 100,
              maxSizeMB: 50,
              maxWidthOrHeight: MAX_WIDTH_OR_HEIGHT,
              fileType,
            }),
            COMPRESSION_TIMEOUT_MS,
            "Nén ảnh mất quá nhiều thời gian (worker bị treo)",
            () => controller.abort()
          );
        } catch {
          // Web worker có thể bị treo với một số file — thử lại trên main thread.
          const controller = new AbortController();
          abortControllersRef.current.set(id, controller);
          compressedBlob = await withTimeout(
            imageCompression(fileToCompress, {
              useWebWorker: false,
              initialQuality: quality / 100,
              maxSizeMB: 50,
              maxWidthOrHeight: MAX_WIDTH_OR_HEIGHT,
              fileType,
              signal: controller.signal,
            }),
            COMPRESSION_TIMEOUT_MS,
            "Không thể nén ảnh này, vui lòng thử ảnh khác",
            () => controller.abort()
          );
        }
        abortControllersRef.current.delete(id);
        const compressedUrl = URL.createObjectURL(compressedBlob);
        const outputFileName = convertToWebP
          ? withExtension(fileToCompress.name, "webp")
          : fileToCompress.name;

        setItems((prev) =>
          prev.map((item) =>
            item.id === id
              ? {
                  ...item,
                  status: "done",
                  compressedBlob,
                  compressedUrl,
                  compressedSize: compressedBlob.size,
                  outputFileName,
                }
              : item
          )
        );
      } catch (error) {
        abortControllersRef.current.delete(id);
        setItems((prev) =>
          prev.map((item) =>
            item.id === id
              ? {
                  ...item,
                  status: "error",
                  errorMessage:
                    error instanceof Error ? error.message : "Lỗi không xác định",
                }
              : item
          )
        );
      }
    },
    []
  );

  const compressIds = useCallback(
    async (targets: { id: string; file: File }[], quality: number, convertToWebP: boolean) => {
      if (targets.length === 0) return;

      const ids = targets.map((target) => target.id);
      setItems((prev) =>
        prev.map((item) =>
          ids.includes(item.id) ? { ...item, status: "processing" as const } : item
        )
      );

      await runWithConcurrency(targets, MAX_CONCURRENT_COMPRESSIONS, ({ id, file }) =>
        compressOne(id, file, quality, convertToWebP)
      );
    },
    [compressOne]
  );

  const addFiles = useCallback(
    (files: File[], quality: number, convertToWebP: boolean) => {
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
        quality,
        convertToWebP
      );
    },
    [compressIds]
  );

  const recompressAll = useCallback(
    (quality: number, convertToWebP: boolean) => {
      compressIds(
        itemsRef.current.map((item) => ({ id: item.id, file: item.file })),
        quality,
        convertToWebP
      );
    },
    [compressIds]
  );

  const removeItem = useCallback((id: string) => {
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
      zip.file(name, item.compressedBlob as Blob);
    });

    const zipBlob = await zip.generateAsync({ type: "blob" });
    const zipUrl = URL.createObjectURL(zipBlob);
    const link = document.createElement("a");
    link.href = zipUrl;
    link.download = "anh-da-nen.zip";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(zipUrl);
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
