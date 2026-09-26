"use client";

import { useEffect } from "react";
import { showToast } from "@/lib/toast";

/** Không tự render UI — chỉ lắng nghe sự kiện paste (Ctrl+V) ảnh từ clipboard
 * trên toàn trang rồi gọi showToast() vào hệ thống Toast dùng chung (xem
 * ToastHost.tsx). Việc xử lý file thật sự vẫn do UploadZone của từng tool
 * đảm nhiệm qua listener paste riêng của nó. */
export default function PasteToast() {
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      const files = e.clipboardData?.files;
      const hasImage = files && Array.from(files).some((f) => f.type.startsWith("image/"));
      if (!hasImage) return;

      showToast("success", "Đã dán ảnh từ clipboard", 2500);
    };

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, []);

  return null;
}
