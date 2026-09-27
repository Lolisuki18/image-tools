"use client";

import Link from "next/link";
import type { ReactNode, Ref } from "react";
import { useTiltCard } from "@/hooks/useTiltCard";

type TiltCardShellProps = {
  /** Có href → render <Link>; không có → render <div> (card "sắp ra mắt"). */
  href?: string;
  className: string;
  children: ReactNode;
};

/** Wrapper Client Component áp hiệu ứng tilt+glare (Phase 15.1) quanh nội
 * dung ToolCard. Tách riêng khỏi ToolCard (vẫn là Server Component) vì
 * ToolCard nhận `tool.icon` — 1 function component — Next.js không cho phép
 * truyền function làm prop từ Server Component sang Client Component, nhưng
 * CHO PHÉP truyền cây JSX đã render sẵn qua `children`. */
export default function TiltCardShell({ href, className, children }: TiltCardShellProps) {
  const { cardRef, glareRef } = useTiltCard<HTMLElement>();

  if (!href) {
    return (
      <div ref={cardRef as Ref<HTMLDivElement>} className={className}>
        {children}
      </div>
    );
  }

  return (
    <Link ref={cardRef as Ref<HTMLAnchorElement>} href={href} className={className}>
      {/* Holographic tilt glare (Phase 15.1) — vị trí do useTiltCard set qua
          CSS custom property, theo con trỏ chuột */}
      <span
        ref={glareRef}
        aria-hidden
        className="tilt-glare pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
      {children}
    </Link>
  );
}
