"use client";

import { readCarried, useCarriedState, useCarry } from "@/lib/carriedState";
import { createId } from "@/lib/async";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import JSZip from "jszip";
import { formatBytes } from "@/lib/format";
import {
  loadPdfDocument,
  renderPageThumbnail,
  type LoadedPdfDocument,
} from "@/lib/pdf/thumbnail";
import { renderPageForExport, type PdfExportFormat } from "@/lib/pdf/renderPageForExport";
import { saveBlob } from "@/lib/saveBlob";
import { useLocale } from "@/hooks/useLocale";
import type { PdfToImagePageItem } from "./types";

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50MB

const MAX_EXPORT_PAGES = 60;
const THUMBNAIL_MAX_DIMENSION = 400;

function yieldToBrowser() {
  return new Promise<void>((resolve) => setTimeout(resolve, 0));
}

export function usePdfToImages() {
  const locale = useLocale();
  const [fileName, setFileName] = useState<string | null>(null);
  const [pages, setPages] = useState<PdfToImagePageItem[]>([]);
  const [rejectionError, setRejectionError] = useState<string | null>(null);
  const [exportFormat, setExportFormat] = useCarriedState<PdfExportFormat>(
    "pdf-to-img.exportFormat",
    "jpeg"
  );
  const [exportState, setExportState] = useState<"idle" | "exporting" | "error">("idle");
  const [exportErrorMessage, setExportErrorMessage] = useState<string | null>(null);
  const [exportProgress, setExportProgress] = useState<{
    processed: number;
    total: number;
  } | null>(null);

  const pagesRef = useRef<PdfToImagePageItem[]>([]);
  useEffect(() => {
    pagesRef.current = pages;
  }, [pages]);
  const removedIdsRef = useRef<Set<string>>(new Set());

  const carriedPages = useRef(readCarried<number[] | null>("pdf-to-img.pages", null));
  const pageNumbers = useMemo(() => pages.map((p) => p.pageNumber), [pages]);
  useCarry("pdf-to-img.pages", pages.length > 0 ? pageNumbers : undefined);

  const docRef = useRef<LoadedPdfDocument | null>(null);

  useEffect(() => {
    return () => {
      docRef.current?.destroy();
    };
  }, []);

  const loadFile = useCallback(
    async (files: File[]) => {
      setRejectionError(
        files.length > 1
          ? locale === "en"
            ? "Only 1 PDF file is processed at a time — the other files were skipped."
            : "Chỉ xử lý 1 file PDF mỗi lần — các file khác đã bị bỏ qua."
          : null
      );
      const file = files[0];
      if (!file) return;

      if (file.size > MAX_FILE_SIZE_BYTES) {
        setRejectionError(
          locale === "en"
            ? `File exceeds the ${formatBytes(MAX_FILE_SIZE_BYTES)} limit.`
            : `File vượt quá giới hạn ${formatBytes(MAX_FILE_SIZE_BYTES)}.`
        );
        return;
      }

      // Thay thế file trước đó (nếu có).
      pagesRef.current.forEach((p) => removedIdsRef.current.add(p.id));
      await docRef.current?.destroy();
      docRef.current = null;
      setPages([]);
      setExportState("idle");
      setExportErrorMessage(null);
      setFileName(file.name);

      let bytes: ArrayBuffer;
      try {
        bytes = await file.arrayBuffer();
      } catch {
        setRejectionError(
          locale === "en"
            ? `Couldn't read file "${file.name}".`
            : `Không thể đọc file "${file.name}".`
        );
        return;
      }

      let loaded: LoadedPdfDocument;
      try {
        loaded = await loadPdfDocument(bytes, file.name, locale);
      } catch (error) {
        setRejectionError(
          error instanceof Error
            ? error.message
            : locale === "en"
              ? `Couldn't read file "${file.name}".`
              : `Không thể đọc file "${file.name}".`
        );
        return;
      }

      if (loaded.doc.numPages > MAX_EXPORT_PAGES) {
        await loaded.destroy();
        setRejectionError(
          locale === "en"
            ? `The file has ${loaded.doc.numPages} pages, exceeding the ${MAX_EXPORT_PAGES}-page limit.`
            : `File có ${loaded.doc.numPages} trang, vượt quá giới hạn ${MAX_EXPORT_PAGES} trang.`
        );
        return;
      }

      docRef.current = loaded;
      removedIdsRef.current = new Set();
      const keep =
        carriedPages.current ??
        Array.from({ length: loaded.doc.numPages }, (_, i) => i + 1);
      carriedPages.current = null;
      const newPages: PdfToImagePageItem[] = keep.map((pageNumber) => ({
        id: createId(),
        pageNumber,
        status: "loading",
      }));
      setPages(newPages);
      pagesRef.current = newPages;

      for (const item of newPages) {
        if (removedIdsRef.current.has(item.id)) continue;
        try {
          const { dataUrl } = await renderPageThumbnail(
            loaded.doc,
            item.pageNumber,
            0,
            THUMBNAIL_MAX_DIMENSION
          );
          if (removedIdsRef.current.has(item.id)) continue;
          setPages((prev) =>
            prev.map((p) =>
              p.id === item.id ? { ...p, status: "ready", thumbnailUrl: dataUrl } : p
            )
          );
        } catch (error) {
          if (removedIdsRef.current.has(item.id)) continue;
          setPages((prev) =>
            prev.map((p) =>
              p.id === item.id
                ? {
                    ...p,
                    status: "error",
                    errorMessage:
                      error instanceof Error
                        ? error.message
                        : locale === "en"
                          ? "Error rendering the page"
                          : "Lỗi khi hiển thị trang",
                  }
                : p
            )
          );
        }
      }
    },
    [locale]
  );

  const removePage = useCallback((id: string) => {
    removedIdsRef.current.add(id);
    setPages((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const clearAll = useCallback(async () => {
    pagesRef.current.forEach((p) => removedIdsRef.current.add(p.id));
    await docRef.current?.destroy();
    docRef.current = null;
    setPages([]);
    setFileName(null);
    setRejectionError(null);
    setExportState("idle");
    setExportErrorMessage(null);
  }, []);

  const stats = useMemo(() => {
    const totalPages = pages.length;
    const readyPages = pages.filter((p) => p.status === "ready").length;
    const erroredPages = pages.filter((p) => p.status === "error").length;
    const processing = pages.some((p) => p.status === "loading");
    return { totalPages, readyPages, erroredPages, processing };
  }, [pages]);

  const exportAndDownload = useCallback(async () => {
    if (stats.processing || pages.length === 0 || !docRef.current) return;

    const doc = docRef.current.doc;
    const remaining = pages.filter((p) => p.status !== "error");
    if (remaining.length === 0) return;

    setExportState("exporting");
    setExportErrorMessage(null);
    setExportProgress({ processed: 0, total: remaining.length });

    const ext = exportFormat === "jpeg" ? "jpg" : "png";
    const baseName = (fileName ?? "pdf").replace(/\.pdf$/i, "");

    try {
      const results: { pageNumber: number; blob: Blob }[] = [];
      for (const p of remaining) {
        const blob = await renderPageForExport(doc, p.pageNumber, exportFormat);
        results.push({ pageNumber: p.pageNumber, blob });
        setExportProgress({ processed: results.length, total: remaining.length });
        await yieldToBrowser();
      }

      if (results.length === 1) {
        await saveBlob(
          results[0].blob,
          `${baseName}-page-${results[0].pageNumber}.${ext}`
        );
      } else {
        const zip = new JSZip();
        results.forEach(({ pageNumber, blob }) => {
          zip.file(`page-${String(pageNumber).padStart(3, "0")}.${ext}`, blob);
        });
        const zipBlob = await zip.generateAsync({ type: "blob" });
        await saveBlob(zipBlob, "pdf-to-images.zip");
      }
      setExportState("idle");
    } catch (error) {
      setExportState("error");
      setExportErrorMessage(
        error instanceof Error
          ? error.message
          : locale === "en"
            ? "Couldn't export images from this PDF file"
            : "Không thể xuất ảnh từ file PDF này"
      );
    } finally {
      setExportProgress(null);
    }
  }, [pages, exportFormat, fileName, stats.processing, locale]);

  return {
    fileName,
    pages,
    stats,
    rejectionError,
    dismissRejectionError: () => setRejectionError(null),
    exportFormat,
    setExportFormat,
    exportState,
    exportErrorMessage,
    exportProgress,
    loadFile,
    removePage,
    clearAll,
    exportAndDownload,
  };
}
