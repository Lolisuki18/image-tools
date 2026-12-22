"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Sparkles, X } from "lucide-react";
import { analyzeUpload } from "@/lib/imageAnalysis";
import { setPendingHandoff } from "@/lib/pendingHandoff";
import { tools } from "@/lib/tools";
import { localizedPath } from "@/lib/localePath";
import { useLocale } from "@/hooks/useLocale";

// Các việc hay làm nhất với một bức ảnh. File được chuyển sang tool qua pendingHandoff,
// UploadZone của tool đích sẽ nhận lại ngay khi trang mở.
const ACTION_SLUGS = [
  "compress-image",
  "convert-image-format",
  "remove-background",
  "crop-resize-image",
  "upscale-image",
  "remove-image-metadata",
];

const T = {
  title: {
    vi: "Thả ảnh vào đây, mình gợi ý việc cần làm",
    en: "Drop an image here and pick what to do",
  },
  hint: {
    vi: "hoặc bấm để chọn ảnh · JPG, PNG, WebP, HEIC",
    en: "or click to choose · JPG, PNG, WebP, HEIC",
  },
  chooseTitle: {
    vi: "Bạn muốn làm gì với ảnh này?",
    en: "What do you want to do with this image?",
  },
  suggested: { vi: "Gợi ý", en: "Suggested" },
  change: { vi: "Chọn ảnh khác", en: "Choose another" },
  moreFiles: {
    vi: "ảnh được chọn — dùng ảnh đầu tiên",
    en: "images selected — using the first",
  },
} as const;

const IMAGE_EXT = /\.(jpe?g|png|webp|heic|heif|gif|bmp|avif)$/i;

export default function HeroDropZone() {
  const locale = useLocale();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [suggested, setSuggested] = useState<string | null>(null);

  const accept = async (list: FileList | File[]) => {
    const images = Array.from(list).filter(
      (f) => f.type.startsWith("image/") || IMAGE_EXT.test(f.name)
    );
    if (images.length === 0) return;
    setFiles(images);
    setSuggested(null);
    const { isHeavy, hasSolidBackground } = await analyzeUpload(images[0]).catch(() => ({
      isHeavy: false,
      hasSolidBackground: false,
    }));
    setSuggested(
      isHeavy ? "compress-image" : hasSolidBackground ? "remove-background" : null
    );
  };

  const go = (slug: string) => {
    setPendingHandoff({ files, suggestedToolSlug: slug });
    router.push(localizedPath(`/${slug}`, locale));
  };

  const actions = ACTION_SLUGS.map((slug) => tools.find((t) => t.slug === slug)).filter(
    (t): t is NonNullable<typeof t> => Boolean(t)
  );

  if (files.length > 0) {
    return (
      <div className="mx-auto mt-10 max-w-2xl rounded-2xl border border-slate-200/90 bg-white/90 p-5 text-left shadow-lg shadow-blue-500/5 backdrop-blur-md dark:border-white/15 dark:bg-white/5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {T.chooseTitle[locale]}
            </p>
            <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
              {files[0].name}
              {files.length > 1 && ` · +${files.length - 1} ${T.moreFiles[locale]}`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFiles([])}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
          >
            <X size={13} />
            {T.change[locale]}
          </button>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {actions.map((tool) => {
            const Icon = tool.icon;
            const isSuggested = tool.slug === suggested;
            return (
              <button
                key={tool.slug}
                type="button"
                onClick={() => go(tool.slug)}
                className={`relative flex min-h-12 items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition-all hover:-translate-y-0.5 hover:shadow-md ${
                  isSuggested
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-slate-200 bg-white text-slate-700 hover:border-primary/40 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                }`}
              >
                <Icon size={16} className="shrink-0" />
                <span className="min-w-0 flex-1 leading-tight">
                  {locale === "en" ? tool.nameEn : tool.name}
                </span>
                {isSuggested && (
                  <span className="absolute -top-2 right-2 inline-flex items-center gap-0.5 rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-white">
                    <Sparkles size={9} />
                    {T.suggested[locale]}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
      onDragOver={(e) => e.preventDefault()}
      onDragEnter={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragging(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        void accept(e.dataTransfer.files);
      }}
      className={`mx-auto mt-10 flex max-w-2xl cursor-pointer flex-col items-center gap-1.5 rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
        dragging
          ? "scale-[1.01] border-primary bg-primary/5"
          : "border-slate-300 bg-white/70 hover:border-primary/60 dark:border-white/20 dark:bg-white/5"
      }`}
    >
      <ImagePlus size={28} className="text-primary" />
      <p className="text-base font-semibold text-slate-800 dark:text-white">
        {T.title[locale]}
      </p>
      <p className="text-xs text-slate-500 dark:text-slate-400">{T.hint[locale]}</p>
      <input
        ref={inputRef}
        type="file"
        accept="image/*,.heic,.heif"
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files) void accept(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
