"use client";

import { useCallback, useState } from "react";
import { formatBytes } from "@/lib/format";
import { getPdfPageCount } from "@/lib/pdf/getPageCount";
import { signPdfPages, type SignPdfConfig } from "@/lib/pdf/signPdf";
import { saveBlob } from "@/lib/saveBlob";
import { useLocale } from "@/hooks/useLocale";
import type { GridPosition } from "@/lib/imageCanvas";

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50MB

export function useSignPdf() {
  const locale = useLocale();
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileBytes, setFileBytes] = useState<ArrayBuffer | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [selectedPages, setSelectedPages] = useState<number[]>([]);
  const [previewPageIndex, setPreviewPageIndex] = useState(0);
  const [position, setPosition] = useState<GridPosition>("bottom-right");
  const [customPosition, setCustomPosition] = useState<{ x: number; y: number } | null>(
    null
  );
  const [scalePercent, setScalePercent] = useState(25);
  const [signatureFile, setSignatureFile] = useState<File | null>(null);
  const [status, setStatus] = useState<
    "idle" | "loading" | "ready" | "exporting" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isAllPagesSelected = pageCount > 0 && selectedPages.length === pageCount;

  const loadFile = useCallback(
    async (files: File[]) => {
      const file = files[0];
      if (!file) return;

      setErrorMessage(null);
      setFileBytes(null);
      setStatus("loading");
      setFileName(file.name);

      if (file.size > MAX_FILE_SIZE_BYTES) {
        setStatus("error");
        setErrorMessage(
          locale === "en"
            ? `File exceeds the ${formatBytes(MAX_FILE_SIZE_BYTES)} limit.`
            : `File vượt quá giới hạn ${formatBytes(MAX_FILE_SIZE_BYTES)}.`
        );
        return;
      }

      let bytes: ArrayBuffer;
      try {
        bytes = await file.arrayBuffer();
      } catch {
        setStatus("error");
        setErrorMessage(
          locale === "en"
            ? `Couldn't read file "${file.name}".`
            : `Không thể đọc file "${file.name}".`
        );
        return;
      }

      try {
        const count = await getPdfPageCount(bytes, file.name, locale);
        setPageCount(count);
        setSelectedPages([count - 1]); // mặc định ký ở trang cuối — phổ biến nhất với hợp đồng
        setPreviewPageIndex(count - 1);
        setFileBytes(bytes);
        setStatus("ready");
      } catch (error) {
        setStatus("error");
        setErrorMessage(
          error instanceof Error
            ? error.message
            : locale === "en"
              ? `Couldn't read file "${file.name}".`
              : `Không thể đọc file "${file.name}".`
        );
      }
    },
    [locale]
  );

  const clearAll = useCallback(() => {
    setFileName(null);
    setFileBytes(null);
    setPageCount(0);
    setSelectedPages([]);
    setPreviewPageIndex(0);
    setSignatureFile(null);
    setCustomPosition(null);
    setStatus("idle");
    setErrorMessage(null);
  }, []);

  const togglePage = useCallback((index: number) => {
    setSelectedPages((prev) => {
      const isSelected = prev.includes(index);
      if (isSelected) {
        if (prev.length === 1) return prev; // luôn giữ tối thiểu 1 trang
        return prev.filter((p) => p !== index).sort((a, b) => a - b);
      }
      return [...prev, index].sort((a, b) => a - b);
    });
    setPreviewPageIndex(index);
  }, []);

  const setAllPagesSelected = useCallback(
    (all: boolean) => {
      if (all) {
        setSelectedPages(Array.from({ length: pageCount }, (_, i) => i));
      } else {
        setSelectedPages(pageCount > 0 ? [pageCount - 1] : []);
      }
    },
    [pageCount]
  );

  const applyAndDownload = useCallback(async () => {
    if (!fileBytes || !signatureFile || status === "exporting") return;

    setStatus("exporting");
    setErrorMessage(null);
    try {
      const config: SignPdfConfig = {
        position,
        customPosition,
        scalePercent,
        pageIndices: selectedPages,
      };
      const signature = {
        bytes: await signatureFile.arrayBuffer(),
        mimeType: signatureFile.type,
      };
      const blob = await signPdfPages(fileBytes, signature, config, locale);
      const baseName = (fileName ?? "pdf").replace(/\.pdf$/i, "");
      await saveBlob(blob, `${baseName}-signed.pdf`);
      setStatus("ready");
    } catch (error) {
      setStatus("error");
      setErrorMessage(
        error instanceof Error
          ? error.message
          : locale === "en"
            ? "Couldn't add a signature to this PDF file"
            : "Không thể chèn chữ ký vào file PDF này"
      );
    }
  }, [
    fileBytes,
    signatureFile,
    position,
    customPosition,
    scalePercent,
    selectedPages,
    fileName,
    status,
    locale,
  ]);

  return {
    fileName,
    fileBytes,
    pageCount,
    selectedPages,
    togglePage,
    isAllPagesSelected,
    setAllPagesSelected,
    previewPageIndex,
    setPreviewPageIndex,
    position,
    setPosition,
    customPosition,
    setCustomPosition,
    scalePercent,
    setScalePercent,
    signatureFile,
    setSignatureFile,
    status,
    errorMessage,
    loadFile,
    clearAll,
    applyAndDownload,
  };
}
