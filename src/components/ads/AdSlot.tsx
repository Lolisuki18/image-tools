"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

interface AdSlotProps {
  slotId?: string;
  format?: "auto" | "horizontal" | "rectangle" | "vertical";
  responsive?: boolean;
  className?: string;
  label?: string;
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

  const defaultMinHeight =
    minHeight || (format === "rectangle" ? "min-h-[260px]" : "min-h-[100px]");

  useEffect(() => {
    if (!clientId || !activeSlotId) return;

    isPushed.current = false;

    const timer = setTimeout(() => {
      try {
        if (adRef.current && !isPushed.current) {
          const hasLoaded = adRef.current.getAttribute("data-adsbygoogle-status");
          if (!hasLoaded) {
            (window.adsbygoogle = window.adsbygoogle || []).push({});
            isPushed.current = true;
          }
        }
      } catch (err) {
        console.debug("AdSense push skipped or blocked:", err);
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [pathname, clientId, activeSlotId]);

  if (!clientId || !activeSlotId) {
    if (process.env.NODE_ENV === "development") {
      return (
        <div
          className={`my-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 p-4 text-center dark:border-slate-800 dark:bg-[#0c101c] ${defaultMinHeight} ${className}`}
        >
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-500">
            {label} (AdSense Placeholder)
          </span>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Chưa có Client ID hoặc Slot ID. Quảng cáo sẽ hiển thị tại đây khi deploy kèm
            biến môi trường.
          </p>
        </div>
      );
    }
    return null;
  }

  return (
    <div
      className={`my-6 flex flex-col items-center justify-center overflow-hidden rounded-2xl transition-all ${defaultMinHeight} ${className}`}
    >
      <span className="mb-1.5 self-center text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-500">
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
