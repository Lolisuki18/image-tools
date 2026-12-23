"use client";

import { createId } from "@/lib/async";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import JSZip from "jszip";
import { formatBytes } from "@/lib/format";
import { loadPdfDocument, renderPageThumbnail } from "@/lib/pdf/thumbnail";
import { extractPdfPages, splitPdfIntoSinglePages } from "@/lib/pdf/split";
import { saveBlob } from "@/lib/saveBlob";
import { readCarried, useCarry } from "@/lib/carriedState";
import { useLocale } from "@/hooks/useLocale";
import type { SplitPdfPageItem } from "./types";

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50MB
const MAX_PAGES = 200;
const THUMBNAIL_MAX_DIMENSION = 400;

export function useSplitPdf() {
  const locale = useLocale();
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileBytes, setFileBytes] = useState<ArrayBuffer | null>(null);
  const [pages, setPages] = useState<SplitPdfPageItem[]>([]);
  const [rejectionError, setRejectionError] = useState<string | null>(null);
  const [exportState, setExportState] = useState<"idle" | "exporting" | "error">("idle");
  const [exportErrorMessage, setExportErrorMessage] = useState<string | null>(null);

  const pagesRef = useRef<SplitPdfPageItem[]>([]);
  useEffect(() => {
    pagesRef.current = pages;
  }, [pages]);
  const removedIdsRef = useRef<Set<string>>(new Set());

  const carriedSelection = useRef(readCarried<number[] | null>("split.selected", null));
  const selection = useMemo(
    () => pages.filter((p) => p.selected).map((p) => p.pageIndex),
    [pages]
  );
  useCarry("split.selected", pages.length > 0 ? selection : undefined);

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

      pagesRef.current.forEach((p) => removedIdsRef.current.add(p.id));
      setPages([]);
      setExportState("idle");
      setExportErrorMessage(null);
      setFileName(file.name);
      setFileBytes(null);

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

      let loaded: Awaited<ReturnType<typeof loadPdfDocument>>;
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

      if (loaded.doc.numPages > MAX_PAGES) {
        await loaded.destroy();
        setRejectionError(
          locale === "en"
            ? `The file has ${loaded.doc.numPages} pages, exceeding the ${MAX_PAGES}-page limit.`
            : `File có ${loaded.doc.numPages} trang, vượt quá giới hạn ${MAX_PAGES} trang.`
        );
        return;
      }

      setFileBytes(bytes);
      removedIdsRef.current = new Set();
      const restore = carriedSelection.current;
      carriedSelection.current = null;
      const newPages: SplitPdfPageItem[] = Array.from(
        { length: loaded.doc.numPages },
        (_, i) => ({
          id: createId(),
          pageIndex: i,
          status: "loading",
          selected: restore?.includes(i) ?? true,
        })
      );
      setPages(newPages);
      pagesRef.current = newPages;

      try {
        for (const item of newPages) {
          if (removedIdsRef.current.has(item.id)) continue;
          try {
            const { dataUrl } = await renderPageThumbnail(
              loaded.doc,
              item.pageIndex + 1,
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
      } finally {
        await loaded.destroy();
      }
    },
    [locale]
  );

  const togglePage = useCallback((id: string) => {
    setPages((prev) =>
      prev.map((p) => (p.id === id ? { ...p, selected: !p.selected } : p))
    );
  }, []);

  const selectAll = useCallback((selected: boolean) => {
    setPages((prev) => prev.map((p) => ({ ...p, selected })));
  }, []);

  const clearAll = useCallback(() => {
    pagesRef.current.forEach((p) => removedIdsRef.current.add(p.id));
    setPages([]);
    setFileName(null);
    setFileBytes(null);
    setRejectionError(null);
    setExportState("idle");
    setExportErrorMessage(null);
  }, []);

  const stats = useMemo(() => {
    const totalPages = pages.length;
    const readyPages = pages.filter((p) => p.status === "ready").length;
    const selectedPages = pages.filter((p) => p.selected && p.status !== "error").length;
    const processing = pages.some((p) => p.status === "loading");
    return { totalPages, readyPages, selectedPages, processing };
  }, [pages]);

  const extractSelected = useCallback(async () => {
    if (!fileBytes || stats.processing) return;
    const indices = pages
      .filter((p) => p.selected && p.status !== "error")
      .map((p) => p.pageIndex);
    if (indices.length === 0) return;

    setExportState("exporting");
    setExportErrorMessage(null);
    try {
      const blob = await extractPdfPages(fileBytes, indices);
      const baseName = (fileName ?? "pdf").replace(/\.pdf$/i, "");
      await saveBlob(blob, `${baseName}-selected-pages.pdf`);
      setExportState("idle");
    } catch (error) {
      setExportState("error");
      setExportErrorMessage(
        error instanceof Error
          ? error.message
          : locale === "en"
            ? "Couldn't extract pages from this PDF file"
            : "Không thể tách trang từ file PDF này"
      );
    }
  }, [fileBytes, pages, fileName, stats.processing, locale]);

  const splitEachSelected = useCallback(async () => {
    if (!fileBytes || stats.processing) return;
    const indices = pages
      .filter((p) => p.selected && p.status !== "error")
      .map((p) => p.pageIndex);
    if (indices.length === 0) return;

    setExportState("exporting");
    setExportErrorMessage(null);
    try {
      const results = await splitPdfIntoSinglePages(fileBytes, indices);
      const baseName = (fileName ?? "pdf").replace(/\.pdf$/i, "");
      if (results.length === 1) {
        await saveBlob(results[0].blob, `${baseName}-page-${results[0].pageNumber}.pdf`);
      } else {
        const zip = new JSZip();
        results.forEach(({ pageNumber, blob }) => {
          zip.file(`page-${String(pageNumber).padStart(3, "0")}.pdf`, blob);
        });
        const zipBlob = await zip.generateAsync({ type: "blob" });
        await saveBlob(zipBlob, "split-pdf.zip");
      }
      setExportState("idle");
    } catch (error) {
      setExportState("error");
      setExportErrorMessage(
        error instanceof Error
          ? error.message
          : locale === "en"
            ? "Couldn't split this PDF file"
            : "Không thể tách file PDF này"
      );
    }
  }, [fileBytes, pages, fileName, stats.processing, locale]);

  return {
    fileName,
    pages,
    stats,
    rejectionError,
    dismissRejectionError: () => setRejectionError(null),
    exportState,
    exportErrorMessage,
    loadFile,
    togglePage,
    selectAll,
    clearAll,
    extractSelected,
    splitEachSelected,
  };
}
