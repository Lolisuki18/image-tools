"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  consumePendingHandoff,
  forgetUpload,
  rememberUpload,
} from "@/lib/pendingHandoff";
import { Camera, TriangleAlert, UploadCloud, Clipboard } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/hooks/useLocale";
import { stripLocale } from "@/lib/localePath";
import { heicFileToPng, isHeicLike } from "@/lib/heic";

const DEFAULT_ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const DEFAULT_ACCEPTED_LABEL = "JPG, PNG, WebP, HEIC";
const REJECTED_MESSAGE_TIMEOUT_MS = 4000;

const T = {
  dropHint: { vi: "Thả ảnh vào đây!", en: "Drop your image here!" },
  dragHint: { vi: "Kéo-thả ảnh vào đây", en: "Drag & drop your image here" },
  dropHintPdf: { vi: "Thả file PDF vào đây!", en: "Drop your PDF here!" },
  dragHintPdf: { vi: "Kéo-thả file PDF vào đây", en: "Drag & drop your PDF here" },
  clickToSelectPdf: { vi: "bấm để chọn file", en: "click to select a file" },
  convertingHeic: { vi: "Đang đọc ảnh HEIC…", en: "Reading HEIC image…" },
  heicFailed: {
    vi: "Không đọc được ảnh HEIC (file hỏng hoặc không được hỗ trợ):",
    en: "Couldn't read HEIC image (corrupted or unsupported):",
  },
  takePhoto: { vi: "Chụp ảnh", en: "Take a photo" },
  or: { vi: "hoặc", en: "or" },
  clickToSelect: { vi: "bấm để chọn ảnh", en: "click to select an image" },
  pasteHint: { vi: "Ctrl+V để dán từ clipboard", en: "Ctrl+V to paste from clipboard" },
} as const;

function currentSlug() {
  return stripLocale(window.location.pathname).replace(/^\/+|\/+$/g, "");
}

type UploadZoneProps = {
  onFilesSelected: (files: File[]) => void;
  acceptedTypes?: string[];
  acceptedLabel?: string;
  /** Thêm nút mở thẳng camera trên thiết bị cảm ứng. */
  camera?: boolean;
};

export default function UploadZone({
  onFilesSelected,
  acceptedTypes = DEFAULT_ACCEPTED_TYPES,
  acceptedLabel = DEFAULT_ACCEPTED_LABEL,
  camera = false,
}: UploadZoneProps) {
  const locale = useLocale();
  const handlesHeic = acceptedTypes.includes("image/heic");
  // Tool nhận PNG nhưng không tự đọc HEIC: đổi HEIC sang PNG ngay tại đây.
  const acceptsHeic = handlesHeic || acceptedTypes.includes("image/png");
  const isPdf = acceptedTypes.every((type) => type === "application/pdf");
  const [compact, setCompact] = useState(false);
  const [converting, setConverting] = useState(false);
  const [heicFailed, setHeicFailed] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [rejectedCount, setRejectedCount] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const zoneRef = useRef<HTMLDivElement>(null);
  const dragCounter = useRef(0);
  const hasFilesRef = useRef(false);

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
    async (fileList: FileList | null | File[]) => {
      const allFiles =
        fileList instanceof FileList ? Array.from(fileList) : (fileList ?? []);
      const validFiles = allFiles.filter(
        (file) =>
          acceptedTypes.includes(file.type) ||
          // HEIC thường có `type` rỗng (Windows) — nhận theo đuôi file khi tool cho phép HEIC.
          (acceptsHeic && isHeicLike(file))
      );
      setRejectedCount(allFiles.length - validFiles.length);
      setHeicFailed([]);

      let ready = validFiles;
      if (!handlesHeic && validFiles.some(isHeicLike)) {
        ready = [];
        const failed: string[] = [];
        setConverting(true);
        for (const file of validFiles) {
          if (!isHeicLike(file)) {
            ready.push(file);
            continue;
          }
          try {
            const png = await heicFileToPng(file);
            const name = file.name.replace(/\.(heic|heif)$/i, "") + ".png";
            ready.push(new File([png], name, { type: "image/png" }));
          } catch {
            failed.push(file.name);
          }
        }
        setConverting(false);
        setHeicFailed(failed);
      }

      if (ready.length > 0) {
        setCompact(true);
        rememberUpload(currentSlug(), ready, hasFilesRef.current);
        hasFilesRef.current = true;
        onFilesSelected(ready);
      }
    },
    [onFilesSelected, acceptedTypes, acceptsHeic, handlesHeic]
  );

  // File được chuyển từ nơi khác (thả ảnh ở trang chủ, command palette) cho đúng tool này:
  // nhận ngay khi vùng tải lên xuất hiện, tool không cần tự xử lý.
  const handleFilesRef = useRef(handleFiles);
  useEffect(() => {
    handleFilesRef.current = handleFiles;
  }, [handleFiles]);
  useEffect(() => {
    // Vùng tải lên vừa hiện ra = tool đang trống, file nhớ từ trước không còn đúng nữa.
    forgetUpload();
    const slug = currentSlug();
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
        className={`relative flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 px-6 ${compact ? "py-5" : "py-10 sm:py-14"} text-center transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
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
            size={compact ? 24 : 40}
            className={`transition-colors duration-200 ${isDragging ? "text-primary" : "text-slate-400"}`}
          />
        </div>

        <p
          className={`relative text-base font-semibold text-slate-700 ${compact ? "mt-2" : "mt-4"}`}
        >
          {converting
            ? T.convertingHeic[locale]
            : isDragging
              ? T[isPdf ? "dropHintPdf" : "dropHint"][locale]
              : T[isPdf ? "dragHintPdf" : "dragHint"][locale]}
        </p>
        <p className="relative mt-1 text-sm text-slate-500">
          {T.or[locale]}{" "}
          <span className="font-medium text-primary underline underline-offset-2 dark:text-blue-400">
            {T[isPdf ? "clickToSelectPdf" : "clickToSelect"][locale]}
          </span>
        </p>

        <div
          className={`relative mt-4 flex-wrap justify-center gap-3 ${compact ? "hidden" : "flex"}`}
        >
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-400">
            {acceptedLabel}
          </span>
          {!isPdf && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-400 pointer-coarse:hidden">
              <Clipboard size={11} />
              {T.pasteHint[locale]}
            </span>
          )}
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

      {camera && (
        <div className="mt-3 hidden pointer-coarse:block">
          <Button size="lg" className="w-full" onClick={() => cameraRef.current?.click()}>
            <Camera size={18} />
            {T.takePhoto[locale]}
          </Button>
          <input
            ref={cameraRef}
            type="file"
            accept="image/*"
            capture="environment"
            aria-label={T.takePhoto[locale]}
            className="hidden"
            onChange={(e) => {
              handleFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </div>
      )}

      {heicFailed.length > 0 && (
        <div
          role="alert"
          className="mt-3 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-700"
        >
          <TriangleAlert size={15} className="shrink-0" />
          <span>
            {T.heicFailed[locale]} {heicFailed.join(", ")}
          </span>
        </div>
      )}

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
