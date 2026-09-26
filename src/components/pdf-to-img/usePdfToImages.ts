"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import JSZip from "jszip";
import { formatBytes } from "@/lib/format";
import { loadPdfDocument, renderPageThumbnail, type LoadedPdfDocument } from "@/lib/pdf/thumbnail";
import { renderPageForExport, type PdfExportFormat } from "@/lib/pdf/renderPageForExport";
import type { PdfToImagePageItem } from "./types";

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// Giới hạn an toàn — có thể điều chỉnh nếu cần.
const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50MB
// Thấp hơn nhiều so với 200 trang của Ghép PDF: export giữ nhiều Blob độ
// phân giải cao (~0.5-3MB/trang) cùng lúc trước khi zip, cần giới hạn chặt
// hơn để tránh phình bộ nhớ.
const MAX_EXPORT_PAGES = 60;
const THUMBNAIL_MAX_DIMENSION = 400;

// Nhường 1 nhịp cho trình duyệt sau mỗi trang trong vòng lặp export nặng
// (canvas.convertToBlob + sau đó JSZip nén) — tránh cảnh báo "Trang không
// phản hồi" khi xử lý nhiều trang liên tiếp trên main thread.
function yieldToBrowser() {
  return new Promise<void>((resolve) => setTimeout(resolve, 0));
}

export function usePdfToImages() {
  const [fileName, setFileName] = useState<string | null>(null);
  const [pages, setPages] = useState<PdfToImagePageItem[]>([]);
  const [rejectionError, setRejectionError] = useState<string | null>(null);
  const [exportFormat, setExportFormat] = useState<PdfExportFormat>("jpeg");
  const [exportState, setExportState] = useState<"idle" | "exporting" | "error">("idle");
  const [exportErrorMessage, setExportErrorMessage] = useState<string | null>(null);
  const [exportProgress, setExportProgress] = useState<{ processed: number; total: number } | null>(
    null
  );

  const pagesRef = useRef<PdfToImagePageItem[]>([]);
  useEffect(() => {
    pagesRef.current = pages;
  }, [pages]);
  // Cùng kỷ luật với usePdfMerger — check đồng bộ trong callback async render
  // thumbnail, không bao giờ dùng positive check qua pagesRef (lag 1 nhịp).
  const removedIdsRef = useRef<Set<string>>(new Set());
  // Giữ doc đã parse xuyên suốt từ lúc render thumbnail tới lúc export — export
  // dùng lại đúng doc này, không parse lại file.
  const docRef = useRef<LoadedPdfDocument | null>(null);

  useEffect(() => {
    return () => {
      docRef.current?.destroy();
    };
  }, []);

  const loadFile = useCallback(async (files: File[]) => {
    setRejectionError(files.length > 1 ? "Chỉ xử lý 1 file PDF mỗi lần — các file khác đã bị bỏ qua." : null);
    const file = files[0];
    if (!file) return;

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setRejectionError(`File vượt quá giới hạn ${formatBytes(MAX_FILE_SIZE_BYTES)}.`);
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
      setRejectionError(`Không thể đọc file "${file.name}".`);
      return;
    }

    let loaded: LoadedPdfDocument;
    try {
      loaded = await loadPdfDocument(bytes, file.name);
    } catch (error) {
      setRejectionError(error instanceof Error ? error.message : `Không thể đọc file "${file.name}".`);
      return;
    }

    if (loaded.doc.numPages > MAX_EXPORT_PAGES) {
      await loaded.destroy();
      setRejectionError(`File có ${loaded.doc.numPages} trang, vượt quá giới hạn ${MAX_EXPORT_PAGES} trang.`);
      return;
    }

    docRef.current = loaded;
    removedIdsRef.current = new Set();
    const newPages: PdfToImagePageItem[] = Array.from({ length: loaded.doc.numPages }, (_, i) => ({
      id: createId(),
      pageNumber: i + 1,
      status: "loading",
    }));
    setPages(newPages);
    pagesRef.current = newPages;

    for (const item of newPages) {
      if (removedIdsRef.current.has(item.id)) continue;
      try {
        const { dataUrl } = await renderPageThumbnail(loaded.doc, item.pageNumber, 0, THUMBNAIL_MAX_DIMENSION);
        if (removedIdsRef.current.has(item.id)) continue;
        setPages((prev) =>
          prev.map((p) => (p.id === item.id ? { ...p, status: "ready", thumbnailUrl: dataUrl } : p))
        );
      } catch (error) {
        if (removedIdsRef.current.has(item.id)) continue;
        setPages((prev) =>
          prev.map((p) =>
            p.id === item.id
              ? { ...p, status: "error", errorMessage: error instanceof Error ? error.message : "Lỗi khi hiển thị trang" }
              : p
          )
        );
      }
    }
  }, []);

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
        // Nhường 1 nhịp cho trình duyệt kịp vẽ lại ProgressBar và tránh cảnh
        // báo "Trang không phản hồi" khi xử lý nhiều trang liên tiếp.
        await yieldToBrowser();
      }

      if (results.length === 1) {
        const url = URL.createObjectURL(results[0].blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${baseName}-trang-${results[0].pageNumber}.${ext}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } else {
        const zip = new JSZip();
        results.forEach(({ pageNumber, blob }) => {
          zip.file(`trang-${String(pageNumber).padStart(3, "0")}.${ext}`, blob);
        });
        const zipBlob = await zip.generateAsync({ type: "blob" });
        const zipUrl = URL.createObjectURL(zipBlob);
        const link = document.createElement("a");
        link.href = zipUrl;
        link.download = "pdf-sang-anh.zip";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(zipUrl);
      }
      setExportState("idle");
    } catch (error) {
      setExportState("error");
      setExportErrorMessage(error instanceof Error ? error.message : "Không thể xuất ảnh từ file PDF này");
    } finally {
      setExportProgress(null);
    }
  }, [pages, exportFormat, fileName, stats.processing]);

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
