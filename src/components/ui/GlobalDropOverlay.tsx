"use client";

import { useEffect, useState } from "react";
import { UploadCloud } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";

/** Overlay toàn màn hình báo hiệu vị trí thả file khi người dùng kéo file vào
 * trang, ở bất kỳ đâu ngoài vùng UploadZone. Dùng counter dragenter/dragleave
 * (giống UploadZone) để tránh nhấp nháy khi con trỏ đi qua các phần tử con.
 * `pointer-events-none` để không chặn sự kiện drop thật sự đến UploadZone bên
 * dưới — overlay này chỉ mang tính hiển thị. */
export default function GlobalDropOverlay() {
  const locale = useLocale();
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    let dragCounter = 0;

    const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer?.types ?? []).includes("Files");

    const handleDragEnter = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      dragCounter += 1;
      if (dragCounter === 1) setIsDragging(true);
    };
    const handleDragLeave = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      dragCounter = Math.max(0, dragCounter - 1);
      if (dragCounter === 0) setIsDragging(false);
    };
    const handleDragOver = (e: DragEvent) => {
      if (hasFiles(e)) e.preventDefault();
    };
    const reset = () => {
      dragCounter = 0;
      setIsDragging(false);
    };

    window.addEventListener("dragenter", handleDragEnter);
    window.addEventListener("dragleave", handleDragLeave);
    window.addEventListener("dragover", handleDragOver);
    window.addEventListener("drop", reset);
    window.addEventListener("dragend", reset);

    return () => {
      window.removeEventListener("dragenter", handleDragEnter);
      window.removeEventListener("dragleave", handleDragLeave);
      window.removeEventListener("dragover", handleDragOver);
      window.removeEventListener("drop", reset);
      window.removeEventListener("dragend", reset);
    };
  }, []);

  if (!isDragging) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[150] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm motion-safe:animate-fade-slide-up dark:bg-black/60"
    >
      <div className="mx-4 flex flex-col items-center gap-4 rounded-3xl border-2 border-dashed border-white/70 px-10 py-12 text-center">
        <UploadCloud size={48} className="text-white motion-safe:animate-bounce" />
        <p className="text-lg font-bold text-white">
          {locale === "en" ? "Drop your image here to process" : "Thả ảnh vào đây để xử lý"}
        </p>
        <p className="text-sm text-white/70">
          {locale === "en" ? "Your image will be processed right in your browser" : "Ảnh sẽ được xử lý ngay trên trình duyệt của bạn"}
        </p>
      </div>
    </div>
  );
}
