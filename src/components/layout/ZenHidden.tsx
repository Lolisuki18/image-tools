"use client";

import type { ReactNode } from "react";
import { useZenMode } from "@/hooks/useZenMode";

export default function ZenHidden({ children }: { children: ReactNode }) {
  const zenMode = useZenMode();
  if (zenMode) return null;
  return <>{children}</>;
}
