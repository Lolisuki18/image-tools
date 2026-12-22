"use client";

import { useCarriedState } from "@/lib/carriedState";
import { useCallback, useState } from "react";
import { formatBytes } from "@/lib/format";
import { getPdfPageCount } from "@/lib/pdf/getPageCount";
import { addPageNumbers, type PageNumberConfig } from "@/lib/pdf/pageNumbers";
import { saveBlob } from "@/lib/saveBlob";
import { useLocale } from "@/hooks/useLocale";

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50MB

export function usePageNumbersPdf() {
  const locale = useLocale();
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileBytes, setFileBytes] = useState<ArrayBuffer | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [config, setConfig] = useCarriedState<PageNumberConfig>("page-numbers.config", {
    position: "bottom-center",
    startAt: 1,
    format: "number",
  });
  const [status, setStatus] = useState<
    "idle" | "loading" | "ready" | "exporting" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
    setStatus("idle");
    setErrorMessage(null);
  }, []);

  const applyAndDownload = useCallback(async () => {
    if (!fileBytes || status === "exporting") return;

    setStatus("exporting");
    setErrorMessage(null);
    try {
      const blob = await addPageNumbers(fileBytes, config, locale);
      const baseName = (fileName ?? "pdf").replace(/\.pdf$/i, "");
      await saveBlob(blob, `${baseName}-numbered.pdf`);
      setStatus("ready");
    } catch (error) {
      setStatus("error");
      setErrorMessage(
        error instanceof Error
          ? error.message
          : locale === "en"
            ? "Couldn't add page numbers to this PDF file"
            : "Không thể đánh số trang cho file PDF này"
      );
    }
  }, [fileBytes, config, fileName, status, locale]);

  return {
    fileName,
    pageCount,
    config,
    setConfig,
    status,
    errorMessage,
    loadFile,
    clearAll,
    applyAndDownload,
  };
}
