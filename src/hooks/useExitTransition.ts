"use client";

import { useCallback, useState } from "react";

const EXIT_DURATION_MS = 220;

export function useExitTransition(onRemove: () => void) {
  const [exiting, setExiting] = useState(false);

  const requestRemove = useCallback(() => {
    setExiting(true);
    setTimeout(onRemove, EXIT_DURATION_MS);
  }, [onRemove]);

  return { exiting, requestRemove };
}
