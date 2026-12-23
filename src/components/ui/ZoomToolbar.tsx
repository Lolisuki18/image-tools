"use client";

import { ZoomIn, ZoomOut, Maximize2, Hand } from "lucide-react";
import Tooltip from "@/components/ui/Tooltip";
import { useLocale } from "@/hooks/useLocale";

type ZoomToolbarProps = {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  panMode?: boolean;
  onTogglePanMode?: () => void;
};

const BUTTON_CLASS =
  "flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-700";

export default function ZoomToolbar({
  zoom,
  onZoomIn,
  onZoomOut,
  onReset,
  panMode,
  onTogglePanMode,
}: ZoomToolbarProps) {
  const isEn = useLocale() === "en";
  const panLabel = panMode
    ? isEn
      ? "Panning is on — click to turn off"
      : "Đang bật chế độ Pan — bấm để tắt"
    : isEn
      ? "Turn on panning to drag the image"
      : "Bật chế độ Pan để kéo di chuyển ảnh";
  const zoomOutLabel = isEn ? "Zoom out" : "Thu nhỏ";
  const zoomInLabel = isEn ? "Zoom in" : "Phóng to";
  const resetLabel = isEn
    ? "Reset to 100% (or double-click the image)"
    : "Về 100% (hoặc double-click ảnh)";
  return (
    <div className="absolute right-3 top-3 z-20 flex items-center gap-0.5 rounded-xl border border-slate-200 bg-white/95 p-1 shadow-sm backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/95">
      {onTogglePanMode && (
        <>
          <Tooltip label={panLabel}>
            <button
              type="button"
              aria-label={panLabel}
              onClick={onTogglePanMode}
              disabled={zoom <= 1}
              aria-pressed={panMode}
              className={`${BUTTON_CLASS} ${panMode ? "bg-primary/10 text-primary" : ""}`}
            >
              <Hand size={15} />
            </button>
          </Tooltip>
          <div className="mx-0.5 h-5 w-px bg-slate-200 dark:bg-slate-700" />
        </>
      )}

      <Tooltip label={zoomOutLabel}>
        <button
          type="button"
          aria-label={zoomOutLabel}
          onClick={onZoomOut}
          disabled={zoom <= 1}
          className={BUTTON_CLASS}
        >
          <ZoomOut size={15} />
        </button>
      </Tooltip>

      <span className="min-w-[3.2rem] text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
        {Math.round(zoom * 100)}%
      </span>

      <Tooltip label={zoomInLabel}>
        <button
          type="button"
          aria-label={zoomInLabel}
          onClick={onZoomIn}
          disabled={zoom >= 4}
          className={BUTTON_CLASS}
        >
          <ZoomIn size={15} />
        </button>
      </Tooltip>

      <div className="mx-0.5 h-5 w-px bg-slate-200 dark:bg-slate-700" />

      <Tooltip label={resetLabel}>
        <button
          type="button"
          aria-label={resetLabel}
          onClick={onReset}
          disabled={zoom === 1}
          className={BUTTON_CLASS}
        >
          <Maximize2 size={14} />
        </button>
      </Tooltip>
    </div>
  );
}
