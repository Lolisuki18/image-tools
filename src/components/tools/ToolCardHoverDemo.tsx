"use client";

import type { HoverDemoKind } from "@/lib/toolHoverDemo";

type Props = {
  kind: HoverDemoKind;
  accentColor: string;
  className?: string;
};

// Map tĩnh giống hệt accentMap của ToolCard.tsx — tránh Tailwind JIT purge
// class động (vd `border-${color}-400`).
const ACCENT_BORDER: Record<string, string> = {
  indigo: "border-indigo-400/70",
  sky: "border-sky-400/70",
  emerald: "border-emerald-400/70",
  amber: "border-amber-400/70",
  fuchsia: "border-fuchsia-400/70",
  rose: "border-rose-400/70",
  orange: "border-orange-400/70",
  violet: "border-violet-400/70",
  pink: "border-pink-400/70",
  slate: "border-slate-400/70",
};
const ACCENT_BG: Record<string, string> = {
  indigo: "bg-indigo-400",
  sky: "bg-sky-400",
  emerald: "bg-emerald-400",
  amber: "bg-amber-400",
  fuchsia: "bg-fuchsia-400",
  rose: "bg-rose-400",
  orange: "bg-orange-400",
  violet: "bg-violet-400",
  pink: "bg-pink-400",
  slate: "bg-slate-400",
};

/** Mini-animation CSS thuần minh họa tính năng của tool khi hover Tool Card
 * (Phase 13.3). Tách riêng khỏi ToolCard.tsx (Server Component) — chỉ nhận
 * props string, không đụng tới giới hạn RSC (function props như `icon` từng
 * gây lỗi build "Functions cannot be passed directly to Client Components"). */
export default function ToolCardHoverDemo({ kind, accentColor, className }: Props) {
  const border = ACCENT_BORDER[accentColor] ?? ACCENT_BORDER.indigo;
  const bg = ACCENT_BG[accentColor] ?? ACCENT_BG.indigo;

  return (
    <span aria-hidden className={`pointer-events-none overflow-hidden ${className ?? ""}`}>
      {kind === "shrink" && (
        <span className={`hover-demo-shrink-box absolute bottom-4 right-4 h-8 w-8 rounded-md border-2 ${border}`} />
      )}

      {kind === "wipe-reveal" && (
        <span className="absolute bottom-4 right-4 h-8 w-8 overflow-hidden rounded-md bg-checkerboard">
          <span className={`hover-demo-wipe-cover absolute inset-0 ${bg}`} />
        </span>
      )}

      {kind === "grid-split" && (
        <span
          className="hover-demo-grid absolute bottom-4 right-4 grid h-8 w-8 grid-cols-3 grid-rows-3 gap-0.5"
        >
          {Array.from({ length: 9 }).map((_, i) => (
            <span key={i} className={`rounded-[1.5px] ${bg}`} />
          ))}
        </span>
      )}

      {kind === "transform-cycle" && (
        <span className="absolute bottom-4 right-4 h-8 w-8">
          <span className={`hover-demo-cycle-a absolute inset-0 rounded-md border-2 ${border}`} />
          <span className={`hover-demo-cycle-b absolute inset-0 rounded-full border-2 ${border}`} />
        </span>
      )}

      {kind === "sparkle-highlight" && (
        <span className="absolute bottom-4 right-4 flex h-8 w-8 items-end justify-between">
          <span className={`hover-demo-sparkle h-1.5 w-1.5 rounded-full ${bg}`} />
          <span className={`hover-demo-sparkle h-2 w-2 rounded-full ${bg}`} />
          <span className={`hover-demo-sparkle h-1.5 w-1.5 rounded-full ${bg}`} />
        </span>
      )}
    </span>
  );
}
