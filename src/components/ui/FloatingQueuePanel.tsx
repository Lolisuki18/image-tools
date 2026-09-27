"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, ChevronUp, Loader2, PackageCheck, X } from "lucide-react";
import { useDocumentPictureInPicture } from "@/hooks/useDocumentPictureInPicture";
import PipToggleButton from "./PipToggleButton";
import PipProgressView from "./PipProgressView";

type FloatingQueuePanelProps = {
  total: number;
  done: number;
  processing: boolean;
  /** Danh từ đơn vị hiển thị trong text tiến trình — "ảnh" hoặc "trang". */
  itemLabel?: string;
  /** Chỉ hiện panel khi tổng số mục vượt ngưỡng này — tránh làm phiền các
   * batch nhỏ vốn đã có action bar + ProgressBar inline đủ rõ ràng rồi. */
  threshold?: number;
};

/** Bảng quản lý tiến trình nổi ở góc dưới bên phải — thay cho việc phải cuộn
 * theo dõi một danh sách rất dài khi xử lý hàng loạt (>20 mục), giống giao
 * diện upload nổi của Google Drive. Tự ẩn khi số mục dưới ngưỡng. */
export default function FloatingQueuePanel({
  total,
  done,
  processing,
  itemLabel = "ảnh",
  threshold = 20,
}: FloatingQueuePanelProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const { isSupported: pipSupported, isOpen: pipOpen, open: openPip, close: closePip, pipWindow } =
    useDocumentPictureInPicture();

  if (total < threshold || dismissed) return null;

  const percent = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <>
      {/* top-right (không phải bottom-right) để tránh đè lên ToastHost — cả 2
      có thể cùng xuất hiện khi 1 batch >20 mục vừa xử lý xong. */}
      <div className="fixed top-20 right-5 z-[60] w-72 max-w-[calc(100vw-2.5rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white/95 shadow-2xl backdrop-blur-md animate-in slide-in-from-top-4 fade-in-50 duration-200 dark:border-slate-800 dark:bg-slate-900/95">
        <div className="flex items-center gap-2 px-4 py-2.5">
          {processing ? (
            <Loader2 size={15} className="shrink-0 animate-spin text-primary" />
          ) : (
            <PackageCheck size={15} className="shrink-0 text-success" />
          )}
          <p className="min-w-0 flex-1 truncate text-xs font-semibold text-slate-700 dark:text-slate-200">
            {processing
              ? `Đang xử lý ${done}/${total} ${itemLabel}...`
              : `Hoàn tất ${done}/${total} ${itemLabel}`}
          </p>
          {pipSupported && (
            <PipToggleButton isOpen={pipOpen} onToggle={() => (pipOpen ? closePip() : openPip())} />
          )}
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            title={collapsed ? "Mở rộng" : "Thu nhỏ"}
            aria-label={collapsed ? "Mở rộng" : "Thu nhỏ"}
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            {collapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            title="Đóng"
            aria-label="Đóng"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-red-500 dark:hover:bg-slate-800"
          >
            <X size={14} />
          </button>
        </div>

        {!collapsed && (
          <div className="border-t border-slate-100 px-4 py-3 dark:border-slate-800">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-primary transition-all duration-300"
                style={{ width: `${percent}%` }}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-slate-400">{percent}%</p>
          </div>
        )}
      </div>

      {pipOpen &&
        pipWindow &&
        createPortal(
          <PipProgressView total={total} done={done} processing={processing} itemLabel={itemLabel} />,
          pipWindow.document.body
        )}
    </>
  );
}
