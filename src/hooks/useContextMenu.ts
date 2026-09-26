"use client";

import { useCallback, useState } from "react";

type Position = { x: number; y: number };

/** State cho 1 custom context menu — vị trí mở tại đúng điểm chuột phải, tự
 * đóng khi gọi close(). Component gọi hook này tự quyết định `onContextMenu`
 * trên phần tử nào (thường là thumbnail ảnh kết quả) và render menu tại vị
 * trí trả về khi open !== null. */
export function useContextMenu() {
  const [position, setPosition] = useState<Position | null>(null);

  const open = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setPosition({ x: e.clientX, y: e.clientY });
  }, []);

  const close = useCallback(() => setPosition(null), []);

  return { position, open, close };
}
