"use client";

import { useEffect } from "react";
import { registerServiceWorker } from "@/lib/registerServiceWorker";

/** Mount 1 lần trong layout — chỉ để gọi registerServiceWorker(), không render
 * gì (giống mẫu ZenModeToggle/ShortcutsModal ở layout.tsx). */
export default function RegisterServiceWorker() {
  useEffect(() => {
    registerServiceWorker();
  }, []);

  return null;
}
