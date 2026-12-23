"use client";

import { useCarriedState } from "@/lib/carriedState";
import { useCallback, useState } from "react";
import { formatBytes } from "@/lib/format";
import { loadPdfDocument, renderPageThumbnail } from "@/lib/pdf/thumbnail";
import { cropPdfPages } from "@/lib/pdf/crop";
import { saveBlob } from "@/lib/saveBlob";
import { useLocale } from "@/hooks/useLocale";
import type { RectPx } from "./types";

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50MB
const PREVIEW_MAX_DIMENSION = 700;

export type PreviewSize = { width: number; height: number };

export function useCropPdf() {
  const locale = useLocale();
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileBytes, setFileBytes] = useState<ArrayBuffer | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewSize, setPreviewSize] = useState<PreviewSize | null>(null);
  const [rect, setRect] = useCarriedState<RectPx | null>("crop-pdf.rect", null);
  const [status, setStatus] = useState<
    "idle" | "loading" | "ready" | "cropping" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadFile = useCallback(
    async (files: File[]) => {
      const file = files[0];
      if (!file) return;

      setErrorMessage(null);
      setPreviewUrl(null);
      setPreviewSize(null);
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
        const loaded = await loadPdfDocument(bytes, file.name, locale);
        try {
          const { dataUrl } = await renderPageThumbnail(
            loaded.doc,
            1,
            0,
            PREVIEW_MAX_DIMENSION
          );
          setPageCount(loaded.doc.numPages);
          setFileBytes(bytes);
          setPreviewUrl(dataUrl);
          setStatus("ready");
        } finally {
          await loaded.destroy();
        }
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
    setPreviewUrl(null);
    setPreviewSize(null);
    setRect(null);
    setStatus("idle");
    setErrorMessage(null);
  }, [setRect]);

  const cropAndDownload = useCallback(async () => {
    if (!fileBytes || !rect || !previewSize || status === "cropping") return;

    setStatus("cropping");
    setErrorMessage(null);
    try {
      const blob = await cropPdfPages(fileBytes, {
        xFrac: rect.x / previewSize.width,
        yFracFromTop: rect.y / previewSize.height,
        widthFrac: rect.width / previewSize.width,
        heightFrac: rect.height / previewSize.height,
      });
      const baseName = (fileName ?? "pdf").replace(/\.pdf$/i, "");
      await saveBlob(blob, `${baseName}-cropped.pdf`);
      setStatus("ready");
    } catch (error) {
      setStatus("error");
      setErrorMessage(
        error instanceof Error
          ? error.message
          : locale === "en"
            ? "Couldn't crop this PDF file"
            : "Không thể cắt file PDF này"
      );
    }
  }, [fileBytes, rect, previewSize, fileName, status, locale]);

  return {
    fileName,
    pageCount,
    previewUrl,
    previewSize,
    setPreviewSize,
    rect,
    setRect,
    status,
    errorMessage,
    loadFile,
    clearAll,
    cropAndDownload,
  };
}
