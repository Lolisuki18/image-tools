"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { formatBytes } from "@/lib/format";
import { getPdfPageCount } from "@/lib/pdf/getPageCount";
import { loadPdfDocument, renderPageThumbnail } from "@/lib/pdf/thumbnail";
import { mergePdfPages } from "@/lib/pdf/merge";
import { saveBlob } from "@/lib/saveBlob";
import { useLocale } from "@/hooks/useLocale";
import type { PdfPageItem, PdfRotation, PdfSourceFile } from "./types";

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// Giới hạn an toàn — có thể điều chỉnh nếu cần.
const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50MB / file
const MAX_TOTAL_PAGES = 200; // tổng số trang trên toàn bộ lưới
const THUMBNAIL_MAX_DIMENSION = 400;

export function usePdfMerger() {
  const locale = useLocale();
  const [sources, setSources] = useState<PdfSourceFile[]>([]);
  const [pages, setPages] = useState<PdfPageItem[]>([]);
  const [rejectionError, setRejectionError] = useState<string | null>(null);
  const [mergeState, setMergeState] = useState<"idle" | "merging" | "error">("idle");
  const [mergeErrorMessage, setMergeErrorMessage] = useState<string | null>(null);

  const pagesRef = useRef<PdfPageItem[]>([]);
  useEffect(() => {
    pagesRef.current = pages;
  }, [pages]);
  // Tracks page ids removed via removePage/clearAll, checked synchronously
  // inside async render-completion callbacks — never a positive existence
  // check against pagesRef, which can lag one render behind a just-added
  // page (the exact regression fixed earlier in the compress/convert tools).
  const removedIdsRef = useRef<Set<string>>(new Set());

  const renderThumbnailsForSource = useCallback(
    async (source: PdfSourceFile, pageItems: PdfPageItem[]) => {
      try {
        const { doc, destroy } = await loadPdfDocument(source.fileBytes, source.file.name, locale);
        try {
          for (const item of pageItems) {
            if (removedIdsRef.current.has(item.id)) continue;
            try {
              const { dataUrl, originalRotation } = await renderPageThumbnail(
                doc,
                item.sourcePageIndex + 1,
                item.rotation,
                THUMBNAIL_MAX_DIMENSION
              );
              if (removedIdsRef.current.has(item.id)) continue;
              setPages((prev) =>
                prev.map((p) =>
                  p.id === item.id
                    ? { ...p, status: "ready", thumbnailUrl: dataUrl, originalRotation }
                    : p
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
          await destroy();
        }
      } catch (error) {
        // Toàn bộ file lỗi (hiếm gặp vì đã validate ở addFiles) — đánh dấu
        // lỗi cho mọi trang thuộc file này thay vì để kẹt ở "loading".
        const message =
          error instanceof Error
            ? error.message
            : locale === "en"
              ? "Couldn't read this PDF file"
              : "Không thể đọc file PDF này";
        const failedIds = new Set(pageItems.map((item) => item.id));
        setPages((prev) =>
          prev.map((p) =>
            failedIds.has(p.id) && !removedIdsRef.current.has(p.id)
              ? { ...p, status: "error", errorMessage: message }
              : p
          )
        );
      }
    },
    [locale]
  );

  const addFiles = useCallback(
    async (files: File[]) => {
      setRejectionError(null);
      const toRender: { source: PdfSourceFile; pageItems: PdfPageItem[] }[] = [];

      for (const file of files) {
        if (file.size > MAX_FILE_SIZE_BYTES) {
          setRejectionError(
            locale === "en"
              ? `File "${file.name}" exceeds the ${formatBytes(MAX_FILE_SIZE_BYTES)} limit.`
              : `File "${file.name}" vượt quá giới hạn ${formatBytes(MAX_FILE_SIZE_BYTES)}.`
          );
          continue;
        }

        let fileBytes: ArrayBuffer;
        try {
          fileBytes = await file.arrayBuffer();
        } catch {
          setRejectionError(
            locale === "en" ? `Couldn't read file "${file.name}".` : `Không thể đọc file "${file.name}".`
          );
          continue;
        }

        let pageCount: number;
        try {
          pageCount = await getPdfPageCount(fileBytes, file.name, locale);
        } catch (error) {
          setRejectionError(
            error instanceof Error
              ? error.message
              : locale === "en"
                ? `Couldn't read file "${file.name}".`
                : `Không thể đọc file "${file.name}".`
          );
          continue;
        }

        if (pagesRef.current.length + pageCount > MAX_TOTAL_PAGES) {
          setRejectionError(
            locale === "en"
              ? `Adding file "${file.name}" (${pageCount} pages) would exceed the ${MAX_TOTAL_PAGES}-page total limit.`
              : `Thêm file "${file.name}" (${pageCount} trang) sẽ vượt quá giới hạn ${MAX_TOTAL_PAGES} trang tổng cộng.`
          );
          continue;
        }

        const sourceId = createId();
        const source: PdfSourceFile = { sourceId, file, fileBytes, pageCount };
        const pageItems: PdfPageItem[] = Array.from({ length: pageCount }, (_, i) => ({
          id: createId(),
          sourceId,
          sourceFileName: file.name,
          sourcePageIndex: i,
          originalRotation: 0,
          rotation: 0,
          status: "loading",
        }));

        setSources((prev) => [...prev, source]);
        setPages((prev) => [...prev, ...pageItems]);
        pagesRef.current = [...pagesRef.current, ...pageItems];
        toRender.push({ source, pageItems });
      }

      // Render tuần tự theo từng file (không song song) để giới hạn bộ nhớ
      // đỉnh khi người dùng tải nhiều file lớn cùng lúc.
      for (const { source, pageItems } of toRender) {
        await renderThumbnailsForSource(source, pageItems);
      }
    },
    [renderThumbnailsForSource, locale]
  );

  const removePage = useCallback((id: string) => {
    removedIdsRef.current.add(id);
    const removedPage = pagesRef.current.find((p) => p.id === id);
    setPages((prev) => prev.filter((p) => p.id !== id));
    if (removedPage) {
      const stillReferenced = pagesRef.current.some(
        (p) => p.id !== id && p.sourceId === removedPage.sourceId
      );
      if (!stillReferenced) {
        setSources((prev) => prev.filter((s) => s.sourceId !== removedPage.sourceId));
      }
    }
  }, []);

  const rotatePage = useCallback((id: string) => {
    setPages((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, rotation: (((p.rotation + 90) % 360) as PdfRotation) } : p
      )
    );
  }, []);

  const movePage = useCallback((id: string, direction: "left" | "right") => {
    setPages((prev) => {
      const idx = prev.findIndex((p) => p.id === id);
      if (idx === -1) return prev;
      const targetIdx = direction === "left" ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const next = [...prev];
      [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
      return next;
    });
  }, []);

  const clearAll = useCallback(() => {
    pagesRef.current.forEach((p) => removedIdsRef.current.add(p.id));
    setPages([]);
    setSources([]);
    setRejectionError(null);
    setMergeState("idle");
    setMergeErrorMessage(null);
  }, []);

  const stats = useMemo(() => {
    const totalPages = pages.length;
    const readyPages = pages.filter((p) => p.status === "ready").length;
    const erroredPages = pages.filter((p) => p.status === "error").length;
    const processing = pages.some((p) => p.status === "loading");
    const totalSizeBytes = sources.reduce((sum, s) => sum + s.file.size, 0);
    return { totalPages, readyPages, erroredPages, processing, totalSizeBytes };
  }, [pages, sources]);

  const mergeAndDownload = useCallback(async () => {
    if (stats.processing || pages.length === 0) return;

    setMergeState("merging");
    setMergeErrorMessage(null);
    try {
      const mergeSources = sources.map((s) => ({ sourceId: s.sourceId, fileBytes: s.fileBytes }));
      const pageSpecs = pages
        .filter((p) => p.status !== "error")
        .map((p) => ({
          sourceId: p.sourceId,
          sourcePageIndex: p.sourcePageIndex,
          rotation: (p.originalRotation + p.rotation) % 360,
        }));

      const blob = await mergePdfPages(mergeSources, pageSpecs);
      await saveBlob(blob, "merge-pdf.pdf");
      setMergeState("idle");
    } catch (error) {
      setMergeState("error");
      setMergeErrorMessage(
        error instanceof Error
          ? error.message
          : locale === "en"
            ? "Couldn't merge these PDF files"
            : "Không thể ghép các file PDF này"
      );
    }
  }, [pages, sources, stats.processing, locale]);

  return {
    pages,
    stats,
    rejectionError,
    dismissRejectionError: () => setRejectionError(null),
    mergeState,
    mergeErrorMessage,
    addFiles,
    removePage,
    rotatePage,
    movePage,
    clearAll,
    mergeAndDownload,
  };
}
