"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { TriangleAlert, UploadCloud, Clipboard } from "lucide-react";

const DEFAULT_ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const DEFAULT_ACCEPTED_LABEL = "JPG, PNG, WebP";
const REJECTED_MESSAGE_TIMEOUT_MS = 4000;

type UploadZoneProps = {
  onFilesSelected: (files: File[]) => void;
  /** MIME types accepted by the file input. Defaults to JPG/PNG/WebP. */
  acceptedTypes?: string[];
  /** Human-readable list shown in the hint text and rejection banner. */
  acceptedLabel?: string;
};

export default function UploadZone({
  onFilesSelected,
  acceptedTypes = DEFAULT_ACCEPTED_TYPES,
  acceptedLabel = DEFAULT_ACCEPTED_LABEL,
}: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [rejectedCount, setRejectedCount] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  // Counter-based drag tracking: prevents flicker when mouse enters child elements
  const dragCounter = useRef(0);

  useEffect(() => {
    if (rejectedCount === 0) return;
    const timer = setTimeout(() => setRejectedCount(0), REJECTED_MESSAGE_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [rejectedCount]);

  const handleFiles = useCallback(
    (fileList: FileList | null | File[]) => {
      const allFiles = fileList instanceof FileList
        ? Array.from(fileList)
        : fileList ?? [];
      const validFiles = allFiles.filter((file) => acceptedTypes.includes(file.type));
      setRejectedCount(allFiles.length - validFiles.length);
      if (validFiles.length > 0) {
        onFilesSelected(validFiles);
      }
    },
    [onFilesSelected, acceptedTypes],
  );

  // Clipboard paste listener (global, with guard clause)
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      // Guard: skip if user is typing in an input/textarea
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return;

      const files = e.clipboardData?.files;
      if (files && files.length > 0) {
        const imageFiles = Array.from(files).filter((f) =>
          f.type.startsWith("image/"),
        );
        if (imageFiles.length > 0) handleFiles(imageFiles);
      }
    };
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [handleFiles]);

  return (
    <div>
      <div
        onClick={() => inputRef.current?.click()}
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
        className={`relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-14 text-center transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
          isDragging
            ? "border-primary bg-primary-light shadow-lg shadow-primary/10 scale-[1.01]"
            : "border-slate-300 bg-white hover:border-primary/50 hover:bg-primary-light/40"
        }`}
      >
        <div
          className={`transition-transform duration-300 ${isDragging ? "scale-110 -translate-y-1" : ""}`}
        >
          <UploadCloud
            size={40}
            className={`transition-colors duration-200 ${isDragging ? "text-primary" : "text-slate-400"}`}
          />
        </div>

        <p className="mt-4 text-base font-semibold text-slate-700">
          {isDragging ? "Thả ảnh vào đây!" : "Kéo-thả ảnh vào đây"}
        </p>
        <p className="mt-1 text-sm text-slate-500">
          hoặc{" "}
          <span className="font-medium text-primary underline underline-offset-2">
            bấm để chọn ảnh
          </span>
        </p>

        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-500">
            {acceptedLabel}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-500">
            <Clipboard size={11} />
            Ctrl+V để dán từ clipboard
          </span>
        </div>

        <input
          ref={inputRef}
          type="file"
          multiple
          accept={acceptedTypes.join(",")}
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
            <span className="font-medium">{rejectedCount} file</span> không được hỗ trợ
            đã bị bỏ qua (chỉ nhận {acceptedLabel}).
          </span>
        </div>
      )}
    </div>
  );
}
