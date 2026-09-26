"use client";

import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";

const TOAST_DURATION_MS = 2500;

/** Toast nhỏ góc dưới phải báo hiệu đã dán ảnh thành công từ clipboard (Ctrl+V).
 * Đây là lớp thông báo thuần túy — việc xử lý file thật sự vẫn do UploadZone của
 * từng tool đảm nhiệm qua listener paste riêng của nó; component này chỉ lắng
 * nghe thêm để hiển thị phản hồi trực quan, không đọc/ghi dữ liệu ảnh. */
export default function PasteToast() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let hideTimer: ReturnType<typeof setTimeout> | undefined;

    const handlePaste = (e: ClipboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      const files = e.clipboardData?.files;
      const hasImage = files && Array.from(files).some((f) => f.type.startsWith("image/"));
      if (!hasImage) return;

      setVisible(true);
      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(() => setVisible(false), TOAST_DURATION_MS);
    };

    window.addEventListener("paste", handlePaste);
    return () => {
      window.removeEventListener("paste", handlePaste);
      if (hideTimer) clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      role="status"
      className="fixed bottom-5 right-5 z-[150] flex items-center gap-2 rounded-xl border border-emerald-200/80 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-xl motion-safe:animate-fade-slide-up dark:border-emerald-800/60 dark:bg-[#111726] dark:text-slate-100"
    >
      <CheckCircle2 size={18} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
      Đã dán ảnh từ clipboard
    </div>
  );
}
