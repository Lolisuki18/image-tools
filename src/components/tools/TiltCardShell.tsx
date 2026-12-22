"use client";

import Link from "@/components/ui/LocaleLink";
import type { ReactNode, Ref } from "react";
import { useTiltCard } from "@/hooks/useTiltCard";

type TiltCardShellProps = {
  href?: string;
  className: string;
  children: ReactNode;
};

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
      <span
        ref={glareRef}
        aria-hidden
        className="tilt-glare pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
      {children}
    </Link>
  );
}
