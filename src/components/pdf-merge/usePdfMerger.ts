"use client";

import { createId } from "@/lib/async";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { formatBytes } from "@/lib/format";
import { getPdfPageCount } from "@/lib/pdf/getPageCount";
import { loadPdfDocument, renderPageThumbnail } from "@/lib/pdf/thumbnail";
import { mergePdfPages } from "@/lib/pdf/merge";
import { saveBlob } from "@/lib/saveBlob";
import { readCarried, useCarry } from "@/lib/carriedState";
import { useUnsavedWarning } from "@/hooks/useUnsavedWarning";
import { useLocale } from "@/hooks/useLocale";
import type { PdfPageItem, PdfRotation, PdfSourceFile } from "./types";

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024;
const MAX_TOTAL_PAGES = 200;
const THUMBNAIL_MAX_DIMENSION = 400;

type CarriedPage = { fileIndex: number; pageIndex: number; rotation: PdfRotation };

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
  const removedIdsRef = useRef<Set<string>>(new Set());

  // Thứ tự, góc xoay và trang đã bỏ, để dựng lại sau khi đổi ngôn ngữ hoặc mở bản nháp.
  const fileCountRef = useRef(0);
  const carriedPages = useRef(readCarried<CarriedPage[] | null>("merge.pages", null));
  const pageChoices = useMemo(
    () =>
      pages.map(({ sourceId, sourcePageIndex, rotation }) => ({
        fileIndex:
          sources.find((source) => source.sourceId === sourceId)?.fileIndex ?? -1,
        pageIndex: sourcePageIndex,
        rotation,
      })),
    [pages, sources]
  );
  useCarry("merge.pages", pages.length > 0 ? pageChoices : undefined);
  const [arranged, setArranged] = useState(false);
  useUnsavedWarning(arranged && pages.length > 0);

  const renderThumbnailsForSource = useCallback(
    async (source: PdfSourceFile, pageItems: PdfPageItem[]) => {
      try {
        const { doc, destroy } = await loadPdfDocument(
          source.fileBytes,
          source.file.name,
          locale
        );
        try {
          for (const item of pageItems) {
            if (removedIdsRef.current.has(item.id)) continue;
            try {
              const { dataUrl, originalRotation } = await renderPageThumbnail(
                doc,
                item.sourcePageIndex + 1,
                0, // góc người dùng xoay được áp bằng CSS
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
      const restore = carriedPages.current;
      carriedPages.current = null;

      for (const file of files) {
        const fileIndex = fileCountRef.current++;
        if (restore && !restore.some((page) => page.fileIndex === fileIndex)) continue;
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
            locale === "en"
              ? `Couldn't read file "${file.name}".`
              : `Không thể đọc file "${file.name}".`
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
        const source: PdfSourceFile = { sourceId, file, fileIndex, fileBytes, pageCount };
        const choices: CarriedPage[] =
          restore?.filter((page) => page.fileIndex === fileIndex) ??
          Array.from({ length: pageCount }, (_, pageIndex) => ({
            fileIndex,
            pageIndex,
            rotation: 0,
          }));
        const pageItems: PdfPageItem[] = choices.map(({ pageIndex, rotation }) => ({
          id: createId(),
          sourceId,
          sourceFileName: file.name,
          sourcePageIndex: pageIndex,
          originalRotation: 0,
          rotation,
          status: "loading",
        }));

        setSources((prev) => [...prev, source]);
        setPages((prev) => [...prev, ...pageItems]);
        pagesRef.current = [...pagesRef.current, ...pageItems];
        toRender.push({ source, pageItems });
      }

      if (restore) {
        const rank = new Map<string, number>();
        for (const { source, pageItems } of toRender)
          for (const item of pageItems)
            rank.set(
              item.id,
              restore.findIndex(
                (page) =>
                  page.fileIndex === source.fileIndex &&
                  page.pageIndex === item.sourcePageIndex
              )
            );
        setPages((prev) =>
          [...prev].sort((a, b) => (rank.get(a.id) ?? 0) - (rank.get(b.id) ?? 0))
        );
        setArranged(true);
      }

      for (const { source, pageItems } of toRender) {
        await renderThumbnailsForSource(source, pageItems);
      }
    },
    [renderThumbnailsForSource, locale]
  );

  const removePage = useCallback((id: string) => {
    setArranged(true);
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
    setArranged(true);
    setPages((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, rotation: ((p.rotation + 90) % 360) as PdfRotation } : p
      )
    );
  }, []);

  const movePage = useCallback((id: string, direction: "left" | "right") => {
    setArranged(true);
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
    setArranged(false);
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
      const mergeSources = sources.map((s) => ({
        sourceId: s.sourceId,
        fileBytes: s.fileBytes,
      }));
      const pageSpecs = pages
        .filter((p) => p.status !== "error")
        .map((p) => ({
          sourceId: p.sourceId,
          sourcePageIndex: p.sourcePageIndex,
          rotation: (p.originalRotation + p.rotation) % 360,
        }));

      const blob = await mergePdfPages(mergeSources, pageSpecs);
      await saveBlob(blob, "merge-pdf.pdf");
      setArranged(false);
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
