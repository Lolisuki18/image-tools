"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useCopyToClipboard(resetMs = 2000) {
  const [copiedValue, setCopiedValue] = useState<string | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    },
    []
  );

  const copy = useCallback(
    async (value: string) => {
      try {
        await navigator.clipboard.writeText(value);
        setCopiedValue(value);
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(
          () => setCopiedValue((v) => (v === value ? null : v)),
          resetMs
        );
      } catch {
        // Clipboard API không khả dụng (vd. context không an toàn) — giá trị
        // vẫn hiển thị sẵn trên màn hình để người dùng copy tay.
      }
    },
    [resetMs]
  );

  return { copiedValue, copy };
}
