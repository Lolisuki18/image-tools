"use client";

import { useCallback, useMemo, useState } from "react";
import imageCompression from "browser-image-compression";
import JSZip from "jszip";
import type { CompressImageItem } from "./types";

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function useImageCompressor() {
  const [items, setItems] = useState<CompressImageItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const addFiles = useCallback((files: File[]) => {
    const newItems: CompressImageItem[] = files.map((file) => ({
      id: createId(),
      file,
      previewUrl: URL.createObjectURL(file),
      originalSize: file.size,
      status: "pending",
    }));
    setItems((prev) => [...prev, ...newItems]);
  }, []);

  const removeItem = useCallback((id: string) => {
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
    setItems((prev) => {
      prev.forEach((item) => {
        URL.revokeObjectURL(item.previewUrl);
        if (item.compressedUrl) URL.revokeObjectURL(item.compressedUrl);
      });
      return [];
    });
  }, []);

  const compressAll = useCallback(async (quality: number) => {
    setIsProcessing(true);

    const idsToProcess: string[] = [];
    setItems((prev) => {
      idsToProcess.push(...prev.map((item) => item.id));
      return prev.map((item) => ({ ...item, status: "processing" as const }));
    });

    for (const id of idsToProcess) {
      let fileToCompress: File | undefined;
      setItems((prev) => {
        fileToCompress = prev.find((item) => item.id === id)?.file;
        return prev;
      });
      if (!fileToCompress) continue;

      try {
        const compressedBlob = await imageCompression(fileToCompress, {
          useWebWorker: true,
          initialQuality: quality / 100,
          maxSizeMB: 50,
        });
        const compressedUrl = URL.createObjectURL(compressedBlob);

        setItems((prev) =>
          prev.map((item) =>
            item.id === id
              ? {
                  ...item,
                  status: "done",
                  compressedBlob,
                  compressedUrl,
                  compressedSize: compressedBlob.size,
                }
              : item
          )
        );
      } catch (error) {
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
    }

    setIsProcessing(false);
  }, []);

  const downloadAllAsZip = useCallback(async () => {
    const doneItems = items.filter(
      (item) => item.status === "done" && item.compressedBlob
    );
    if (doneItems.length === 0) return;

    const zip = new JSZip();
    const usedNames = new Set<string>();

    doneItems.forEach((item) => {
      let name = item.file.name;
      let counter = 1;
      while (usedNames.has(name)) {
        const dotIndex = item.file.name.lastIndexOf(".");
        const base = dotIndex >= 0 ? item.file.name.slice(0, dotIndex) : item.file.name;
        const ext = dotIndex >= 0 ? item.file.name.slice(dotIndex) : "";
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
    const originalTotal = items.reduce((sum, item) => sum + item.originalSize, 0);
    const compressedTotal = items.reduce(
      (sum, item) => sum + (item.compressedSize ?? 0),
      0
    );
    return { total, done, originalTotal, compressedTotal };
  }, [items]);

  return {
    items,
    isProcessing,
    stats,
    addFiles,
    removeItem,
    clearAll,
    compressAll,
    downloadAllAsZip,
  };
}
