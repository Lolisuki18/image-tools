"use client";

import { Check, Copy, Download, RotateCcw, TriangleAlert } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import { Button } from "@/components/ui/Button";
import { formatBytes } from "@/lib/format";
import { buildHtmlSnippet } from "@/lib/favicon";
import { useCopyToClipboard } from "@/lib/useCopyToClipboard";
import { useLocale } from "@/hooks/useLocale";
import { useFaviconGenerator, type FaviconFit } from "./useFaviconGenerator";

const SNIPPET = buildHtmlSnippet();

const FITS: { value: FaviconFit; vi: string; en: string }[] = [
  { value: "cover", vi: "Cắt vừa khung", en: "Crop to fill" },
  { value: "contain", vi: "Giữ nguyên toàn ảnh", en: "Fit whole image" },
];

export default function FaviconTool() {
  const locale = useLocale();
  const { copiedValue, copy } = useCopyToClipboard();
  const {
    file,
    options,
    setOptions,
    items,
    status,
    errorMessage,
    loadFile,
    clearAll,
    downloadPackage,
  } = useFaviconGenerator();

  const t = (vi: string, en: string) => (locale === "en" ? en : vi);

  return (
    <div className="space-y-4">
      {!file && status !== "loading" && <UploadZone onFilesSelected={loadFile} />}

      {status === "loading" && (
        <div className="shimmer flex h-24 items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 text-sm text-slate-500">
          {t("Đang xử lý ảnh…", "Processing image…")}
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
        >
          <TriangleAlert size={15} className="shrink-0" />
          {errorMessage}
        </div>
      )}

      {file && (
        <>
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-[#111726]">
            <span
              className="min-w-0 flex-1 truncate text-sm text-slate-600 dark:text-slate-300"
              title={file.name}
            >
              {file.name}
            </span>
            <Button variant="ghost" size="sm" onClick={clearAll}>
              <RotateCcw size={14} />
              {t("Chọn ảnh khác", "Choose another image")}
            </Button>
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111726]">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {t("Cách đặt ảnh vào khung vuông", "How to fit the image in a square")}
              </p>
              <div className="flex gap-2">
                {FITS.map((fit) => (
                  <button
                    key={fit.value}
                    type="button"
                    aria-pressed={options.fit === fit.value}
                    onClick={() => setOptions({ fit: fit.value })}
                    className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-all ${
                      options.fit === fit.value
                        ? "bg-primary text-white shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                    }`}
                  >
                    {fit[locale]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="favicon-radius"
                className="flex items-center justify-between text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                <span>{t("Bo góc", "Corner radius")}</span>
                <span className="font-mono text-xs text-slate-500">
                  {options.radiusPercent}%
                </span>
              </label>
              <input
                id="favicon-radius"
                type="range"
                min={0}
                max={50}
                value={options.radiusPercent}
                onChange={(e) => setOptions({ radiusPercent: Number(e.target.value) })}
                className="w-full accent-primary"
              />
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t("0% = vuông, 50% = tròn", "0% = square, 50% = circle")}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor="favicon-bg-toggle"
                className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                <input
                  id="favicon-bg-toggle"
                  type="checkbox"
                  checked={options.background !== null}
                  onChange={(e) =>
                    setOptions({ background: e.target.checked ? "#ffffff" : null })
                  }
                  className="h-4 w-4 accent-primary"
                />
                {t("Thêm màu nền", "Add background color")}
              </label>
              {options.background !== null && (
                <input
                  type="color"
                  aria-label={t("Màu nền", "Background color")}
                  value={options.background}
                  onChange={(e) => setOptions({ background: e.target.value })}
                  className="h-8 w-10 cursor-pointer rounded-lg border border-slate-300 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-900"
                />
              )}
              {options.background === null && (
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {t("Đang để nền trong suốt", "Transparent background")}
                </span>
              )}
            </div>
          </div>

          {items.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111726]">
              <p className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                {t("Xem trước", "Preview")}
              </p>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {items.map((item) => (
                  <li
                    key={item.spec.fileName}
                    className="flex flex-col items-center gap-2 rounded-xl border border-slate-100 bg-[conic-gradient(#f1f5f9_25%,#fff_0_50%,#f1f5f9_0_75%,#fff_0)] bg-[length:16px_16px] p-3 dark:border-slate-800 dark:bg-none dark:bg-slate-900"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.url}
                      alt={`${item.spec.size}×${item.spec.size}`}
                      width={Math.min(item.spec.size, 96)}
                      height={Math.min(item.spec.size, 96)}

                      style={{
                        imageRendering: item.spec.size <= 48 ? "pixelated" : "auto",
                      }}
                    />
                    <span className="text-center text-[11px] leading-tight text-slate-600 dark:text-slate-400">
                      {item.spec.size}×{item.spec.size}
                      <br />
                      {formatBytes(item.blob.size)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              variant="primary"
              size="md"
              disabled={status !== "ready"}
              onClick={downloadPackage}
              className="flex-1 justify-center gap-1.5"
            >
              <Download size={16} />
              {t("Tải gói favicon (.zip)", "Download favicon pack (.zip)")}
            </Button>
          </div>

          <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111726]">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {t("Dán đoạn này vào <head>", "Paste this into <head>")}
              </p>
              <Button variant="secondary" size="sm" onClick={() => copy(SNIPPET)}>
                {copiedValue === SNIPPET ? <Check size={14} /> : <Copy size={14} />}
                {copiedValue === SNIPPET ? t("Đã chép", "Copied") : t("Chép", "Copy")}
              </Button>
            </div>
            <pre className="overflow-x-auto rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 dark:bg-slate-900 dark:text-slate-300">
              {SNIPPET}
            </pre>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t(
                "Đặt các file trong gói vào thư mục gốc của website (cùng cấp với trang chủ).",
                "Place the files from the pack in your website's root folder."
              )}
            </p>
          </div>
        </>
      )}
    </div>
  );
}
