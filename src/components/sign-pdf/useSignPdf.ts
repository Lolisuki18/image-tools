"use client";

import { useCallback, useState } from "react";
import { formatBytes } from "@/lib/format";
import { getPdfPageCount } from "@/lib/pdf/getPageCount";
import { signPdfPage, type SignPdfConfig } from "@/lib/pdf/signPdf";
import { saveBlob } from "@/lib/saveBlob";
import { useLocale } from "@/hooks/useLocale";
import type { GridPosition } from "@/lib/imageCanvas";

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50MB

export function useSignPdf() {
  const locale = useLocale();
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileBytes, setFileBytes] = useState<ArrayBuffer | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [pageIndex, setPageIndex] = useState(0);
  const [position, setPosition] = useState<GridPosition>("bottom-right");
  const [scalePercent, setScalePercent] = useState(25);
  const [signatureFile, setSignatureFile] = useState<File | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "exporting" | "error">("idle");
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
          locale === "en" ? `Couldn't read file "${file.name}".` : `Không thể đọc file "${file.name}".`
        );
        return;
      }

      try {
        const count = await getPdfPageCount(bytes, file.name, locale);
        setPageCount(count);
        setPageIndex(count - 1); // mặc định ký ở trang cuối — phổ biến nhất với hợp đồng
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
    setPageIndex(0);
    setSignatureFile(null);
    setStatus("idle");
    setErrorMessage(null);
  }, []);

  const applyAndDownload = useCallback(async () => {
    if (!fileBytes || !signatureFile || status === "exporting") return;

    setStatus("exporting");
    setErrorMessage(null);
    try {
      const config: SignPdfConfig = { position, scalePercent, pageIndex };
      const signature = { bytes: await signatureFile.arrayBuffer(), mimeType: signatureFile.type };
      const blob = await signPdfPage(fileBytes, signature, config, locale);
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
  }, [fileBytes, signatureFile, position, scalePercent, pageIndex, fileName, status, locale]);

  return {
    fileName,
    pageCount,
    pageIndex,
    setPageIndex,
    position,
    setPosition,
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
