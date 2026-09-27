"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

interface AdSlotProps {
  /**
   * Google AdSense data-ad-slot ID.
   * Nếu không truyền, sẽ đọc từ biến môi trường NEXT_PUBLIC_ADSENSE_SLOT_ID.
   */
  slotId?: string;
  /**
   * Định dạng quảng cáo: auto, horizontal, rectangle, vertical
   */
  format?: "auto" | "horizontal" | "rectangle" | "vertical";
  /**
   * Bật định dạng responsive (data-full-width-responsive)
   */
  responsive?: boolean;
  /**
   * ClassName tùy chỉnh cho container ngoài
   */
  className?: string;
  /**
   * Nhãn văn bản thông báo theo chính sách Google (mặc định: 'QUẢNG CÁO')
   */
  label?: string;
  /**
   * Chiều cao tối thiểu để chống giật layout (CLS). Mặc định min-h-[100px] cho banner ngang hoặc min-h-[260px] cho ô chữ nhật
   */
  minHeight?: string;
}

export default function AdSlot({
  slotId,
  format = "auto",
  responsive = true,
  className = "",
  label = "QUẢNG CÁO",
  minHeight,
}: AdSlotProps) {
  const pathname = usePathname();
  const adRef = useRef<HTMLModElement | null>(null);
  const isPushed = useRef(false);

  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
  const activeSlotId = slotId || process.env.NEXT_PUBLIC_ADSENSE_SLOT_ID;

  // Xác định chiều cao tối thiểu an toàn để tránh CLS
  const defaultMinHeight =
    minHeight || (format === "rectangle" ? "min-h-[260px]" : "min-h-[100px]");

  useEffect(() => {
    // Chỉ kích hoạt khi đã có Client ID và Slot ID
    if (!clientId || !activeSlotId) return;

    // Reset flag khi đổi trang trên SPA
    isPushed.current = false;

    const timer = setTimeout(() => {
      try {
        if (adRef.current && !isPushed.current) {
          // Tránh push lặp nếu container quảng cáo đã có iframe được gắn bởi Google
          const hasLoaded = adRef.current.getAttribute("data-adsbygoogle-status");
          if (!hasLoaded) {
            (window.adsbygoogle = window.adsbygoogle || []).push({});
            isPushed.current = true;
          }
        }
      } catch (err) {
        // Nuốt lỗi an toàn khi người dùng bật AdBlocker hoặc môi trường dev
        console.debug("AdSense push skipped or blocked:", err);
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [pathname, clientId, activeSlotId]);

  // Nếu chưa cấu hình AdSense trong .env (môi trường dev), hiển thị khung placeholder mô phỏng
  if (!clientId || !activeSlotId) {
    if (process.env.NODE_ENV === "development") {
      return (
        <div
          className={`my-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 p-4 text-center dark:border-slate-800 dark:bg-[#0c101c] ${defaultMinHeight} ${className}`}
        >
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            {label} (AdSense Placeholder)
          </span>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Chưa có Client ID hoặc Slot ID. Quảng cáo sẽ hiển thị tại đây khi deploy kèm biến môi trường.
          </p>
        </div>
      );
    }
    // Môi trường production nếu chưa có Slot ID thì ẩn đi để không vỡ giao diện
    return null;
  }

  return (
    <div
      className={`my-6 flex flex-col items-center justify-center overflow-hidden rounded-2xl transition-all ${defaultMinHeight} ${className}`}
    >
      {/* Nhãn tuân thủ chính sách minh bạch của Google */}
      <span className="mb-1.5 self-center text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
        {label}
      </span>

      <ins
        ref={adRef}
        key={`${pathname}-${activeSlotId}`}
        className="adsbygoogle block w-full text-center"
        style={{ display: "block" }}
        data-ad-client={clientId}
        data-ad-slot={activeSlotId}
        data-ad-format={format}
        data-full-width-responsive={responsive ? "true" : "false"}
      />
    </div>
  );
}
