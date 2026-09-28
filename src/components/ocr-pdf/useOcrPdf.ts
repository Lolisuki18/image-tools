"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { formatBytes } from "@/lib/format";
import { loadPdfDocument } from "@/lib/pdf/thumbnail";
import { rasterPdfPageForOcr, buildSearchablePdf, type PageOcrResult } from "@/lib/pdf/ocrPdf";
import { saveBlob } from "@/lib/saveBlob";
import { useLocale } from "@/hooks/useLocale";
import type { OcrLang } from "@/components/ocr/types";

// Type tối giản, tự khai báo — cùng lý do với useOcr.ts: không import type
// tĩnh từ "tesseract.js", chỉ dynamic import() bên trong. Khác useOcr.ts:
// cần thêm bbox từng từ để biết vị trí, phục vụ nhúng text ẩn. tesseract.js
// v5+ không còn trả `data.words` phẳng — words nằm lồng trong
// `data.blocks[].paragraphs[].lines[].words[]`, và `blocks` mặc định là
// `null` trừ khi truyền output option `{ blocks: true }` cho recognize().
type OcrWord = { text: string; bbox: { x0: number; y0: number; x1: number; y1: number } };
type OcrPdfWorker = {
  recognize: (
    image: HTMLCanvasElement,
    options?: Record<string, never>,
    output?: { blocks: boolean }
  ) => Promise<{
    data: {
      blocks:
        | { paragraphs: { lines: { words: OcrWord[] }[] }[] }[]
        | null;
    };
  }>;
  terminate: () => Promise<unknown>;
};

function flattenWords(blocks: { paragraphs: { lines: { words: OcrWord[] }[] }[] }[] | null): OcrWord[] {
  if (!blocks) return [];
  const words: OcrWord[] = [];
  for (const block of blocks) {
    for (const paragraph of block.paragraphs) {
      for (const line of paragraph.lines) {
        words.push(...line.words);
      }
    }
  }
  return words;
}

type ProgressLog = { status: string; progress: number };

const MAX_FILE_SIZE_BYTES = 30 * 1024 * 1024; // 30MB — thấp hơn các tool khác vì mỗi trang raster + OCR khá nặng
const MAX_OCR_PAGES = 30;

const STATUS_LABEL_VI: Record<string, string> = {
  "loading tesseract core": "Đang tải engine nhận diện...",
  "loading language traineddata": "Đang tải dữ liệu ngôn ngữ...",
  "initializing tesseract": "Đang khởi tạo...",
  "recognizing text": "Đang nhận diện chữ...",
};

const STATUS_LABEL_EN: Record<string, string> = {
  "loading tesseract core": "Loading recognition engine...",
  "loading language traineddata": "Loading language data...",
  "initializing tesseract": "Initializing...",
  "recognizing text": "Recognizing text...",
};

function tesseractAssetUrl(path: string) {
  return `${window.location.origin}/tesseract/${path}`;
}

export function useOcrPdf() {
  const locale = useLocale();
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileBytes, setFileBytes] = useState<ArrayBuffer | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [status, setStatus] = useState<"idle" | "loading" | "processing" | "done" | "error">("idle");
  const [progress, setProgress] = useState<{ processed: number; total: number } | null>(null);
  const [progressLabel, setProgressLabel] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const workerRef = useRef<{ worker: OcrPdfWorker; lang: OcrLang } | null>(null);
  const tokenRef = useRef(0);

  useEffect(() => {
    return () => {
      workerRef.current?.worker.terminate();
    };
  }, []);

  const getWorker = useCallback(async (lang: OcrLang) => {
    if (workerRef.current && workerRef.current.lang === lang) {
      return workerRef.current.worker;
    }
    if (workerRef.current) {
      await workerRef.current.worker.terminate();
      workerRef.current = null;
    }

    const { createWorker } = await import("tesseract.js");
    const worker = (await createWorker(lang, undefined, {
      workerPath: tesseractAssetUrl("worker.min.js"),
      corePath: tesseractAssetUrl("core"),
      langPath: tesseractAssetUrl("lang-data"),
      logger: (log: ProgressLog) => {
        const statusLabel = locale === "en" ? STATUS_LABEL_EN : STATUS_LABEL_VI;
        setProgressLabel(statusLabel[log.status] ?? log.status);
      },
    })) as unknown as OcrPdfWorker;

    workerRef.current = { worker, lang };
    return worker;
  }, [locale]);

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
        const loaded = await loadPdfDocument(bytes, file.name, locale);
        try {
          if (loaded.doc.numPages > MAX_OCR_PAGES) {
            setStatus("error");
            setErrorMessage(
              locale === "en"
                ? `The file has ${loaded.doc.numPages} pages, exceeding the ${MAX_OCR_PAGES}-page limit for OCR.`
                : `File có ${loaded.doc.numPages} trang, vượt quá giới hạn ${MAX_OCR_PAGES} trang cho OCR.`
            );
            return;
          }
          setPageCount(loaded.doc.numPages);
          setFileBytes(bytes);
          setStatus("idle");
        } finally {
          await loaded.destroy();
        }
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
    tokenRef.current += 1;
    setFileName(null);
    setFileBytes(null);
    setPageCount(0);
    setStatus("idle");
    setProgress(null);
    setProgressLabel("");
    setErrorMessage(null);
  }, []);

  const runOcrAndDownload = useCallback(
    async (lang: OcrLang) => {
      if (!fileBytes || status === "processing") return;
      const token = ++tokenRef.current;

      setStatus("processing");
      setErrorMessage(null);
      setProgress({ processed: 0, total: pageCount });
      setProgressLabel(locale === "en" ? "Preparing..." : "Đang chuẩn bị...");

      try {
        const worker = await getWorker(lang);
        if (token !== tokenRef.current) return;

        const loaded = await loadPdfDocument(fileBytes, fileName ?? "pdf", locale);
        const pagesWords: PageOcrResult[] = [];
        try {
          for (let i = 1; i <= loaded.doc.numPages; i++) {
            if (token !== tokenRef.current) return;
            const page = await loaded.doc.getPage(i);
            const { canvas, scale } = await rasterPdfPageForOcr(page);
            if (token !== tokenRef.current) return;

            const { data } = await worker.recognize(canvas, {}, { blocks: true });
            if (token !== tokenRef.current) return;

            pagesWords.push({
              pageIndex: i - 1,
              scale,
              words: flattenWords(data.blocks).map((w) => ({
                text: w.text,
                x0: w.bbox.x0,
                y0: w.bbox.y0,
                x1: w.bbox.x1,
                y1: w.bbox.y1,
              })),
            });
            setProgress({ processed: i, total: loaded.doc.numPages });
          }
        } finally {
          await loaded.destroy();
        }

        if (token !== tokenRef.current) return;
        setProgressLabel(locale === "en" ? "Embedding text layer..." : "Đang nhúng lớp văn bản...");
        const blob = await buildSearchablePdf(fileBytes, pagesWords, locale);
        if (token !== tokenRef.current) return;

        const baseName = (fileName ?? "pdf").replace(/\.pdf$/i, "");
        await saveBlob(blob, `${baseName}-ocr.pdf`);
        setStatus("done");
      } catch (error) {
        if (token !== tokenRef.current) return;
        setStatus("error");
        setErrorMessage(
          error instanceof Error
            ? error.message
            : locale === "en"
              ? "Couldn't run OCR on this PDF file"
              : "Không thể chạy OCR trên file PDF này"
        );
      } finally {
        if (token === tokenRef.current) setProgress(null);
      }
    },
    [fileBytes, fileName, pageCount, status, locale, getWorker]
  );

  return {
    fileName,
    pageCount,
    status,
    progress,
    progressLabel,
    errorMessage,
    loadFile,
    clearAll,
    runOcrAndDownload,
  };
}
