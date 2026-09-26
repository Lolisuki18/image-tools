"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Command, Search, X } from "lucide-react";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { toolMatchesQuery } from "@/lib/textSearch";
import { analyzeUpload } from "@/lib/imageAnalysis";
import { setPendingHandoff } from "@/lib/pendingHandoff";
import { getAvailableTools } from "@/lib/tools";

const MAX_RESULTS = 8;

type DropState = { files: File[] } | null;

/** Ctrl/Cmd+K — tìm nhanh tool theo tên (fuzzy search) hoặc kéo-thả ảnh thẳng
 * vào để tự nhận diện tool phù hợp rồi điều hướng + tự chạy (Phase 13.2).
 * Đặt tên "command-palette" (không phải "palette") để không nhầm với tool
 * trích xuất bảng màu ở src/components/palette/. */
export default function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [dropState, setDropState] = useState<DropState>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragCounter = useRef(0);

  const close = useCallback(() => {
    setOpen(false);
    dragCounter.current = 0;
    setIsDragging(false);
  }, []);

  // Reset state của lượt mở mới NGAY tại điểm gọi setOpen(true), thay vì
  // trong 1 effect theo dõi `open` (react-hooks/set-state-in-effect cấm
  // setState đồng bộ trong effect để tránh cascading render).
  const toggle = useCallback(() => {
    if (open) {
      close();
      return;
    }
    setQuery("");
    setDropState(null);
    setAnalyzing(false);
    setOpen(true);
  }, [open, close]);

  useKeyboardShortcut(
    "k",
    useCallback(
      (e: KeyboardEvent) => {
        e.preventDefault();
        toggle();
      },
      [toggle]
    ),
    { ctrlOrCmd: true, allowInInputs: true }
  );
  useKeyboardShortcut("Escape", close, { allowInInputs: true });

  // Effect này chỉ gọi DOM API (focus) — không setState, nên không vi phạm
  // react-hooks/set-state-in-effect.
  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(raf);
  }, [open]);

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

      const guess = isHeavy ? "nen-anh" : hasSolidBackground ? "xoa-nen-anh" : null;
      if (guess) {
        goToTool(guess, files);
      } else {
        setDropState({ files });
      }
    },
    [goToTool]
  );

  if (!open) return null;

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
            placeholder="Tìm công cụ, hoặc kéo-thả ảnh vào đây..."
            className="flex-1 bg-transparent text-sm text-slate-800 placeholder-slate-400 focus:outline-none dark:text-white dark:placeholder-slate-500"
          />
          <button
            type="button"
            onClick={close}
            title="Đóng"
            aria-label="Đóng"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X size={14} />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {isDragging && (
            <div className="flex flex-col items-center gap-1 rounded-xl border-2 border-dashed border-primary/50 bg-primary-light/40 px-4 py-8 text-center">
              <p className="text-sm font-semibold text-primary">Thả ảnh vào đây</p>
              <p className="text-xs text-slate-500">App sẽ tự nhận diện công cụ phù hợp</p>
            </div>
          )}

          {!isDragging && analyzing && (
            <p className="px-3 py-6 text-center text-sm text-slate-500">Đang phân tích ảnh…</p>
          )}

          {!isDragging && !analyzing && dropState && (
            <p className="px-3 pb-2 pt-1 text-xs text-slate-500">
              Không chắc công cụ phù hợp — chọn 1 công cụ bên dưới:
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
                          {tool.name}
                        </span>
                        <span className="block truncate text-xs text-slate-400">{tool.shortDescription}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {!isDragging && !analyzing && results.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-slate-500">Không tìm thấy công cụ phù hợp.</p>
          )}
        </div>

        <div className="flex items-center gap-1.5 border-t border-slate-100 px-4 py-2 text-[11px] text-slate-400 dark:border-slate-800">
          <Command size={11} />
          <span>K để mở/đóng · Esc để đóng</span>
        </div>
      </div>
    </div>
  );
}
