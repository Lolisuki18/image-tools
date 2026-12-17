"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Download,
  Loader2,
  RefreshCw,
  Sparkles,
  TriangleAlert,
  Info,
} from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import BeforeAfterSlider from "@/components/ui/BeforeAfterSlider";
import { formatBytes } from "@/lib/format";
import { FORMAT_EXTENSION } from "@/lib/imageConversion";
import { resolveImageFormat } from "@/lib/imageCanvas";
import { saveBlob } from "@/lib/saveBlob";
import { upscaleImage, type UpscaleResult } from "@/lib/imageUpscale";
import { useLocale } from "@/hooks/useLocale";

function withSuffix(name: string, suffix: string, ext: string) {
  const dotIndex = name.lastIndexOf(".");
  const base = dotIndex >= 0 ? name.slice(0, dotIndex) : name;
  return `${base}${suffix}.${ext}`;
}

export default function UpscaleImageTool() {
  const locale = useLocale();
  const [file, setFile] = useState<File | null>(null);
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "processing" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<UpscaleResult | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (imgSrc) URL.revokeObjectURL(imgSrc);
    };
  }, [imgSrc]);
  useEffect(() => {
    return () => {
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [resultUrl]);

  const reset = useCallback(() => {
    setFile(null);
    setImgSrc((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setStatus("idle");
    setErrorMessage(null);
    setResult(null);
    setResultUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, []);

  const handleFilesSelected = useCallback(
    (files: File[]) => {
      const [selected] = files;
      if (!selected) return;
      reset();
      setFile(selected);
      setImgSrc(URL.createObjectURL(selected));
    },
    [reset]
  );

  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const startedAtRef = useRef(0);
  const [etaSeconds, setEtaSeconds] = useState<number | null>(null);

  const cancelUpscale = useCallback(() => abortRef.current?.abort(), []);

  useEffect(() => () => abortRef.current?.abort(), []);

  const handleUpscale = useCallback(async () => {
    if (!file) return;
    const controller = new AbortController();
    abortRef.current = controller;
    startedAtRef.current = performance.now();
    setStatus("processing");
    setErrorMessage(null);
    setEtaSeconds(null);
    try {
      setProgress(null);
      const upscaled = await upscaleImage(file, locale, {
        signal: controller.signal,
        onProgress: (done, total) => {
          setProgress({ done, total });
          // Ước tính từ tốc độ các ô đã xong; cần ít nhất 1 ô để có số liệu.
          if (done > 0 && done < total) {
            const perTile = (performance.now() - startedAtRef.current) / done;
            setEtaSeconds(Math.max(1, Math.round((perTile * (total - done)) / 1000)));
          } else {
            setEtaSeconds(null);
          }
        },
      });
      setResult(upscaled);
      setResultUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return URL.createObjectURL(upscaled.blob);
      });
      setStatus("idle");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        setStatus("idle");
        setProgress(null);
        return;
      }
      setStatus("error");
      setErrorMessage(
        error instanceof Error
          ? error.message
          : locale === "en"
            ? "Couldn't process this image"
            : "Không thể xử lý ảnh này"
      );
    }
  }, [file, locale]);

  if (!file || !imgSrc) {
    return <UploadZone onFilesSelected={handleFilesSelected} />;
  }

  const outputFormat = resolveImageFormat(file.type);
  const outputExt = FORMAT_EXTENSION[outputFormat];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-[#111726]">
        <p className="min-w-0 flex-1 truncate text-sm font-medium text-slate-600 dark:text-slate-300">
          {file.name}
        </p>
        <Button
          variant="ghost"
          size="sm"
          onClick={reset}
          disabled={status === "processing"}
        >
          <RefreshCw size={14} />
          {locale === "en" ? "Choose another image" : "Chọn ảnh khác"}
        </Button>
      </div>

      {!result && (
        <div className="space-y-2 rounded-xl bg-blue-50 px-4 py-3 text-xs text-blue-800 dark:bg-blue-950/40 dark:text-blue-300">
          <div className="flex items-start gap-2.5">
            <Info size={15} className="mt-0.5 shrink-0" />
            {locale === "en"
              ? "Works best on small/blurry images (old photos, screenshots, heavily compressed images). Already-large photos won't benefit much from a 4× AI upscale."
              : "Hiệu quả nhất với ảnh nhỏ/mờ (ảnh cũ, ảnh chụp màn hình, ảnh nén quá nhiều). Ảnh gốc đã lớn sẵn sẽ không hưởng lợi nhiều từ việc phóng to 4 lần bằng AI."}
          </div>
          <p className="pl-[23px] text-blue-700/80 dark:text-blue-300/70">
            {locale === "en"
              ? 'Note: since the preview below is scaled to fit your screen, the result will look sharper rather than visibly "bigger" — the downloaded file is the one with 4× more actual pixels.'
              : 'Lưu ý: ảnh xem thử bên dưới bị co vừa màn hình nên sẽ trông "nét hơn" chứ không thấy "to ra" ngay — file tải về mới thực sự có độ phân giải gấp 4 lần.'}
          </p>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-checkerboard dark:border-slate-800">
        {result && resultUrl ? (
          <BeforeAfterSlider
            beforeUrl={imgSrc}
            afterUrl={resultUrl}
            beforeLabel={locale === "en" ? "Original" : "Gốc"}
            afterLabel={locale === "en" ? "AI Enhanced" : "Đã xử lý AI"}
            checkerboardAfter={false}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- blob URL preview cục bộ
          <img src={imgSrc} alt="" className="block max-h-[60vh] w-full object-contain" />
        )}
      </div>

      {result && (
        <div className="space-y-1 rounded-xl bg-emerald-50 px-4 py-3 text-xs text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300">
          <p className="font-semibold">
            {locale === "en" ? "Actual file resolution: " : "Độ phân giải file thật: "}
            {result.inputWidth}×{result.inputHeight} → {result.outputWidth}×
            {result.outputHeight}{" "}
            {locale === "en"
              ? "pixels (4×, not just visually sharper)"
              : "pixel (gấp 4 lần, không chỉ nét hơn trên màn hình)"}
          </p>
          {result.wasDownscaled && (
            <p>
              {locale === "en"
                ? "The original was larger than the processing limit, so it was downscaled before the 4× AI upscale."
                : "Ảnh gốc lớn hơn giới hạn xử lý nên đã được thu nhỏ trước khi phóng to 4 lần bằng AI."}
            </p>
          )}
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
          <TriangleAlert size={15} className="shrink-0" />
          {errorMessage}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111726]">
        {!result ? (
          <>
            <Button
              variant="primary"
              size="lg"
              onClick={handleUpscale}
              disabled={status === "processing"}
              className="w-full justify-center"
            >
              {status === "processing" ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  {progress && progress.total > 1
                    ? locale === "en"
                      ? `Processing with AI... part ${Math.min(progress.done + 1, progress.total)}/${progress.total}`
                      : `Đang xử lý bằng AI... phần ${Math.min(progress.done + 1, progress.total)}/${progress.total}`
                    : locale === "en"
                      ? "Processing with AI..."
                      : "Đang xử lý bằng AI..."}
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  {locale === "en"
                    ? "Sharpen & upscale 4× with AI"
                    : "Làm nét & tăng 4 lần độ phân giải"}
                </>
              )}
            </Button>
            {status === "processing" && progress && progress.total > 1 && (
              <div className="mt-3 space-y-1.5">
                <ProgressBar value={Math.round((progress.done / progress.total) * 100)} />
                <p className="text-center text-xs text-slate-500 dark:text-slate-400">
                  {etaSeconds !== null &&
                    (locale === "en"
                      ? `About ${etaSeconds}s left`
                      : `Còn khoảng ${etaSeconds} giây`)}
                </p>
              </div>
            )}
            {status === "processing" && (
              <div className="mt-2 flex justify-center">
                <Button variant="ghost" size="sm" onClick={cancelUpscale}>
                  {locale === "en" ? "Cancel" : "Hủy"}
                </Button>
              </div>
            )}
            {status === "processing" && (
              <p className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
                {locale === "en"
                  ? "This can take a while depending on your device — please don't close this tab."
                  : "Quá trình này có thể mất một lúc tùy thiết bị — vui lòng không đóng tab trình duyệt."}
              </p>
            )}
          </>
        ) : (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {locale === "en" ? "File size:" : "Dung lượng:"}{" "}
              <span className="font-medium text-slate-800 dark:text-slate-200">
                {formatBytes(result.blob.size)}
              </span>
            </p>
            <button
              type="button"
              onClick={() =>
                saveBlob(result.blob, withSuffix(file.name, "-4x", outputExt))
              }
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-primary to-primary-dark px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:shadow-md hover:shadow-primary/20 active:scale-95"
            >
              <Download size={15} />
              {locale === "en" ? "Download" : "Tải về"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
