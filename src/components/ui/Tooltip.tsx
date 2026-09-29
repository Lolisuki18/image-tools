import type { ReactNode } from "react";

type TooltipProps = {
  label: string;
  children: ReactNode;
  side?: "bottom" | "top";
  align?: "center" | "start";
};

const positionStyles: Record<NonNullable<TooltipProps["side"]>, string> = {
  bottom: "top-full mt-2",
  top: "bottom-full mb-2",
};

const arrowStyles: Record<NonNullable<TooltipProps["side"]>, string> = {
  bottom: "-top-1",
  top: "-bottom-1",
};

const alignStyles: Record<NonNullable<TooltipProps["align"]>, string> = {
  center: "left-1/2 -translate-x-1/2",
  start: "left-0",
};

const arrowAlignStyles: Record<NonNullable<TooltipProps["align"]>, string> = {
  center: "left-1/2 -translate-x-1/2",
  start: "left-4",
};

export default function Tooltip({
  label,
  children,
  side = "bottom",
  align = "center",
}: TooltipProps) {
  return (
    <span className="group/tooltip relative inline-flex">
      {children}
      <span
        role="tooltip"
        aria-hidden
        className={`pointer-events-none absolute z-50 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity delay-150 duration-150 group-hover/tooltip:opacity-100 dark:bg-slate-700 ${positionStyles[side]} ${alignStyles[align]}`}
      >
        {label}
        <span
          aria-hidden
          className={`absolute h-2 w-2 rotate-45 bg-slate-900 dark:bg-slate-700 ${arrowStyles[side]} ${arrowAlignStyles[align]}`}
        />
      </span>
    </span>
  );
}
