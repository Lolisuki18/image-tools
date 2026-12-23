"use client";

import { useCarriedState } from "@/lib/carriedState";
import { useCallback, useState } from "react";
import { formatBytes } from "@/lib/format";
import { getPdfPageCount } from "@/lib/pdf/getPageCount";
import { compositeWatermarkToPdf, type WatermarkPdfConfig } from "@/lib/pdf/watermarkPdf";
import { saveBlob } from "@/lib/saveBlob";
import { useLocale } from "@/hooks/useLocale";

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50MB

export function useWatermarkPdf() {
  const locale = useLocale();
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileBytes, setFileBytes] = useState<ArrayBuffer | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [logoFile, setLogoFile] = useCarriedState<File | null>(
    "watermark-pdf.logoFile",
    null
  );
  const [config, setConfig] = useCarriedState<WatermarkPdfConfig>(
    "watermark-pdf.config",
    {
      mode: "text",
      position: "bottom-right",
      opacity: 50,
      text: "© Your Brand",
      color: "#94a3b8",
      fontSizePercent: 4,
    }
  );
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
    setLogoFile(null);
    setStatus("idle");
    setErrorMessage(null);
  }, [setLogoFile]);

  const applyAndDownload = useCallback(async () => {
    if (!fileBytes || status === "exporting") return;
    if (config.mode === "logo" && !logoFile) return;

    setStatus("exporting");
    setErrorMessage(null);
    try {
      const logo =
        config.mode === "logo" && logoFile
          ? { bytes: await logoFile.arrayBuffer(), mimeType: logoFile.type }
          : null;
      const blob = await compositeWatermarkToPdf(fileBytes, config, logo, locale);
      const baseName = (fileName ?? "pdf").replace(/\.pdf$/i, "");
      await saveBlob(blob, `${baseName}-watermarked.pdf`);
      setStatus("ready");
    } catch (error) {
      setStatus("error");
      setErrorMessage(
        error instanceof Error
          ? error.message
          : locale === "en"
            ? "Couldn't add a watermark to this PDF file"
            : "Không thể đóng dấu lên file PDF này"
      );
    }
  }, [fileBytes, config, logoFile, fileName, status, locale]);

  return {
    fileName,
    pageCount,
    logoFile,
    setLogoFile,
    config,
    setConfig,
    status,
    errorMessage,
    loadFile,
    clearAll,
    applyAndDownload,
  };
}
