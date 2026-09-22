"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { TriangleAlert, UploadCloud } from "lucide-react";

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

  useEffect(() => {
    if (rejectedCount === 0) return;
    const timer = setTimeout(() => setRejectedCount(0), REJECTED_MESSAGE_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [rejectedCount]);

  const handleFiles = useCallback(
    (fileList: FileList | null) => {
      if (!fileList) return;
      const allFiles = Array.from(fileList);
      const validFiles = allFiles.filter((file) => acceptedTypes.includes(file.type));

      setRejectedCount(allFiles.length - validFiles.length);
      if (validFiles.length > 0) {
        onFilesSelected(validFiles);
      }
    },
    [onFilesSelected, acceptedTypes]
  );

  return (
    <div>
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
          isDragging
            ? "border-blue-500 bg-blue-50"
            : "border-slate-300 bg-white hover:border-blue-400 hover:bg-slate-50"
        }`}
      >
        <UploadCloud size={36} className="text-blue-500" />
        <p className="mt-3 font-medium text-slate-700">
          Kéo-thả ảnh vào đây, hoặc bấm để chọn ảnh
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Hỗ trợ {acceptedLabel} — chọn được nhiều ảnh cùng lúc
        </p>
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
        <div className="mt-2 flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700">
          <TriangleAlert size={16} className="shrink-0" />
          <span>
            {rejectedCount} file không được hỗ trợ đã bị bỏ qua (chỉ nhận {acceptedLabel}).
          </span>
        </div>
      )}
    </div>
  );
}
