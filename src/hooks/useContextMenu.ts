"use client";

import { useCallback, useState } from "react";

type Position = { x: number; y: number };

export function useContextMenu() {
  const [position, setPosition] = useState<Position | null>(null);

  const open = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setPosition({ x: e.clientX, y: e.clientY });
  }, []);

  const close = useCallback(() => setPosition(null), []);

  return { position, open, close };
}
