"use client";

import { useCarriedState } from "@/lib/carriedState";
import { useCallback, useEffect, useRef, useState } from "react";
import StickyActions from "@/components/ui/StickyActions";
import JSZip from "jszip";
import { Download, Loader2, RotateCcw, TriangleAlert } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import { Button } from "@/components/ui/Button";
import { formatBytes } from "@/lib/format";
import { extractPdfJpegImages, type ExtractedImage } from "@/lib/pdf/extractImages";
import { saveBlob } from "@/lib/saveBlob";
import { useLocale } from "@/hooks/useLocale";

const PDF_TYPES = ["application/pdf"];
const MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024;
/** Ảnh có cạnh dài dưới mức này thường là icon/đường kẻ/logo nhỏ, mặc định ẩn đi. */
const SMALL_IMAGE_EDGE = 64;

type Item = ExtractedImage & { url: string };

export default function ExtractPdfImagesTool() {
  const locale = useLocale();
  const t = (vi: string, en: string) => (locale === "en" ? en : vi);
  const [fileName, setFileName] = useState<string | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [skipped, setSkipped] = useState(0);
  const [hideSmall, setHideSmall] = useCarriedState("extract-images.hideSmall", true);
  const [status, setStatus] = useState<"idle" | "working" | "ready" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const itemsRef = useRef<Item[]>([]);
  const runIdRef = useRef(0);

  const revoke = (list: Item[]) => list.forEach((i) => URL.revokeObjectURL(i.url));

  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      revoke(itemsRef.current);
    };
  }, []);

  const reset = useCallback(() => {
    runIdRef.current += 1;
    revoke(itemsRef.current);
    itemsRef.current = [];
    setItems([]);
    setSkipped(0);
    setFileName(null);
    setErrorMessage(null);
    setStatus("idle");
  }, []);

  const loadFile = useCallback(
    async (files: File[]) => {
      const picked = files[0];
      if (!picked) return;
      const runId = ++runIdRef.current;
      revoke(itemsRef.current);
      itemsRef.current = [];
      setItems([]);
      setErrorMessage(null);
      setFileName(picked.name);

      if (picked.size > MAX_FILE_SIZE_BYTES) {
        setStatus("error");
        setErrorMessage(
          t(
            `File vượt quá giới hạn ${formatBytes(MAX_FILE_SIZE_BYTES)}.`,
            `File exceeds the ${formatBytes(MAX_FILE_SIZE_BYTES)} limit.`
          )
        );
        return;
      }

      setStatus("working");
      try {
        const result = await extractPdfJpegImages(await picked.arrayBuffer());
        if (runId !== runIdRef.current) return;
        const list: Item[] = result.images.map((img) => ({
          ...img,
          url: URL.createObjectURL(
            new Blob([img.bytes as unknown as BlobPart], { type: "image/jpeg" })
          ),
        }));
        itemsRef.current = list;
        setItems(list);
        setSkipped(result.skipped);
        setStatus("ready");
      } catch (error) {
        if (runId !== runIdRef.current) return;
        setStatus("error");
        setErrorMessage(
          error instanceof Error
            ? error.message
            : t("Không thể đọc file PDF này", "Couldn't read this PDF")
        );
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- t chỉ phụ thuộc locale
    [locale]
  );

  const visible = items.filter(
    (i) => !hideSmall || Math.max(i.width, i.height) >= SMALL_IMAGE_EDGE
  );

  const downloadOne = async (item: Item) => {
    await saveBlob(
      new Blob([item.bytes as unknown as BlobPart], { type: "image/jpeg" }),
      item.name
    );
  };

  const downloadAll = async () => {
    const zip = new JSZip();
    visible.forEach((i) => zip.file(i.name, i.bytes));
    const base = (fileName ?? "pdf").replace(/\.pdf$/i, "");
    await saveBlob(await zip.generateAsync({ type: "blob" }), `${base}-images.zip`);
  };

  return (
    <div className="space-y-4">
      {!fileName && (
        <UploadZone
          onFilesSelected={loadFile}
          acceptedTypes={PDF_TYPES}
          acceptedLabel="PDF"
        />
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

      {fileName && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-[#111726]">
          <span
            className="min-w-0 flex-1 truncate text-sm text-slate-600 dark:text-slate-300"
            title={fileName}
          >
            {fileName}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={reset}
            disabled={status === "working"}
          >
            <RotateCcw size={14} />
            {t("Chọn file khác", "Choose another file")}
          </Button>
        </div>
      )}

      {status === "working" && (
        <div className="shimmer flex h-20 items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-200 text-sm text-slate-500">
          <Loader2 size={16} className="animate-spin" />
          {t("Đang tìm ảnh trong PDF…", "Looking for images in the PDF…")}
        </div>
      )}

      {status === "ready" && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm dark:border-slate-800 dark:bg-[#111726]">
            <p className="text-slate-700 dark:text-slate-200">
              {visible.length === 0
                ? t("Không tìm thấy ảnh JPEG nào.", "No JPEG images found.")
                : t(
                    `Tìm thấy ${visible.length} ảnh JPEG.`,
                    `Found ${visible.length} JPEG image(s).`
                  )}
            </p>
            <label className="flex cursor-pointer items-center gap-2 text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={hideSmall}
                onChange={(e) => setHideSmall(e.target.checked)}
                className="h-4 w-4 accent-primary"
              />
              {t(
                `Ẩn ảnh nhỏ (dưới ${SMALL_IMAGE_EDGE}px)`,
                `Hide small images (under ${SMALL_IMAGE_EDGE}px)`
              )}
            </label>
          </div>

          {skipped > 0 && (
            <p className="rounded-xl bg-amber-50 px-4 py-2.5 text-xs text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
              {t(
                `Còn ${skipped} ảnh ở định dạng khác (PNG/scan nén đặc biệt…) chưa trích được — công cụ hiện chỉ lấy ảnh JPEG.`,
                `${skipped} more image(s) use another format (PNG/special scan compression…) and can't be extracted — only JPEG images are supported for now.`
              )}
            </p>
          )}

          {visible.length > 0 && (
            <>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {visible.map((item) => (
                  <li
                    key={item.name}
                    className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.url}
                      alt={item.name}
                      className="h-32 w-full rounded-md bg-slate-100 object-contain dark:bg-slate-800"
                    />
                    <p className="text-center text-[11px] leading-tight text-slate-600 dark:text-slate-400">
                      {item.width}×{item.height} · {formatBytes(item.bytes.length)}
                    </p>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => downloadOne(item)}
                      className="justify-center"
                    >
                      <Download size={13} />
                      {t("Tải ảnh", "Download")}
                    </Button>
                  </li>
                ))}
              </ul>
              <StickyActions>
                <Button
                  variant="primary"
                  size="md"
                  onClick={downloadAll}
                  className="w-full justify-center gap-1.5"
                >
                  <Download size={16} />
                  {t("Tải tất cả (.zip)", "Download all (.zip)")}
                </Button>
              </StickyActions>
            </>
          )}
        </>
      )}
    </div>
  );
}
