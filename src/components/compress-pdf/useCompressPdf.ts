"use client";

import { useCarriedState } from "@/lib/carriedState";
import { useCallback, useEffect, useRef, useState } from "react";
import { formatBytes } from "@/lib/format";
import { compressPdfByRasterizing, type CompressPdfLevel } from "@/lib/pdf/compress";
import { compressPdfKeepingText } from "@/lib/pdf/compressKeepText";
import { saveBlob } from "@/lib/saveBlob";
import { useLocale } from "@/hooks/useLocale";

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50MB

export type CompressPdfMode = "keep-text" | "rasterize";

export type CompressPdfResult = {
  blob: Blob;
  size: number;
  /** Chỉ có ở chế độ giữ chữ: số ảnh tìm thấy / đã nén lại. */
  images?: { found: number; replaced: number };
  /** Không nhỏ hơn bản gốc nên trả lại nguyên bản gốc (tải về không bao giờ tệ hơn). */
  unchanged?: boolean;
};

export function useCompressPdf() {
  const locale = useLocale();
  const [file, setFile] = useState<{
    name: string;
    size: number;
    bytes: ArrayBuffer;
  } | null>(null);
  const [level, setLevelState] = useCarriedState<CompressPdfLevel>(
    "compress-pdf.level",
    "balanced"
  );
  const [mode, setModeState] = useCarriedState<CompressPdfMode>(
    "compress-pdf.mode",
    "keep-text"
  );
  const [status, setStatus] = useState<
    "idle" | "loading" | "ready" | "compressing" | "error"
  >("idle");
  const [progress, setProgress] = useState<{ processed: number; total: number } | null>(
    null
  );
  const [result, setResult] = useState<CompressPdfResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Hủy tác vụ đang chạy khi rời trang.
  useEffect(() => () => abortRef.current?.abort(), []);

  const loadFile = useCallback(
    async (files: File[]) => {
      const picked = files[0];
      if (!picked) return;

      abortRef.current?.abort();
      setErrorMessage(null);
      setResult(null);
      setProgress(null);
      setStatus("loading");

      if (picked.size > MAX_FILE_SIZE_BYTES) {
        setFile(null);
        setStatus("error");
        setErrorMessage(
          locale === "en"
            ? `File exceeds the ${formatBytes(MAX_FILE_SIZE_BYTES)} limit.`
            : `File vượt quá giới hạn ${formatBytes(MAX_FILE_SIZE_BYTES)}.`
        );
        return;
      }

      try {
        const bytes = await picked.arrayBuffer();
        setFile({ name: picked.name, size: picked.size, bytes });
        setStatus("ready");
      } catch {
        setFile(null);
        setStatus("error");
        setErrorMessage(
          locale === "en"
            ? `Couldn't read file "${picked.name}".`
            : `Không thể đọc file "${picked.name}".`
        );
      }
    },
    [locale]
  );

  const clearAll = useCallback(() => {
    abortRef.current?.abort();
    setFile(null);
    setResult(null);
    setProgress(null);
    setErrorMessage(null);
    setStatus("idle");
  }, []);

  const setLevel = useCallback(
    (next: CompressPdfLevel) => {
      setLevelState(next);
      setResult(null); // Kết quả cũ thuộc mức nén khác.
    },
    [setLevelState]
  );

  const setMode = useCallback(
    (next: CompressPdfMode) => {
      setModeState(next);
      setResult(null);
    },
    [setModeState]
  );

  const compress = useCallback(async () => {
    if (!file || status === "compressing") return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus("compressing");
    setErrorMessage(null);
    setResult(null);
    setProgress({ processed: 0, total: 0 });
    try {
      const onProgress = (processed: number, total: number) =>
        setProgress({ processed, total });
      let next: CompressPdfResult;
      if (mode === "keep-text") {
        const { blob, stats } = await compressPdfKeepingText(file.bytes, level, {
          signal: controller.signal,
          onProgress,
        });
        const images = { found: stats.imagesFound, replaced: stats.imagesReplaced };
        next =
          blob.size >= file.size
            ? {
                blob: new Blob([file.bytes], { type: "application/pdf" }),
                size: file.size,
                images,
                unchanged: true,
              }
            : { blob, size: blob.size, images };
      } else {
        const blob = await compressPdfByRasterizing(file.bytes, file.name, level, {
          signal: controller.signal,
          onProgress,
          locale,
        });
        next = { blob, size: blob.size };
      }
      if (controller.signal.aborted) return;
      setResult(next);
      setStatus("ready");
    } catch (error) {
      if (controller.signal.aborted) return;
      setStatus("error");
      setErrorMessage(
        error instanceof Error
          ? error.message
          : locale === "en"
            ? "Couldn't compress this PDF file"
            : "Không thể nén file PDF này"
      );
    }
  }, [file, level, mode, status, locale]);

  const download = useCallback(async () => {
    if (!file || !result) return;
    const baseName = file.name.replace(/\.pdf$/i, "");
    await saveBlob(result.blob, `${baseName}-compressed.pdf`);
  }, [file, result]);

  return {
    file,
    level,
    setLevel,
    mode,
    setMode,
    status,
    progress,
    result,
    errorMessage,
    loadFile,
    clearAll,
    compress,
    download,
  };
}
