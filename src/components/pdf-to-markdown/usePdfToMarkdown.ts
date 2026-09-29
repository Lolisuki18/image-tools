"use client";

import { useCallback, useState } from "react";
import { formatBytes } from "@/lib/format";
import { pdfToMarkdown } from "@/lib/pdf/pdfToMarkdown";
import { useLocale } from "@/hooks/useLocale";

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50MB

export function usePdfToMarkdown() {
  const locale = useLocale();
  const [fileName, setFileName] = useState<string | null>(null);
  const [markdown, setMarkdown] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadFile = useCallback(
    async (files: File[]) => {
      const file = files[0];
      if (!file) return;

      setErrorMessage(null);
      setMarkdown("");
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
        const result = await pdfToMarkdown(bytes, file.name, locale);
        setMarkdown(result);
        setStatus("done");
      } catch (error) {
        setStatus("error");
        setErrorMessage(
          error instanceof Error
            ? error.message
            : locale === "en"
              ? `Couldn't extract text from file "${file.name}".`
              : `Không thể trích văn bản từ file "${file.name}".`
        );
      }
    },
    [locale]
  );

  const reset = useCallback(() => {
    setFileName(null);
    setMarkdown("");
    setStatus("idle");
    setErrorMessage(null);
  }, []);

  return { fileName, markdown, status, errorMessage, loadFile, reset };
}
