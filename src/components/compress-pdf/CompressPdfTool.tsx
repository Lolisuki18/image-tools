"use client";

import { Download, Loader2, Minimize2, RotateCcw, TriangleAlert } from "lucide-react";
import StickyActions from "@/components/ui/StickyActions";
import UploadZone from "@/components/upload/UploadZone";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { formatBytes } from "@/lib/format";
import { compressionSavedPercent, type CompressPdfLevel } from "@/lib/pdf/compress";
import { useCompressPdf, type CompressPdfMode } from "./useCompressPdf";
import { useLocale } from "@/hooks/useLocale";

const PDF_ACCEPTED_TYPES = ["application/pdf"];
const PDF_ACCEPTED_LABEL = "PDF";

const LEVELS: {
  value: CompressPdfLevel;
  vi: { label: string; desc: string };
  en: { label: string; desc: string };
}[] = [
  {
    value: "light",
    vi: { label: "Nhẹ", desc: "Giữ nét cao" },
    en: { label: "Light", desc: "Keeps it sharp" },
  },
  {
    value: "balanced",
    vi: { label: "Cân bằng", desc: "Khuyên dùng" },
    en: { label: "Balanced", desc: "Recommended" },
  },
  {
    value: "strong",
    vi: { label: "Mạnh", desc: "Nhỏ nhất" },
    en: { label: "Strong", desc: "Smallest" },
  },
];

const MODES: {
  value: CompressPdfMode;
  vi: { label: string; desc: string };
  en: { label: string; desc: string };
}[] = [
  {
    value: "keep-text",
    vi: { label: "Giữ chữ", desc: "Nén lại ảnh nhúng, chữ vẫn chọn được" },
    en: { label: "Keep text", desc: "Recompress embedded images, text stays selectable" },
  },
  {
    value: "rasterize",
    vi: { label: "Chuyển thành ảnh", desc: "Nhỏ nhất cho PDF scan" },
    en: { label: "Convert to images", desc: "Smallest for scanned PDFs" },
  },
];

export default function CompressPdfTool() {
  const locale = useLocale();
  const {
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
  } = useCompressPdf();

  const busy = status === "compressing" || status === "loading";
  const saved = file && result ? compressionSavedPercent(file.size, result.size) : null;
  const percent =
    progress && progress.total > 0
      ? Math.round((progress.processed / progress.total) * 100)
      : 0;

  return (
    <div className="space-y-4">
      {!file && status !== "loading" && (
        <UploadZone
          onFilesSelected={loadFile}
          acceptedTypes={PDF_ACCEPTED_TYPES}
          acceptedLabel={PDF_ACCEPTED_LABEL}
        />
      )}

      {status === "loading" && (
        <div className="shimmer flex h-24 items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 text-sm text-slate-400">
          {locale === "en" ? "Loading PDF…" : "Đang tải PDF…"}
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
              {file.name}{" "}
              <span className="text-slate-400">({formatBytes(file.size)})</span>
            </span>
            <Button variant="ghost" size="sm" onClick={clearAll} disabled={busy}>
              <RotateCcw size={14} />
              {locale === "en" ? "Choose another file" : "Chọn file khác"}
            </Button>
          </div>

          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111726]">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              {locale === "en" ? "Method" : "Cách nén"}
            </p>
            <div className="flex gap-2">
              {MODES.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  disabled={busy}
                  aria-pressed={mode === item.value}
                  onClick={() => setMode(item.value)}
                  className={`flex-1 rounded-lg px-3 py-2 text-center transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                    mode === item.value
                      ? "bg-primary text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  }`}
                >
                  <span className="block text-sm font-medium">{item[locale].label}</span>
                  <span className="block text-xs opacity-80">{item[locale].desc}</span>
                </button>
              ))}
            </div>
            <p className="pt-1 text-sm font-semibold text-slate-700 dark:text-slate-200">
              {locale === "en" ? "Compression level" : "Mức nén"}
            </p>
            <div className="flex gap-2">
              {LEVELS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  disabled={busy}
                  aria-pressed={level === item.value}
                  onClick={() => setLevel(item.value)}
                  className={`flex-1 rounded-lg px-3 py-2 text-center transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                    level === item.value
                      ? "bg-primary text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  }`}
                >
                  <span className="block text-sm font-medium">{item[locale].label}</span>
                  <span className="block text-xs opacity-80">{item[locale].desc}</span>
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {mode === "keep-text"
                ? locale === "en"
                  ? "Only JPEG images inside the PDF are recompressed; text, links and forms are untouched. Works best on PDFs with heavy photos."
                  : "Chỉ nén lại các ảnh JPEG nằm trong PDF; chữ, liên kết, biểu mẫu giữ nguyên. Hiệu quả nhất với PDF có nhiều ảnh nặng."
                : locale === "en"
                  ? "Each page is re-rendered as a JPEG image. Best for scanned/photo PDFs; text will no longer be selectable or searchable."
                  : "Mỗi trang được vẽ lại thành ảnh JPEG. Hiệu quả nhất với PDF scan/ảnh; chữ sẽ không còn chọn hay tìm kiếm được."}
            </p>
          </div>

          {status === "compressing" && (
            <div className="space-y-2">
              <ProgressBar value={percent} />
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {mode === "keep-text"
                  ? locale === "en"
                    ? "Processing image"
                    : "Đang xử lý ảnh"
                  : locale === "en"
                    ? "Processing page"
                    : "Đang xử lý trang"}{" "}
                {Math.min(progress?.processed ?? 0, progress?.total ?? 0)}/
                {progress?.total ?? "…"}
              </p>
            </div>
          )}

          {result && saved !== null && (
            <div
              className={`rounded-2xl border px-4 py-3 text-sm ${
                saved > 0
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
                  : "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300"
              }`}
            >
              <p className="font-semibold">
                {formatBytes(file.size)} → {formatBytes(result.size)}{" "}
                {saved > 0
                  ? `(${locale === "en" ? "saved" : "giảm"} ${saved}%)`
                  : `(+${Math.abs(saved)}%)`}
              </p>
              {result.images && (
                <p className="mt-1 text-xs">
                  {locale === "en"
                    ? `Recompressed ${result.images.replaced} of ${result.images.found} embedded JPEG images.`
                    : `Đã nén lại ${result.images.replaced}/${result.images.found} ảnh JPEG nhúng.`}
                </p>
              )}
              {saved <= 0 && (
                <p className="mt-1 text-xs">
                  {mode === "keep-text"
                    ? locale === "en"
                      ? 'Nothing more could be saved without redrawing pages (images may use another format, or the PDF is mostly text). The original is kept. Try "Convert to images" if you don\'t need selectable text.'
                      : 'Không giảm thêm được nếu không vẽ lại trang (ảnh có thể dùng định dạng khác, hoặc PDF chủ yếu là chữ). Giữ nguyên bản gốc. Hãy thử "Chuyển thành ảnh" nếu không cần chọn chữ.'
                    : locale === "en"
                      ? "The result isn't smaller — this PDF is probably mostly text/vector, which is already compact. Try a stronger level or keep the original."
                      : "Kết quả không nhỏ hơn bản gốc — PDF này có thể chủ yếu là chữ/vector vốn đã gọn. Hãy thử mức nén mạnh hơn hoặc giữ nguyên bản gốc."}
                </p>
              )}
            </div>
          )}

          <StickyActions className="flex flex-col gap-2 sm:flex-row">
            <Button
              variant="primary"
              size="md"
              disabled={busy || status === "error"}
              onClick={compress}
              className="flex-1 justify-center gap-1.5"
            >
              {status === "compressing" ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Minimize2 size={16} />
              )}
              {locale === "en" ? "Compress PDF" : "Nén PDF"}
            </Button>
            {result && (
              <Button
                variant="secondary"
                size="md"
                onClick={download}
                className="flex-1 justify-center gap-1.5"
              >
                <Download size={16} />
                {locale === "en" ? "Download" : "Tải về"}
              </Button>
            )}
          </StickyActions>
        </>
      )}
    </div>
  );
}
