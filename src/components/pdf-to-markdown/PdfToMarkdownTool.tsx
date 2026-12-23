"use client";

import { Check, Copy, Download, Loader2, TriangleAlert } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import { Button } from "@/components/ui/Button";
import { saveBlob } from "@/lib/saveBlob";
import { useCopyToClipboard } from "@/lib/useCopyToClipboard";
import { usePdfToMarkdown } from "./usePdfToMarkdown";
import { useLocale } from "@/hooks/useLocale";

const PDF_ACCEPTED_TYPES = ["application/pdf"];
const PDF_ACCEPTED_LABEL = "PDF";

export default function PdfToMarkdownTool() {
  const locale = useLocale();
  const { fileName, markdown, status, errorMessage, loadFile, reset } =
    usePdfToMarkdown();
  const { copiedValue, copy } = useCopyToClipboard();

  const handleDownload = async () => {
    if (!markdown) return;
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const baseName = (fileName ?? "pdf").replace(/\.pdf$/i, "");
    await saveBlob(blob, `${baseName}.md`);
  };

  return (
    <div className="space-y-4">
      {!fileName && (
        <>
          <UploadZone
            onFilesSelected={loadFile}
            acceptedTypes={PDF_ACCEPTED_TYPES}
            acceptedLabel={PDF_ACCEPTED_LABEL}
          />
          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-700">
            <TriangleAlert size={15} className="mt-0.5 shrink-0" />
            <span>
              {locale === "en"
                ? "Works best with documents that have clear text structure; results may be inaccurate for files with complex graphic layouts, multiple columns, or tables."
                : "Hoạt động tốt nhất với tài liệu văn bản có cấu trúc rõ ràng; có thể không chính xác với file thiết kế đồ họa phức tạp, nhiều cột hoặc bảng biểu."}
            </span>
          </div>
        </>
      )}

      {status === "loading" && (
        <div className="shimmer flex h-24 items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 text-sm text-slate-400">
          <Loader2 size={16} className="mr-2 animate-spin" />
          {locale === "en" ? "Extracting text…" : "Đang trích xuất văn bản…"}
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          <TriangleAlert size={15} className="shrink-0" />
          {errorMessage}
        </div>
      )}

      {fileName && status !== "loading" && (
        <>
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <span
              className="min-w-0 flex-1 truncate text-sm text-slate-600"
              title={fileName}
            >
              {fileName}
            </span>
            <Button variant="ghost" size="sm" onClick={reset}>
              {locale === "en" ? "Choose another file" : "Chọn file khác"}
            </Button>
          </div>

          {status === "done" && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-slate-700">
                  {locale === "en" ? "Result (Markdown):" : "Kết quả (Markdown):"}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => copy(markdown)}
                    disabled={!markdown}
                  >
                    {copiedValue === markdown ? <Check size={13} /> : <Copy size={13} />}
                    {copiedValue === markdown
                      ? locale === "en"
                        ? "Copied"
                        : "Đã sao chép"
                      : locale === "en"
                        ? "Copy"
                        : "Sao chép"}
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleDownload}
                    disabled={!markdown}
                  >
                    <Download size={13} />
                    .md
                  </Button>
                </div>
              </div>
              <textarea
                readOnly
                aria-label={locale === "en" ? "Markdown result" : "Kết quả Markdown"}
                value={
                  markdown ||
                  (locale === "en"
                    ? "(No text extracted from this PDF)"
                    : "(Không trích xuất được văn bản nào)")
                }
                rows={16}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs leading-relaxed text-slate-700 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
