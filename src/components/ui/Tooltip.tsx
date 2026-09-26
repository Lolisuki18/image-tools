import type { ReactNode } from "react";

type TooltipProps = {
  label: string;
  children: ReactNode;
  /** Vị trí tooltip so với children. Mặc định "bottom" — phù hợp cho các nút
   * nằm trên thanh Header. */
  side?: "bottom" | "top";
};

const positionStyles: Record<NonNullable<TooltipProps["side"]>, string> = {
  bottom: "top-full mt-2",
  top: "bottom-full mb-2",
};

const arrowStyles: Record<NonNullable<TooltipProps["side"]>, string> = {
  bottom: "-top-1",
  top: "-bottom-1",
};

/** Tooltip CSS-thuần (group-hover), không dùng thư viện định vị — đủ dùng cho
 * các nút cố định trên Header. Ẩn khỏi luồng đọc của screen reader
 * (aria-hidden) vì tên truy cập đã có qua aria-label của chính children. */
export default function Tooltip({ label, children, side = "bottom" }: TooltipProps) {
  return (
    <span className="group/tooltip relative inline-flex">
      {children}
      <span
        role="tooltip"
        aria-hidden
        className={`pointer-events-none absolute left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity delay-150 duration-150 group-hover/tooltip:opacity-100 dark:bg-slate-700 ${positionStyles[side]}`}
      >
        {label}
        <span
          aria-hidden
          className={`absolute left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-slate-900 dark:bg-slate-700 ${arrowStyles[side]}`}
        />
      </span>
    </span>
  );
}
