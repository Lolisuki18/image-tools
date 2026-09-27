"use client";

import { PictureInPicture2 } from "lucide-react";

type PipToggleButtonProps = {
  isOpen: boolean;
  onToggle: () => void;
};

/** Nút bật/tắt cửa sổ Picture-in-Picture — chỉ được render khi trình duyệt
 * hỗ trợ Document PiP API (xem `useDocumentPictureInPicture`'s `isSupported`,
 * kiểm tra ở nơi gọi component này). */
export default function PipToggleButton({ isOpen, onToggle }: PipToggleButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      title={isOpen ? "Đóng cửa sổ nổi" : "Mở tiến trình trong cửa sổ nổi"}
      aria-label={isOpen ? "Đóng cửa sổ nổi" : "Mở tiến trình trong cửa sổ nổi"}
      aria-pressed={isOpen}
      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-colors ${
        isOpen
          ? "bg-primary/10 text-primary"
          : "text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
      }`}
    >
      <PictureInPicture2 size={14} />
    </button>
  );
}
