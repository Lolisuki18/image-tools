"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import JSZip from "jszip";
import { Download, Loader2, RefreshCw, RotateCcw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/hooks/useLocale";
import { useUnsavedWarning } from "@/hooks/useUnsavedWarning";
import { createId, uniqueName } from "@/lib/async";
import { replaceBackground } from "@/lib/imageReplaceBackground";
import {
  backgroundRemovalError,
  removeImageBackground,
} from "@/lib/removeImageBackground";
import { saveBlob } from "@/lib/saveBlob";
import BackgroundPicker, { type Background } from "./BackgroundPicker";

type Result = { blob: Blob; url: string } | { error: string };

const T = {
  vi: {
    done: (done: number, total: number) => `Đã xóa nền ${done}/${total} ảnh`,
    loading: (percent: number) => `Đang tải AI lần đầu: ${percent}%`,
    another: "Chọn ảnh khác",
    waiting: "Đang chờ…",
    processing: "Đang xóa nền…",
    retry: "Thử lại",
    download: "Tải ảnh",
    downloadAll: "Tải tất cả (.zip)",
    failed: "Không tạo được file tải về, vui lòng thử nền khác.",
  },
  en: {
    done: (done: number, total: number) => `${done} of ${total} images done`,
    loading: (percent: number) => `Loading the AI for the first time: ${percent}%`,
    another: "Choose other images",
    waiting: "Waiting…",
    processing: "Removing background…",
    retry: "Retry",
    download: "Download",
    downloadAll: "Download all (.zip)",
    failed: "Couldn't create the download. Please try another background.",
  },
} as const;

type BgRemoveBatchProps = { files: File[]; onReset: () => void };

export default function BgRemoveBatch({ files, onReset }: BgRemoveBatchProps) {
  const locale = useLocale();
  const t = T[locale];
  const [items] = useState(() => files.map((file) => ({ id: createId(), file })));
  const [results, setResults] = useState<Record<string, Result>>({});
  const [progress, setProgress] = useState<number | null>(null);
  const [background, setBackground] = useState<Background>(null);
  const [backgroundUrl, setBackgroundUrl] = useState<string | null>(null);
  const [zipping, setZipping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const urlsRef = useRef<string[]>([]);
  useEffect(() => {
    const urls = urlsRef.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  // Từng ảnh một: AI chiếm nhiều bộ nhớ, chạy song song dễ làm sập tab trên điện thoại.
  const next = items.find((item) => !results[item.id]);
  useEffect(() => {
    if (!next) return;
    let cancelled = false;
    removeImageBackground(next.file, (percent) => {
      if (!cancelled) setProgress(percent);
    })
      .then(
        (blob): Result => {
          const url = URL.createObjectURL(blob);
          urlsRef.current.push(url);
          return { blob, url };
        },
        (err): Result => ({ error: backgroundRemovalError(err, locale) })
      )
      .then((result) => {
        if (!cancelled) setResults((prev) => ({ ...prev, [next.id]: result }));
      });
    return () => {
      cancelled = true;
    };
  }, [next, locale]);

  const finished = items.flatMap(({ id, file }) => {
    const result = results[id];
    return result && "blob" in result ? [{ id, file, blob: result.blob }] : [];
  });
  useUnsavedWarning(!saved && (Boolean(next) || finished.length > 0));

  const changeBackground = useCallback((value: Background) => {
    const url = value instanceof File ? URL.createObjectURL(value) : null;
    if (url) urlsRef.current.push(url);
    setBackgroundUrl(url);
    setBackground(value);
    setError(null);
  }, []);

  const toOutput = async ({ file, blob }: { file: File; blob: Blob }) => {
    const base = file.name.replace(/\.[^/.]+$/, "");
    return background === null
      ? { blob, name: `${base}_no-bg.png` }
      : {
          blob: await replaceBackground(blob, background),
          name: `${base}_new-bg.jpg`,
        };
  };

  const downloadAll = async () => {
    setZipping(true);
    setError(null);
    try {
      const zip = new JSZip();
      const usedNames = new Set<string>();
      for (const item of finished) {
        const output = await toOutput(item);
        zip.file(uniqueName(output.name, usedNames), output.blob);
      }
      await saveBlob(
        await zip.generateAsync({ type: "blob" }),
        "removed-backgrounds.zip"
      );
      if (!next) setSaved(true);
    } catch {
      setError(t.failed);
    } finally {
      setZipping(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p
          role="status"
          className="text-sm font-semibold text-slate-700 dark:text-slate-200"
        >
          {t.done(finished.length, items.length)}
          {next && progress !== null && (
            <span className="ml-2 font-normal text-slate-500">{t.loading(progress)}</span>
          )}
        </p>
        <Button variant="ghost" size="sm" onClick={onReset}>
          <RotateCcw size={14} />
          {t.another}
        </Button>
      </div>

      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 sm:items-end dark:border-slate-800 dark:bg-[#111726]">
        <BackgroundPicker value={background} onChange={changeBackground} />
        <Button disabled={finished.length === 0 || zipping} onClick={downloadAll}>
          {zipping ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <Download size={15} />
          )}
          {t.downloadAll}
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {items.map((item) => {
          const result = results[item.id];
          return (
            <li
              key={item.id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#111726]"
            >
              <div
                className={`flex aspect-square items-center justify-center p-1 ${background === null ? "bg-checkerboard" : ""}`}
                style={
                  typeof background === "string"
                    ? { backgroundColor: background }
                    : backgroundUrl
                      ? { background: `center / cover url("${backgroundUrl}")` }
                      : undefined
                }
              >
                {result && "url" in result ? (
                  // eslint-disable-next-line @next/next/no-img-element -- blob URL preview
                  <img
                    src={result.url}
                    alt={item.file.name}
                    className="max-h-full max-w-full"
                  />
                ) : (
                  <p className="flex flex-col items-center gap-2 rounded-lg bg-white/90 px-3 py-2 text-center text-xs text-slate-600">
                    {result ? (
                      <>
                        <TriangleAlert size={16} className="text-red-500" />
                        {result.error}
                      </>
                    ) : item === next ? (
                      <>
                        <Loader2 size={16} className="animate-spin text-primary" />
                        {t.processing}
                      </>
                    ) : (
                      t.waiting
                    )}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 px-3 py-2">
                <span
                  className="min-w-0 flex-1 truncate text-xs text-slate-600 dark:text-slate-300"
                  title={item.file.name}
                >
                  {item.file.name}
                </span>
                {result && "blob" in result && (
                  <button
                    type="button"
                    aria-label={`${t.download}: ${item.file.name}`}
                    title={t.download}
                    onClick={() =>
                      toOutput({ file: item.file, blob: result.blob })
                        .then((output) => saveBlob(output.blob, output.name))
                        .catch(() => setError(t.failed))
                    }
                    className="text-primary hover:text-primary-dark"
                  >
                    <Download size={15} />
                  </button>
                )}
                {result && "error" in result && (
                  <button
                    type="button"
                    aria-label={`${t.retry}: ${item.file.name}`}
                    title={t.retry}
                    onClick={() =>
                      setResults((prev) => {
                        const rest = { ...prev };
                        delete rest[item.id];
                        return rest;
                      })
                    }
                    className="text-primary hover:text-primary-dark"
                  >
                    <RefreshCw size={15} />
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
