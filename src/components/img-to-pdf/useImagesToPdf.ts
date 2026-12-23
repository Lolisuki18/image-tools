"use client";

import { createId } from "@/lib/async";
import { useCallback, useMemo, useRef, useState } from "react";
import { readCarried, useCarry } from "@/lib/carriedState";
import { useUnsavedWarning } from "@/hooks/useUnsavedWarning";
import { formatBytes } from "@/lib/format";
import { imagesToPdfBlob } from "@/lib/pdf/imagesToPdf";
import { saveBlob } from "@/lib/saveBlob";
import { useLocale } from "@/hooks/useLocale";
import type { ImagePageItem, ImageToPdfRotation } from "./types";

const MAX_IMAGE_COUNT = 100;
const MAX_FILE_SIZE_BYTES = 30 * 1024 * 1024; // 30MB / ảnh

export function useImagesToPdf() {
  const locale = useLocale();
  const [items, setItems] = useState<ImagePageItem[]>([]);
  const [rejectionError, setRejectionError] = useState<string | null>(null);
  const [exportState, setExportState] = useState<"idle" | "exporting" | "error">("idle");
  const [exportErrorMessage, setExportErrorMessage] = useState<string | null>(null);
  const [exportProgress, setExportProgress] = useState<{
    processed: number;
    total: number;
  } | null>(null);

  // Thứ tự, góc xoay và ảnh đã bỏ, để dựng lại sau khi đổi ngôn ngữ hoặc mở bản nháp.
  const fileCountRef = useRef(0);
  const carriedItems = useRef(
    readCarried<Pick<ImagePageItem, "fileIndex" | "rotation">[] | null>(
      "img-to-pdf.items",
      null
    )
  );
  const itemChoices = useMemo(
    () => items.map(({ fileIndex, rotation }) => ({ fileIndex, rotation })),
    [items]
  );
  useCarry("img-to-pdf.items", items.length > 0 ? itemChoices : undefined);
  const [arranged, setArranged] = useState(false);
  useUnsavedWarning(arranged && items.length > 0);

  const addFiles = useCallback(
    (files: File[]) => {
      setRejectionError(null);
      const restore = carriedItems.current;
      carriedItems.current = null;
      const firstIndex = fileCountRef.current;
      fileCountRef.current += files.length;
      if (restore) setArranged(true);
      const entries = (
        restore ??
        files.map((_, i) => ({ fileIndex: firstIndex + i, rotation: 0 as const }))
      ).flatMap(({ fileIndex, rotation }) => {
        const file = files[fileIndex - firstIndex];
        return file ? [{ file, fileIndex, rotation }] : [];
      });
      setItems((prev) => {
        const accepted: ImagePageItem[] = [];
        let rejectMessage: string | null = null;

        for (const { file, fileIndex, rotation } of entries) {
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
            fileIndex,
            previewUrl: URL.createObjectURL(file),
            rotation,
          });
        }

        if (rejectMessage) setRejectionError(rejectMessage);
        return [...prev, ...accepted];
      });
    },
    [locale]
  );

  const removeItem = useCallback((id: string) => {
    setArranged(true);
    setItems((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
  }, []);

  const rotateItem = useCallback((id: string) => {
    setArranged(true);
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, rotation: ((item.rotation + 90) % 360) as ImageToPdfRotation }
          : item
      )
    );
  }, []);

  const moveItem = useCallback((id: string, direction: "left" | "right") => {
    setArranged(true);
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
    setArranged(false);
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
      setArranged(false);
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
