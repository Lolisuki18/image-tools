"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { X, MoveHorizontal } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";

type ImageCompareModalProps = {
  beforeUrl: string;
  afterUrl: string;
  beforeLabel?: string;
  afterLabel?: string;
  onClose: () => void;
};

export default function ImageCompareModal({
  beforeUrl,
  afterUrl,
  beforeLabel: before,
  afterLabel: after,
  onClose,
}: ImageCompareModalProps) {
  const isEn = useLocale() === "en";
  const beforeLabel = before ?? (isEn ? "Before" : "Trước");
  const afterLabel = after ?? (isEn ? "After" : "Sau");
  const [percent, setPercent] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPercent(Math.min(100, Math.max(0, pct)));
  }, []);

  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      updateFromClientX(e.clientX);
    };
    const handleUp = () => {
      draggingRef.current = false;
    };
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };
  }, [updateFromClientX]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[160] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? "Compare before and after" : "So sánh ảnh trước và sau"}
    >
      <div className="relative w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={onClose}
          title={isEn ? "Close" : "Đóng"}
          aria-label={isEn ? "Close" : "Đóng"}
          className="absolute -top-11 right-0 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
        >
          <X size={18} />
        </button>

        <div
          ref={containerRef}
          className="relative h-[60vh] max-h-[560px] w-full touch-none select-none overflow-hidden rounded-2xl border border-white/10 bg-slate-900"
          onPointerDown={(e) => {
            draggingRef.current = true;
            updateFromClientX(e.clientX);
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- blob URL preview inside compare modal */}
          <img
            src={afterUrl}
            alt={afterLabel}
            className="absolute inset-0 h-full w-full object-contain"
            draggable={false}
          />
          {/* eslint-disable-next-line @next/next/no-img-element -- blob URL preview inside compare modal */}
          <img
            src={beforeUrl}
            alt={beforeLabel}
            className="absolute inset-0 h-full w-full object-contain"
            style={{ clipPath: `inset(0 ${100 - percent}% 0 0)` }}
            draggable={false}
          />

          <span className="absolute left-3 top-3 rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-semibold text-white">
            {beforeLabel}
          </span>
          <span className="absolute right-3 top-3 rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-semibold text-white">
            {afterLabel}
          </span>

          <div
            className="absolute inset-y-0 z-10 w-0.5 bg-white/90"
            style={{ left: `${percent}%` }}
          >
            <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full bg-white text-slate-700 shadow-lg">
              <MoveHorizontal size={16} />
            </div>
          </div>
        </div>

        <p className="mt-3 text-center text-xs text-white/60">
          {isEn
            ? "Drag the slider or tap the image to compare"
            : "Kéo thanh trượt hoặc chạm vào ảnh để so sánh"}
        </p>
      </div>
    </div>
  );
}
