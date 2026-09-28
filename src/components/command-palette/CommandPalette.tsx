"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Command, Search, X } from "lucide-react";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import {
  setCommandPaletteOpen,
  toggleCommandPalette,
  useCommandPaletteOpen,
  useCommandPaletteSession,
} from "@/hooks/useCommandPalette";
import { toolMatchesQuery } from "@/lib/textSearch";
import { analyzeUpload } from "@/lib/imageAnalysis";
import { setPendingHandoff } from "@/lib/pendingHandoff";
import { getAvailableTools } from "@/lib/tools";
import { useLocale } from "@/hooks/useLocale";

const MAX_RESULTS = 8;

const T = {
  placeholder: { vi: "Tìm công cụ, hoặc kéo-thả ảnh vào đây...", en: "Search tools, or drag & drop an image here..." },
  close: { vi: "Đóng", en: "Close" },
  dropHere: { vi: "Thả ảnh vào đây", en: "Drop your image here" },
  dropHint: { vi: "App sẽ tự nhận diện công cụ phù hợp", en: "The app will detect the right tool for you" },
  analyzing: { vi: "Đang phân tích ảnh…", en: "Analyzing image…" },
  unsureHint: { vi: "Không chắc công cụ phù hợp — chọn 1 công cụ bên dưới:", en: "Not sure which tool fits — pick one below:" },
  noResults: { vi: "Không tìm thấy công cụ phù hợp.", en: "No matching tools found." },
  footerHint: { vi: "K để mở/đóng · Esc để đóng", en: "K to toggle · Esc to close" },
} as const;

type DropState = { files: File[] } | null;

/** Ctrl/Cmd+K (hoặc nút "Tìm công cụ" trên Header) — tìm nhanh tool theo tên
 * (fuzzy search) hoặc kéo-thả ảnh thẳng vào để tự nhận diện tool phù hợp rồi
 * điều hướng + tự chạy (Phase 13.2). Đặt tên "command-palette" (không phải
 * "palette") để không nhầm với tool trích xuất bảng màu ở src/components/palette/. */
export default function CommandPalette() {
  const open = useCommandPaletteOpen();
  const sessionId = useCommandPaletteSession();

  useKeyboardShortcut(
    "k",
    useCallback((e: KeyboardEvent) => {
      e.preventDefault();
      toggleCommandPalette();
    }, []),
    { ctrlOrCmd: true, allowInInputs: true }
  );

  if (!open) return null;

  // `key={sessionId}` — mỗi lượt mở (dù từ phím tắt hay nút bấm ở Header) là
  // 1 mount hoàn toàn mới, state cục bộ bên trong tự về mặc định.
  return <CommandPaletteDialog key={sessionId} />;
}

function CommandPaletteDialog() {
  const locale = useLocale();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [dropState, setDropState] = useState<DropState>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragCounter = useRef(0);

  const close = useCallback(() => setCommandPaletteOpen(false), []);

  useKeyboardShortcut("Escape", close, { allowInInputs: true });

  useEffect(() => {
    const raf = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(raf);
  }, []);

  const goToTool = useCallback(
    (slug: string, handoffFiles?: File[]) => {
      if (handoffFiles && handoffFiles.length > 0) {
        setPendingHandoff({ files: handoffFiles, suggestedToolSlug: slug });
      }
      close();
      router.push(`/${slug}`);
    },
    [close, router]
  );

  const results = getAvailableTools()
    .filter((tool) => toolMatchesQuery(tool, query))
    .slice(0, MAX_RESULTS);

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      dragCounter.current = 0;
      setIsDragging(false);

      const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith("image/"));
      if (files.length === 0) return;

      setAnalyzing(true);
      const { isHeavy, hasSolidBackground } = await analyzeUpload(files[0]);
      setAnalyzing(false);

      const guess = isHeavy ? "compress-image" : hasSolidBackground ? "remove-background" : null;
      if (guess) {
        goToTool(guess, files);
      } else {
        setDropState({ files });
      }
    },
    [goToTool]
  );

  return (
    <div className="fixed inset-0 z-[160] flex items-start justify-center p-4 pt-[12vh]">
      <div
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs animate-in fade-in-50 duration-150"
        onClick={close}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command Palette"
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
        onDrop={handleDrop}
        className={`relative w-full max-w-lg overflow-hidden rounded-2xl border bg-white shadow-2xl animate-in zoom-in-95 duration-150 dark:bg-[#111726] ${
          isDragging ? "border-primary ring-2 ring-primary/30" : "border-slate-200 dark:border-slate-800"
        }`}
      >
        <div className="flex items-center gap-2.5 border-b border-slate-100 px-4 py-3 dark:border-slate-800">
          <Search size={17} className="shrink-0 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={T.placeholder[locale]}
            className="flex-1 bg-transparent text-sm text-slate-800 placeholder-slate-400 focus:outline-none dark:text-white dark:placeholder-slate-500"
          />
          <button
            type="button"
            onClick={close}
            title={T.close[locale]}
            aria-label={T.close[locale]}
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X size={14} />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {isDragging && (
            <div className="flex flex-col items-center gap-1 rounded-xl border-2 border-dashed border-primary/50 bg-primary-light/40 px-4 py-8 text-center">
              <p className="text-sm font-semibold text-primary">{T.dropHere[locale]}</p>
              <p className="text-xs text-slate-500">{T.dropHint[locale]}</p>
            </div>
          )}

          {!isDragging && analyzing && (
            <p className="px-3 py-6 text-center text-sm text-slate-500">{T.analyzing[locale]}</p>
          )}

          {!isDragging && !analyzing && dropState && (
            <p className="px-3 pb-2 pt-1 text-xs text-slate-500">
              {T.unsureHint[locale]}
            </p>
          )}

          {!isDragging && !analyzing && results.length > 0 && (
            <ul className="space-y-0.5">
              {results.map((tool) => {
                const Icon = tool.icon;
                return (
                  <li key={tool.slug}>
                    <button
                      type="button"
                      onClick={() => goToTool(tool.slug, dropState?.files)}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/80"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                        <Icon size={15} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                          {locale === "en" ? tool.nameEn : tool.name}
                        </span>
                        <span className="block truncate text-xs text-slate-400">
                          {locale === "en" ? tool.shortDescriptionEn : tool.shortDescription}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {!isDragging && !analyzing && results.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-slate-500">{T.noResults[locale]}</p>
          )}
        </div>

        <div className="flex items-center gap-1.5 border-t border-slate-100 px-4 py-2 text-[11px] text-slate-400 dark:border-slate-800">
          <Command size={11} />
          <span>{T.footerHint[locale]}</span>
        </div>
      </div>
    </div>
  );
}
