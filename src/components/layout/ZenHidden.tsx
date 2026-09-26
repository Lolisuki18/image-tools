"use client";

import type { ReactNode } from "react";
import { useZenMode } from "@/hooks/useZenMode";

/** Ẩn children khi Zen Mode đang bật — dùng để bọc <Header>/<Footer> trong
 * layout gốc, vì 2 component này chỉ được mount đúng 1 nơi (root layout). */
export default function ZenHidden({ children }: { children: ReactNode }) {
  const zenMode = useZenMode();
  if (zenMode) return null;
  return <>{children}</>;
}
