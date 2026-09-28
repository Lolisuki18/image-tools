"use client";

import { useCallback, useMemo, useState } from "react";
import { formatBytes } from "@/lib/format";
import { imagesToPdfBlob } from "@/lib/pdf/imagesToPdf";
import { saveBlob } from "@/lib/saveBlob";
import { useLocale } from "@/hooks/useLocale";
import type { ImagePageItem, ImageToPdfRotation } from "./types";

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// Giới hạn an toàn — có thể điều chỉnh nếu cần.
const MAX_IMAGE_COUNT = 100;
const MAX_FILE_SIZE_BYTES = 30 * 1024 * 1024; // 30MB / ảnh

export function useImagesToPdf() {
  const locale = useLocale();
  const [items, setItems] = useState<ImagePageItem[]>([]);
  const [rejectionError, setRejectionError] = useState<string | null>(null);
  const [exportState, setExportState] = useState<"idle" | "exporting" | "error">("idle");
  const [exportErrorMessage, setExportErrorMessage] = useState<string | null>(null);
  const [exportProgress, setExportProgress] = useState<{ processed: number; total: number } | null>(
    null
  );

  // Ảnh hiển thị preview ngay qua URL.createObjectURL — không có tác vụ nền
  // bất đồng bộ nào ghi state sau khi item có thể đã bị xóa (khác pdf-merge),
  // nên không cần removedIdsRef ở đây.
  const addFiles = useCallback((files: File[]) => {
    setRejectionError(null);
    setItems((prev) => {
      const accepted: ImagePageItem[] = [];
      let rejectMessage: string | null = null;

      for (const file of files) {
        if (prev.length + accepted.length >= MAX_IMAGE_COUNT) {
          rejectMessage =
            locale === "en"
              ? `Only up to ${MAX_IMAGE_COUNT} images are supported — the rest were skipped.`
              : `Chỉ hỗ trợ tối đa ${MAX_IMAGE_COUNT} ảnh — các ảnh còn lại đã bị bỏ qua.`;
          break;
        }
        if (file.size > MAX_FILE_SIZE_BYTES) {
          rejectMessage =
            locale === "en"
              ? `File "${file.name}" exceeds the ${formatBytes(MAX_FILE_SIZE_BYTES)} limit.`
              : `File "${file.name}" vượt quá giới hạn ${formatBytes(MAX_FILE_SIZE_BYTES)}.`;
          continue;
        }
        accepted.push({
          id: createId(),
          file,
          previewUrl: URL.createObjectURL(file),
          rotation: 0,
        });
      }

      if (rejectMessage) setRejectionError(rejectMessage);
      return [...prev, ...accepted];
    });
  }, [locale]);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
  }, []);

  const rotateItem = useCallback((id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, rotation: (((item.rotation + 90) % 360) as ImageToPdfRotation) }
          : item
      )
    );
  }, []);

  const moveItem = useCallback((id: string, direction: "left" | "right") => {
    setItems((prev) => {
      const idx = prev.findIndex((item) => item.id === id);
      if (idx === -1) return prev;
      const targetIdx = direction === "left" ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const next = [...prev];
      [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
      return next;
    });
  }, []);

  const clearAll = useCallback(() => {
    setItems((prev) => {
      prev.forEach((item) => URL.revokeObjectURL(item.previewUrl));
      return [];
    });
    setRejectionError(null);
    setExportState("idle");
    setExportErrorMessage(null);
  }, []);

  const stats = useMemo(() => {
    const totalImages = items.length;
    const totalSizeBytes = items.reduce((sum, item) => sum + item.file.size, 0);
    return { totalImages, totalSizeBytes };
  }, [items]);

  const exportAndDownload = useCallback(async () => {
    if (items.length === 0 || exportState === "exporting") return;

    setExportState("exporting");
    setExportErrorMessage(null);
    setExportProgress({ processed: 0, total: items.length });
    try {
      const sources = items.map((item) => ({
        id: item.id,
        file: item.file,
        rotation: item.rotation,
      }));
      const blob = await imagesToPdfBlob(
        sources,
        undefined,
        (processed, total) => setExportProgress({ processed, total }),
        locale
      );

      await saveBlob(blob, "images-to-pdf.pdf");
      setExportState("idle");
    } catch (error) {
      setExportState("error");
      setExportErrorMessage(
        error instanceof Error
          ? error.message
          : locale === "en"
            ? "Couldn't create a PDF from these images"
            : "Không thể tạo file PDF từ các ảnh này"
      );
    } finally {
      setExportProgress(null);
    }
  }, [items, exportState, locale]);

  return {
    items,
    stats,
    rejectionError,
    dismissRejectionError: () => setRejectionError(null),
    exportState,
    exportErrorMessage,
    exportProgress,
    addFiles,
    removeItem,
    rotateItem,
    moveItem,
    clearAll,
    exportAndDownload,
  };
}
