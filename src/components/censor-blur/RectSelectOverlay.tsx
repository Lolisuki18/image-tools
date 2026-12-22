"use client";

import { createId } from "@/lib/async";
import { useCallback, useRef, useState } from "react";
import { useLocale } from "@/hooks/useLocale";
import type { RectPx } from "./types";

type DraftRect = { x: number; y: number; width: number; height: number };

type RectSelectOverlayProps = {
  rects: RectPx[];
  onRectsChange: (rects: RectPx[]) => void;
  containerWidth: number;
  containerHeight: number;
  disabled?: boolean;
  /** Class thêm cho khung đã chọn (vd tô đen khi che PDF). */
  rectClassName?: string;
};

const MIN_RECT_SIZE = 6;

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

export default function RectSelectOverlay({
  rects,
  onRectsChange,
  containerWidth,
  containerHeight,
  disabled,
  rectClassName = "",
}: RectSelectOverlayProps) {
  const locale = useLocale();
  const overlayRef = useRef<HTMLDivElement>(null);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [draftRect, setDraftRect] = useState<DraftRect | null>(null);

  const pointFromEvent = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const bounds = overlayRef.current?.getBoundingClientRect();
      if (!bounds || bounds.width === 0 || bounds.height === 0) return { x: 0, y: 0 };
      const fracX = clamp01((e.clientX - bounds.left) / bounds.width);
      const fracY = clamp01((e.clientY - bounds.top) / bounds.height);
      return { x: fracX * containerWidth, y: fracY * containerHeight };
    },
    [containerWidth, containerHeight]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (disabled) return;
      if ((e.target as HTMLElement).closest("button")) return;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {}
      const point = pointFromEvent(e);
      setDragStart(point);
      setDraftRect({ x: point.x, y: point.y, width: 0, height: 0 });
    },
    [disabled, pointFromEvent]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragStart) return;
      const point = pointFromEvent(e);
      setDraftRect({
        x: Math.min(dragStart.x, point.x),
        y: Math.min(dragStart.y, point.y),
        width: Math.abs(point.x - dragStart.x),
        height: Math.abs(point.y - dragStart.y),
      });
    },
    [dragStart, pointFromEvent]
  );

  const commitDraft = useCallback(() => {
    if (
      draftRect &&
      draftRect.width > MIN_RECT_SIZE &&
      draftRect.height > MIN_RECT_SIZE
    ) {
      onRectsChange([...rects, { ...draftRect, id: createId() }]);
    }
    setDragStart(null);
    setDraftRect(null);
  }, [draftRect, rects, onRectsChange]);

  const handleRemove = useCallback(
    (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      onRectsChange(rects.filter((r) => r.id !== id));
    },
    [rects, onRectsChange]
  );

  const toPercentStyle = (r: DraftRect) => ({
    left: `${(r.x / containerWidth) * 100}%`,
    top: `${(r.y / containerHeight) * 100}%`,
    width: `${(r.width / containerWidth) * 100}%`,
    height: `${(r.height / containerHeight) * 100}%`,
  });

  return (
    <div
      ref={overlayRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={commitDraft}
      onPointerCancel={commitDraft}
      style={{ touchAction: "none" }}
      className={`absolute inset-0 ${disabled ? "cursor-not-allowed" : "cursor-crosshair"}`}
    >
      {rects.map((r) => (
        <div
          key={r.id}
          style={toPercentStyle(r)}
          className={`absolute border-2 border-dashed border-red-500 ${rectClassName}`}
        >
          <button
            type="button"
            onClick={(e) => handleRemove(r.id, e)}
            className="absolute -right-2.5 -top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold leading-none text-white shadow-sm hover:bg-red-600"
            title={locale === "en" ? "Remove this box" : "Xóa khung này"}
            aria-label={locale === "en" ? "Remove this box" : "Xóa khung này"}
          >
            ×
          </button>
        </div>
      ))}
      {draftRect && (
        <div
          style={toPercentStyle(draftRect)}
          className="absolute border-2 border-dashed border-primary bg-primary/10"
        />
      )}
    </div>
  );
}
