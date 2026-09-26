"use client";

import { useState } from "react";
import { X, Keyboard } from "lucide-react";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";

type ShortcutRow = { keys: string[]; description: string };

const SHORTCUTS: ShortcutRow[] = [
  { keys: ["Ctrl", "K"], description: "Mở Command Palette — tìm công cụ hoặc kéo-thả ảnh" },
  { keys: ["/"], description: "Focus nhanh vào ô tìm kiếm công cụ (trang chủ)" },
  { keys: ["F"], description: "Bật/tắt chế độ Zen — ẩn header/footer để tập trung" },
  { keys: ["Ctrl", "Z"], description: "Hoàn tác (Crop & Resize, Che mờ/Censor-blur)" },
  { keys: ["Ctrl", "Y"], description: "Làm lại (Crop & Resize, Che mờ/Censor-blur)" },
  { keys: ["Esc"], description: "Đóng hộp thoại, menu hoặc thoát chế độ Zen" },
  { keys: ["?"], description: "Mở bảng phím tắt này" },
];

/** Modal liệt kê toàn bộ phím tắt của hệ thống, mở bằng phím "?" (Shift + /)
 * ở bất kỳ đâu — theo mẫu cheat-sheet của Discord/Figma. */
export default function ShortcutsModal() {
  const [open, setOpen] = useState(false);

  useKeyboardShortcut("?", () => setOpen((prev) => !prev));
  useKeyboardShortcut("Escape", () => setOpen(false), { allowInInputs: true });

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs animate-in fade-in-50 duration-150"
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Danh sách phím tắt"
        className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl animate-in zoom-in-95 duration-150 dark:border-slate-800 dark:bg-[#111726]"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-light text-primary dark:bg-blue-950/60 dark:text-blue-400">
              <Keyboard size={16} />
            </span>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Phím tắt</h2>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            title="Đóng"
            aria-label="Đóng"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X size={16} />
          </button>
        </div>

        <ul className="mt-4 space-y-2.5">
          {SHORTCUTS.map((row) => (
            <li key={row.description} className="flex items-center justify-between gap-4">
              <span className="text-xs text-slate-600 dark:text-slate-400">{row.description}</span>
              <span className="flex shrink-0 items-center gap-1">
                {row.keys.map((key) => (
                  <kbd
                    key={key}
                    className="rounded-md border border-slate-300 bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700 shadow-[0_1px_0_rgba(0,0,0,0.1)] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {key}
                  </kbd>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
