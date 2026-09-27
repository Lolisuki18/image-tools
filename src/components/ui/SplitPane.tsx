"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode, type KeyboardEvent } from "react";

const ARROW_STEP_PX = 16;

type UseResizableSplitOptions = {
  defaultWidth: number;
  minWidth?: number;
  maxWidth?: number;
};

/** Thanh chia sidebar/preview có thể kéo (Giai đoạn 1). Trong lúc kéo, width
 * ghi thẳng vào `containerRef.current.style.gridTemplateColumns` — KHÔNG
 * setState mỗi lần pointermove, chỉ commit vào React state 1 lần lúc buông
 * chuột. Cơ chế window-level pointermove/pointerup mượn từ
 * ImageCompareModal.tsx (đã có trong repo), không phát minh idiom kéo mới. */
export function useResizableSplit({ defaultWidth, minWidth = 240, maxWidth = 480 }: UseResizableSplitOptions) {
  const [sidebarWidth, setSidebarWidth] = useState(defaultWidth);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const startXRef = useRef(0);
  const startWidthRef = useRef(defaultWidth);

  const clamp = useCallback((w: number) => Math.min(maxWidth, Math.max(minWidth, w)), [minWidth, maxWidth]);

  const applyWidth = useCallback((w: number) => {
    if (containerRef.current) {
      containerRef.current.style.gridTemplateColumns = `${w}px 6px 1fr`;
    }
  }, []);

  useEffect(() => {
    const handle = handleRef.current;
    if (!handle) return;

    const handlePointerDown = (e: PointerEvent) => {
      draggingRef.current = true;
      startXRef.current = e.clientX;
      startWidthRef.current = sidebarWidth;
      setIsDragging(true);
    };
    handle.addEventListener("pointerdown", handlePointerDown);
    return () => handle.removeEventListener("pointerdown", handlePointerDown);
  }, [sidebarWidth]);

  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const delta = e.clientX - startXRef.current;
      applyWidth(clamp(startWidthRef.current + delta));
    };
    const handleUp = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      setIsDragging(false);
      const delta = e.clientX - startXRef.current;
      setSidebarWidth(clamp(startWidthRef.current + delta));
    };
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };
  }, [applyWidth, clamp]);

  const resetWidth = useCallback(() => setSidebarWidth(defaultWidth), [defaultWidth]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setSidebarWidth((w) => clamp(w - ARROW_STEP_PX));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setSidebarWidth((w) => clamp(w + ARROW_STEP_PX));
      }
    },
    [clamp]
  );

  return { sidebarWidth, containerRef, handleRef, isDragging, resetWidth, minWidth, maxWidth, handleKeyDown };
}

type SplitPaneProps = {
  sidebar: ReactNode;
  children: ReactNode;
  defaultWidth?: number;
  minWidth?: number;
  maxWidth?: number;
  className?: string;
};

/** Layout sidebar/preview có thể kéo giãn (desktop, từ breakpoint `lg`) —
 * dưới `lg` tự chuyển về xếp dọc 1 cột, ẩn hẳn thanh kéo, giữ nguyên trải
 * nghiệm mobile hiện có (không có gì nửa vời). */
export default function SplitPane({
  sidebar,
  children,
  defaultWidth = 320,
  minWidth = 240,
  maxWidth = 480,
  className = "",
}: SplitPaneProps) {
  const { sidebarWidth, containerRef, handleRef, isDragging, minWidth: min, maxWidth: max, handleKeyDown } =
    useResizableSplit({ defaultWidth, minWidth, maxWidth });

  return (
    <div
      ref={containerRef}
      className={`flex flex-col gap-4 lg:grid lg:items-start lg:gap-0 ${className}`}
      style={{ gridTemplateColumns: `${sidebarWidth}px 6px 1fr` }}
    >
      <div className="min-w-0 lg:pr-4">{sidebar}</div>

      <div
        ref={handleRef}
        role="separator"
        aria-orientation="vertical"
        aria-label="Kéo để đổi kích thước bảng điều khiển"
        aria-valuenow={sidebarWidth}
        aria-valuemin={min}
        aria-valuemax={max}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className={`relative hidden shrink-0 cursor-col-resize touch-none self-stretch rounded-full outline-none lg:block ${
          isDragging ? "bg-primary/10" : ""
        }`}
      >
        <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-slate-200 transition-colors hover:bg-primary/50 dark:bg-slate-700" />
      </div>

      <div className="min-w-0">{children}</div>
    </div>
  );
}
