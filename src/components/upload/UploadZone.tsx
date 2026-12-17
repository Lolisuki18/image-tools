"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { consumePendingHandoff } from "@/lib/pendingHandoff";
import { TriangleAlert, UploadCloud, Clipboard } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";
import { isHeicLike } from "@/lib/heic";

const DEFAULT_ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const DEFAULT_ACCEPTED_LABEL = "JPG, PNG, WebP";
const REJECTED_MESSAGE_TIMEOUT_MS = 4000;

const T = {
  dropHint: { vi: "Thả ảnh vào đây!", en: "Drop your image here!" },
  dragHint: { vi: "Kéo-thả ảnh vào đây", en: "Drag & drop your image here" },
  or: { vi: "hoặc", en: "or" },
  clickToSelect: { vi: "bấm để chọn ảnh", en: "click to select an image" },
  pasteHint: { vi: "Ctrl+V để dán từ clipboard", en: "Ctrl+V to paste from clipboard" },
} as const;

type UploadZoneProps = {
  onFilesSelected: (files: File[]) => void;
  acceptedTypes?: string[];
  acceptedLabel?: string;
};

export default function UploadZone({
  onFilesSelected,
  acceptedTypes = DEFAULT_ACCEPTED_TYPES,
  acceptedLabel = DEFAULT_ACCEPTED_LABEL,
}: UploadZoneProps) {
  const locale = useLocale();
  const acceptsHeic = acceptedTypes.includes("image/heic");
  const [isDragging, setIsDragging] = useState(false);
  const [rejectedCount, setRejectedCount] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const zoneRef = useRef<HTMLDivElement>(null);
  const dragCounter = useRef(0);

  const handleZoneClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const zone = zoneRef.current;
    if (zone) {
      const rect = zone.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 1.4;
      const span = document.createElement("span");
      span.className = "ripple-effect";
      span.style.width = `${size}px`;
      span.style.height = `${size}px`;
      span.style.left = `${e.clientX - rect.left - size / 2}px`;
      span.style.top = `${e.clientY - rect.top - size / 2}px`;
      zone.appendChild(span);
      span.addEventListener("animationend", () => span.remove());
    }
    inputRef.current?.click();
  };

  useEffect(() => {
    if (rejectedCount === 0) return;
    const timer = setTimeout(() => setRejectedCount(0), REJECTED_MESSAGE_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [rejectedCount]);

  const handleFiles = useCallback(
    (fileList: FileList | null | File[]) => {
      const allFiles =
        fileList instanceof FileList ? Array.from(fileList) : (fileList ?? []);
      const validFiles = allFiles.filter(
        (file) =>
          acceptedTypes.includes(file.type) ||
          // HEIC thường có `type` rỗng (Windows) — nhận theo đuôi file khi tool cho phép HEIC.
          (acceptsHeic && isHeicLike(file))
      );
      setRejectedCount(allFiles.length - validFiles.length);
      if (validFiles.length > 0) {
        onFilesSelected(validFiles);
      }
    },
    [onFilesSelected, acceptedTypes, acceptsHeic]
  );

  // File được chuyển từ nơi khác (thả ảnh ở trang chủ, command palette) cho đúng tool này:
  // nhận ngay khi vùng tải lên xuất hiện, tool không cần tự xử lý.
  const handleFilesRef = useRef(handleFiles);
  useEffect(() => {
    handleFilesRef.current = handleFiles;
  }, [handleFiles]);
  useEffect(() => {
    const slug = window.location.pathname.replace(/^\/+|\/+$/g, "");
    const handoff = slug ? consumePendingHandoff(slug) : null;
    if (handoff) handleFilesRef.current(handoff.files);
  }, []);

  // Clipboard paste listener (global, with guard clause)
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      // Guard: skip if user is typing in an input/textarea
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)
        return;

      const files = e.clipboardData?.files;
      if (files && files.length > 0) {
        const imageFiles = Array.from(files).filter((f) => f.type.startsWith("image/"));
        if (imageFiles.length > 0) handleFiles(imageFiles);
      }
    };
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [handleFiles]);

  return (
    <div>
      <div
        ref={zoneRef}
        onClick={handleZoneClick}
        onDragOver={(e) => e.preventDefault()}
        onDragEnter={(e) => {
          e.preventDefault();
          dragCounter.current += 1;
          if (dragCounter.current === 1) setIsDragging(true);
        }}
        onDragLeave={() => {
          dragCounter.current -= 1;
          if (dragCounter.current === 0) setIsDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          dragCounter.current = 0;
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        className={`relative flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 px-6 py-14 text-center transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
          isDragging
            ? "upload-zone-dragging border-transparent bg-primary-light shadow-lg shadow-primary/10 scale-[1.01]"
            : "border-dashed border-slate-300 bg-white hover:border-primary/50 hover:bg-primary-light/40"
        }`}
      >
        {isDragging && (
          <div
            aria-hidden
            className="upload-zone-mesh bg-mesh-gradient pointer-events-none absolute inset-0"
          />
        )}

        <div
          className={`relative transition-transform duration-300 ${isDragging ? "scale-110 -translate-y-1" : ""}`}
        >
          <UploadCloud
            size={40}
            className={`transition-colors duration-200 ${isDragging ? "text-primary" : "text-slate-400"}`}
          />
        </div>

        <p className="relative mt-4 text-base font-semibold text-slate-700">
          {isDragging ? T.dropHint[locale] : T.dragHint[locale]}
        </p>
        <p className="relative mt-1 text-sm text-slate-500">
          {T.or[locale]}{" "}
          <span className="font-medium text-primary underline underline-offset-2">
            {T.clickToSelect[locale]}
          </span>
        </p>

        <div className="relative mt-4 flex flex-wrap justify-center gap-3">
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-400">
            {acceptedLabel}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-400">
            <Clipboard size={11} />
            {T.pasteHint[locale]}
          </span>
        </div>

        <input
          ref={inputRef}
          type="file"
          multiple
          accept={(acceptsHeic
            ? [...acceptedTypes, ".heic", ".heif"]
            : acceptedTypes
          ).join(",")}
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {rejectedCount > 0 && (
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-700">
          <TriangleAlert size={15} className="shrink-0" />
          <span>
            {locale === "en" ? (
              <>
                <span className="font-medium">
                  {rejectedCount} file{rejectedCount === 1 ? "" : "s"}
                </span>{" "}
                not supported and skipped (only {acceptedLabel} accepted).
              </>
            ) : (
              <>
                <span className="font-medium">{rejectedCount} file</span> không được hỗ
                trợ đã bị bỏ qua (chỉ nhận {acceptedLabel}).
              </>
            )}
          </span>
        </div>
      )}
    </div>
  );
}
