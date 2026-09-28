"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { closeDrawable, getDrawableSize, loadDrawable } from "@/lib/imageLoader";
import { useLocale } from "@/hooks/useLocale";
import type { OcrLang, OcrStatus } from "./types";

// Type tối giản, tự khai báo — cố tình KHÔNG import type từ "tesseract.js"
// (kể cả type-only) để không có bất kỳ tham chiếu tĩnh nào tới package này
// ngoài dynamic import() bên trong getWorker(). Xem next.config.ts để biết
// thêm về rủi ro build liên quan tới package này.
type OcrWorker = {
  recognize: (image: HTMLCanvasElement) => Promise<{ data: { text: string } }>;
  terminate: () => Promise<unknown>;
};

type ProgressLog = { status: string; progress: number };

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

// URL tuyệt đối (không phải relative path) — tránh Next.js resolve sai
// đường dẫn khi tool được truy cập từ ngữ cảnh route khác nhau.
function tesseractAssetUrl(path: string) {
  return `${window.location.origin}/tesseract/${path}`;
}

export function useOcr() {
  const locale = useLocale();
  const [status, setStatus] = useState<OcrStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");
  const [resultText, setResultText] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const workerRef = useRef<{ worker: OcrWorker; lang: OcrLang } | null>(null);
  // Chặn kết quả cũ ghi đè nếu người dùng tải ảnh mới trong lúc ảnh trước
  // đang được quét.
  const tokenRef = useRef(0);

  const getWorker = useCallback(async (lang: OcrLang) => {
    if (workerRef.current && workerRef.current.lang === lang) {
      return workerRef.current.worker;
    }

    // Đổi ngôn ngữ (hoặc lần gọi đầu tiên) → dọn worker cũ trước khi tạo
    // worker mới. Worker WASM (đặc biệt bản nạp cả 2 ngôn ngữ) có thể tốn
    // 100-200MB RAM, nên không để nhiều worker tồn tại song song nếu người
    // dùng đổi ngôn ngữ liên tục.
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
        setProgress(Math.round(log.progress * 100));
        const statusLabel = locale === "en" ? STATUS_LABEL_EN : STATUS_LABEL_VI;
        setProgressLabel(statusLabel[log.status] ?? log.status);
      },
    })) as unknown as OcrWorker;

    workerRef.current = { worker, lang };
    return worker;
  }, [locale]);

  const recognize = useCallback(
    async (file: File, lang: OcrLang) => {
      const token = ++tokenRef.current;
      setStatus("loading-model");
      setErrorMessage(null);
      setResultText("");
      setProgress(0);
      setProgressLabel(locale === "en" ? "Preparing..." : "Đang chuẩn bị...");

      let drawable: Awaited<ReturnType<typeof loadDrawable>> | null = null;
      try {
        drawable = await loadDrawable(file);
        if (token !== tokenRef.current) return;

        const { width, height } = getDrawableSize(drawable);
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          throw new Error(
            locale === "en"
              ? "The browser doesn't support processing this image (it may be too large)"
              : "Trình duyệt không hỗ trợ xử lý ảnh này (có thể ảnh quá lớn)"
          );
        }
        // Chuyển xám + tăng tương phản trước khi OCR — tesseract.js khá nhạy
        // với chất lượng ảnh đầu vào, bước này cải thiện độ chính xác với
        // ảnh mờ/độ phân giải thấp mà không cần thêm dependency.
        ctx.filter = "grayscale(1) contrast(1.4) brightness(1.05)";
        ctx.drawImage(drawable, 0, 0);
        closeDrawable(drawable);
        drawable = null;

        const worker = await getWorker(lang);
        if (token !== tokenRef.current) return;

        setStatus("recognizing");
        const { data } = await worker.recognize(canvas);
        if (token !== tokenRef.current) return;

        setResultText(data.text.trim());
        setStatus("done");
      } catch (error) {
        if (token !== tokenRef.current) return;
        setStatus("error");
        setErrorMessage(
          error instanceof Error
            ? error.message
            : locale === "en"
              ? "Couldn't recognize any text in this image"
              : "Không thể nhận diện chữ trong ảnh này"
        );
      } finally {
        if (drawable) closeDrawable(drawable);
      }
    },
    [getWorker, locale]
  );

  const reset = useCallback(() => {
    tokenRef.current += 1;
    setStatus("idle");
    setResultText("");
    setErrorMessage(null);
    setProgress(0);
  }, []);

  useEffect(() => {
    return () => {
      workerRef.current?.worker.terminate();
    };
  }, []);

  return { status, progress, progressLabel, resultText, errorMessage, recognize, reset };
}
